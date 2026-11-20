import Phaser from "phaser";
import type { EventBus } from "./bus";
import type {
  Mango,
  ModelState,
  WeightUpdate,
  Prediction,
  WorldPort,
  WorldSnapshot,
} from "./types";
import { clipBoundary } from "./boundary";
import { Puppet, partSvg, puppetParts, svgDataUrl } from "./puppet";
const characterSources = import.meta.glob(
  "../../../content/chapters/ch03_mandi/images/{ali,abbu,robo}.svg",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;
const assets = import.meta.glob(
  "../../../content/chapters/ch03_mandi/images/*.svg",
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;
const photoParts = import.meta.glob(
  "../../../content/reference/classroom/{teacher,student}-{head,body,armL,armR,reaching-arm}.png",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const roomAssets = import.meta.glob(
  "../../../content/reference/classroom/lab-room.png",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const graph = { left: 270, top: 76, width: 650, height: 300 };
export class MandiWorld extends Phaser.Scene implements WorldPort {
  private bus: EventBus;
  private mangoData: Mango[];
  private objects = new Map<
    string,
    Phaser.GameObjects.Image | Phaser.GameObjects.Arc | Puppet
  >();
  private background: Phaser.GameObjects.Image[] = [];
  private graphLayer!: Phaser.GameObjects.Container;
  private boundary!: Phaser.GameObjects.Graphics;
  private predictionDot!: Phaser.GameObjects.Arc;
  private axisLabels: Phaser.GameObjects.Text[] = [];
  private graphVisible = false;
  private reaction: WorldSnapshot["reaction"] = "normal";
  private latestState?: ModelState;
  private latestPrediction?: Prediction;
  private pauseFlag = false;
  private currentSpeed = 1;
  private cleanup: (() => void)[] = [];
  private readyCallback: () => void;
  private frameSamples: number[] = [];
  private lineTween?: Phaser.Tweens.Tween;
  private endpoints = { x1: 0, y1: 0, x2: 0, y2: 0 };
  private hasLine = false;
  private worldElapsed = 0;
  constructor(bus: EventBus, data: Mango[], ready: () => void) {
    super("mandi");
    this.bus = bus;
    this.mangoData = data.map((m) => ({ ...m }));
    this.readyCallback = ready;
  }
  preload() {
    const standing = import.meta.glob(
      "../../../content/reference/classroom/teacher-standing.png",
      { eager: true, query: "?url", import: "default" },
    ) as Record<string, string>;
    for (const url of Object.values(standing))
      this.load.image("teacher-standing", url);
    for (const [path, url] of Object.entries(photoParts)) {
      const key = path.split("/").at(-1)!.replace(".png", "");
      if (/^(teacher|student)-(head|body|armL|armR|reaching-arm)$/.test(key))
        this.load.image(key, url);
    }
    for (const url of Object.values(roomAssets))
      this.load.image("lab-room", url);
    for (const [path, url] of Object.entries(assets)) {
      const key = path.split("/").at(-1)!.replace(".svg", "");
      if (["ali", "abbu", "robo"].includes(key)) continue;
      this.load.svg(key, svgDataUrl(url), {
        width: key.startsWith("mandi") ? 1200 : 64,
        height: key.startsWith("mandi") ? 675 : 64,
      });
    }
    for (const [path, source] of Object.entries(characterSources)) {
      const name = path.split("/").at(-1)!.replace(".svg", "");
      for (const part of puppetParts)
        this.load.svg(`${name}_${part}`, partSvg(source, part), {
          width: 220,
          height: 220,
        });
      if (name === "robo")
        for (const expression of ["normal", "happy", "confused"] as const)
          this.load.svg(
            `robo_face_${expression}`,
            partSvg(source, "face", expression),
            { width: 220, height: 220 },
          );
    }
  }
  create() {
    if (this.textures.exists("lab-room")) {
      this.background.push(
        this.add.image(600, 337.5, "lab-room").setDisplaySize(1224, 688),
      );
    } else
      for (const key of ["sky", "middle", "front"])
        this.background.push(
          this.add
            .image(600, 337.5, "mandi_" + key)
            .setDisplaySize(1200, 675)
            .setDepth(key === "front" ? 5 : 0),
        );
    this.graphLayer = this.add.container(0, 0).setDepth(2).setAlpha(0);
    if (this.textures.exists("lab-room")) {
      const source = this.textures.get("lab-room").getSourceImage();
      this.textures
        .get("lab-room")
        .add(
          "workbench",
          0,
          0,
          Math.round(source.height * 0.84),
          source.width,
          Math.floor(source.height * 0.16),
        );
      this.background.push(
        this.add
          .image(600, 560, "lab-room", "workbench")
          .setDisplaySize(1224, 230)
          .setDepth(7),
      );
    }
    const panel = this.add
      .graphics()
      .fillStyle(0x123e3a, 0.97)
      .fillRoundedRect(232, 38, 730, 392, 22)
      .lineStyle(2, 0x243b38, 0.2)
      .strokeRoundedRect(232, 38, 730, 392, 22);
    this.graphLayer.add(panel);
    const grid = this.add.graphics().lineStyle(1, 0xffffff, 0.14);
    for (let i = 0; i <= 5; i++) {
      const v = i / 5;
      grid.lineBetween(
        graph.left + v * graph.width,
        graph.top,
        graph.left + v * graph.width,
        graph.top + graph.height,
      );
      grid.lineBetween(
        graph.left,
        graph.top + v * graph.height,
        graph.left + graph.width,
        graph.top + v * graph.height,
      );
      const label = this.add
        .text(
          graph.left + v * graph.width,
          graph.top + graph.height + 7,
          v.toFixed(1),
          { fontFamily: "Nunito", fontSize: "12px", color: "#D5E9DB" },
        )
        .setOrigin(0.5, 0);
      this.graphLayer.add(label);
    }
    this.graphLayer.add(grid);
    this.axisLabels = [
      this.add
        .text(590, 415, "Color · green to yellow", {
          fontFamily: "Nunito",
          fontSize: "16px",
          color: "#F4F7EE",
        })
        .setOrigin(0.5),
      this.add
        .text(251, 235, "Size", {
          fontFamily: "Nunito",
          fontSize: "14px",
          color: "#F4F7EE",
        })
        .setOrigin(0.5)
        .setAngle(-90),
    ];
    this.graphLayer.add(this.axisLabels);
    this.boundary = this.add.graphics().setDepth(3);
    this.predictionDot = this.add
      .circle(0, 0, 11, 0xf5cd72)
      .setStrokeStyle(3, 0x243b38)
      .setDepth(6)
      .setVisible(false);
    const onWeights = (s: WeightUpdate) => {
      this.latestState = s;
      this.drawBoundary(s);
      this.setReaction(s.error ? "confused" : "happy");
      const dot = this.objects.get(s.sampleId);
      if (dot instanceof Phaser.GameObjects.Arc) {
        dot.setStrokeStyle(4, 0xf5cd72);
        this.tweens.add({
          targets: dot,
          scaleX: 1.5,
          scaleY: 1.5,
          duration: 150,
          yoyo: true,
          onComplete: () => dot.setStrokeStyle(2, 0xffffff),
        });
      }
    };
    const onState = (s: ModelState) => {
      this.latestState = s;
      this.drawBoundary(s);
    };
    const onPrediction = (p: Prediction) => {
      this.latestPrediction = p;
      this.predictionDot
        .setPosition(...this.toScreen(p.color, p.size))
        .setVisible(this.graphVisible);
    };
    const onDataset = (data: Mango[]) => {
      this.mangoData = data.map((m) => ({ ...m }));
      this.mangoData.forEach((m) => {
        const object = this.objects.get(m.id);
        if (!object) return;
        if (this.graphVisible)
          object.setPosition(...this.toScreen(m.color, m.size));
        if (object instanceof Phaser.GameObjects.Arc)
          object.setFillStyle(m.label ? 0x2b6b5b : 0xc97770);
      });
    };
    const onLanguage = (lang: "en" | "ur") => {
      this.axisLabels[0].setText(
        lang === "ur" ? "رنگ: سبز سے پیلا" : "Color · green to yellow",
      );
      this.axisLabels[1].setText(lang === "ur" ? "سائز" : "Size");
      this.axisLabels.forEach((l) =>
        l.setFontFamily(lang === "ur" ? "Noto Nastaliq Urdu" : "Nunito"),
      );
    };
    this.bus.on("weights_updated", onWeights);
    this.bus.on("model_state", onState);
    this.bus.on("prediction", onPrediction);
    this.bus.on("dataset_changed", onDataset);
    this.bus.on("language", onLanguage);
    this.cleanup.push(
      () => this.bus.off("weights_updated", onWeights),
      () => this.bus.off("model_state", onState),
      () => this.bus.off("prediction", onPrediction),
      () => this.bus.off("dataset_changed", onDataset),
      () => this.bus.off("language", onLanguage),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.cleanup.forEach((fn) => fn()),
    );
    this.readyCallback();
  }
  private toScreen(color: number, size: number): [number, number] {
    return [
      graph.left + color * graph.width,
      graph.top + (1 - size) * graph.height,
    ];
  }
  private drawBoundary(state: ModelState) {
    this.lineTween?.stop();
    if (!this.graphVisible) return;
    const points = clipBoundary(state);
    if (points.length !== 2) {
      this.boundary.clear();
      this.hasLine = false;
      return;
    }
    const a = this.toScreen(...points[0]),
      b = this.toScreen(...points[1]),
      target = { x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
    const draw = () => {
      this.boundary
        .clear()
        .lineStyle(4, 0xb9f07e, 1)
        .lineBetween(
          this.endpoints.x1,
          this.endpoints.y1,
          this.endpoints.x2,
          this.endpoints.y2,
        );
    };
    if (!this.hasLine || this.pauseFlag) {
      Object.assign(this.endpoints, target);
      this.hasLine = true;
      draw();
    } else {
      this.lineTween = this.tweens.add({
        targets: this.endpoints,
        ...target,
        duration: 300,
        ease: "Sine.easeInOut",
        onUpdate: draw,
      });
    }
  }
  private animate(
    targets: Phaser.Types.Tweens.TweenBuilderConfig["targets"],
    config: Omit<Phaser.Types.Tweens.TweenBuilderConfig, "targets">,
    signal: AbortSignal,
  ) {
    if (signal.aborted)
      return Promise.reject(new DOMException("Stopped", "AbortError"));
    return new Promise<void>((resolve, reject) => {
      const abort = () => {
        tween.stop();
        signal.removeEventListener("abort", abort);
        reject(new DOMException("Stopped", "AbortError"));
      };
      const tween = this.tweens.add({
        ...config,
        targets,
        onComplete: () => {
          signal.removeEventListener("abort", abort);
          resolve();
        },
      });
      signal.addEventListener("abort", abort, { once: true });
    });
  }
  async spawn(target: "mangoes" | "characters", signal: AbortSignal) {
    if (signal.aborted) throw new DOMException("Stopped", "AbortError");
    if (target === "characters") {
      for (const [name, x] of [["abbu", 1060]] as const) {
        if (!this.objects.has(name)) {
          const puppet = new Puppet(this, x, 510, name, 175);
          this.objects.set(name, puppet);
        }
      }
    } else
      this.mangoData.forEach((m, i) => {
        if (!this.objects.has(m.id)) {
          const image = this.add
            .image(295 + i * 60, 430, "mango")
            .setScale(0.65 + m.size * 0.3)
            .setDepth(8);
          this.objects.set(m.id, image);
        }
      });
  }
  async walk(
    target: string,
    x: number,
    y: number,
    durationMs: number,
    signal: AbortSignal,
  ) {
    const object = this.objects.get(target);
    if (!object) throw new Error(`Missing world object: ${target}`);
    await this.animate(
      object,
      { x, y, duration: durationMs, ease: "Sine.easeInOut" },
      signal,
    );
  }
  async toGraph(ids: string[], durationMs: number, signal: AbortSignal) {
    this.graphVisible = true;
    await this.animate(this.graphLayer, { alpha: 1, duration: 300 }, signal);
    if (this.latestState) this.drawBoundary(this.latestState);
    for (const id of ids) {
      const mango = this.mangoData.find((m) => m.id === id),
        image = this.objects.get(id);
      if (!mango || !image) throw new Error(`Missing mango: ${id}`);
      const [endX, endY] = this.toScreen(mango.color, mango.size),
        startX = image.x,
        startY = image.y,
        driver = { progress: 0 };
      const teacher = this.objects.get("abbu");
      if (teacher instanceof Puppet) {
        // Reach the real object's current position before attaching it to the hand.
        await this.walk("abbu", startX + 65, 510, 450, signal);
        const hand = teacher.handPosition();
        await this.animate(
          hand,
          {
            x: startX,
            y: startY,
            duration: 280,
            ease: "Sine.easeInOut",
            onUpdate: () => teacher.reachHand(hand.x, hand.y),
          },
          signal,
        );
        teacher.hold(id);
        const teacherX = teacher.x;
        try {
          await this.animate(
            driver,
            {
              progress: 1,
              duration: durationMs,
              ease: "Sine.easeInOut",
              onUpdate: () => {
                const p = driver.progress;
                teacher.x = teacherX + (endX + 65 - teacherX) * p;
                teacher.reachHand(
                  startX + (endX - startX) * p,
                  startY + (endY - startY) * p - Math.sin(p * Math.PI) * 35,
                );
                const grip = teacher.handPosition();
                image.setPosition(grip.x, grip.y).setScale(1 - p * 0.6);
              },
            },
            signal,
          );
        } finally {
          teacher.hold("");
        }
      } else {
        await this.animate(
          driver,
          {
            progress: 1,
            duration: durationMs,
            ease: "Sine.easeInOut",
            onUpdate: () => {
              const p = driver.progress;
              image
                .setPosition(
                  startX + (endX - startX) * p,
                  startY + (endY - startY) * p - Math.sin(p * Math.PI) * 95,
                )
                .setScale(1 - p * 0.6);
            },
          },
          signal,
        );
      }
      image.destroy();
      const dot = this.add
        .circle(endX, endY, 9, mango.label ? 0x2b6b5b : 0xc97770)
        .setStrokeStyle(2, 0xffffff)
        .setDepth(4);
      this.objects.set(id, dot);
    }
    const teacher = this.objects.get("abbu");
    if (teacher instanceof Puppet) {
      const hand = teacher.handPosition();
      await this.animate(
        hand,
        {
          x: teacher.x - 55,
          y: teacher.y - 90,
          duration: 300,
          onUpdate: () => teacher.reachHand(hand.x, hand.y),
        },
        signal,
      );
      await this.walk("abbu", 1060, 510, 500, signal);
    }
    this.predictionDot.setVisible(!!this.latestPrediction);
    this.bus.emit("visual_ready", { graph: true });
  }
  async react(source: "lastPrediction" | "lastTrainingStep") {
    if (source === "lastPrediction" && this.latestPrediction)
      this.setReaction(
        this.latestPrediction.margin < 0.1 ? "confused" : "happy",
      );
    else if (this.latestState)
      this.setReaction(this.latestState.mistakes ? "confused" : "happy");
  }
  private setReaction(reaction: WorldSnapshot["reaction"]) {
    this.reaction = reaction;
    for (const id of ["ali", "abbu"]) {
      const puppet = this.objects.get(id);
      if (puppet instanceof Puppet) puppet.setExpression(reaction);
    }
  }
  async highlight(target: string, durationMs: number, signal: AbortSignal) {
    const object = this.objects.get(target);
    if (object)
      await this.animate(
        object,
        { alpha: 0.3, duration: durationMs / 2, yoyo: true },
        signal,
      );
  }
  async showLabel(target: string, key: string) {
    this.bus.emit("label", { target, key });
  }
  snapshot(): WorldSnapshot {
    return {
      positions: Object.fromEntries(
        [...this.objects].map(([id, obj]) => [id, { x: obj.x, y: obj.y }]),
      ),
      graphVisible: this.graphVisible,
      reaction: this.reaction,
    };
  }
  setPaused(paused: boolean) {
    this.pauseFlag = paused;
    if (!this.tweens) return;
    if (paused) this.tweens.pauseAll();
    else this.tweens.resumeAll();
  }
  setSpeed(speed: number) {
    this.currentSpeed = speed;
    if (this.tweens) this.tweens.timeScale = speed;
  }
  reset() {
    if (!this.sys.isActive()) return;
    this.tweens.killAll();
    for (const obj of this.objects.values()) obj.destroy();
    this.objects.clear();
    this.graphVisible = false;
    this.hasLine = false;
    this.graphLayer.setAlpha(0);
    this.boundary.clear();
    this.predictionDot.setVisible(false);
    this.reaction = "normal";
    this.latestPrediction = undefined;
    this.bus.emit("visual_ready", { graph: false });
    this.setPaused(false);
    this.setSpeed(this.currentSpeed);
  }
  update(_time: number, delta: number) {
    const rawDelta = this.game.loop.rawDelta;
    if (rawDelta > 0) {
      this.frameSamples.push(rawDelta);
      if (this.frameSamples.length > 600) this.frameSamples.shift();
    }
    if (!this.pauseFlag) {
      this.worldElapsed += delta * this.currentSpeed;
      this.background.forEach((layer, i) => {
        if (this.textures.exists("lab-room") || i === 1)
          layer.x = 600 + Math.sin(this.worldElapsed / 12000) * 3;
      });
      for (const object of this.objects.values())
        if (object instanceof Puppet) object.tick(delta, this.currentSpeed);
    }
  }
  motion() {
    return Object.fromEntries(
      [...this.objects]
        .filter(
          (entry): entry is [string, Puppet] => entry[1] instanceof Puppet,
        )
        .map(([id, puppet]) => [id, puppet.pose()]),
    );
  }
  performance() {
    const values = [...this.frameSamples].sort((a, b) => a - b);
    return {
      frames: values.length,
      meanFps: values.length
        ? 1000 / (values.reduce((a, b) => a + b, 0) / values.length)
        : 0,
      p95FrameMs: values[Math.floor(values.length * 0.95)] || 0,
    };
  }
}
export function createMandiGame(
  parent: HTMLElement,
  bus: EventBus,
  data: Mango[],
) {
  let resolve!: (world: MandiWorld) => void;
  const ready = new Promise<MandiWorld>((r) => (resolve = r));
  const world = new MandiWorld(bus, data, () => resolve(world));
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: 1200,
    height: 675,
    banner: false,
    transparent: false,
    backgroundColor: "#DDEFF1",
    render: { antialias: true },
    fps: { target: 60, forceSetTimeOut: false },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: world,
    audio: { noAudio: true },
  });
  return { game, ready };
}
