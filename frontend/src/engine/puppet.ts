import Phaser from "phaser";
export const puppetParts = ["armL", "armR", "body", "head", "face"] as const;
export type Expression = "normal" | "happy" | "confused";
export function svgDataUrl(source: string) {
  const bytes = new TextEncoder().encode(source);
  return (
    "data:image/svg+xml;base64," +
    btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))
  );
}
/** Layered SVG parts share coordinates; each layer can move independently. */
export function partSvg(
  source: string,
  part: string,
  expression: Expression = "normal",
) {
  const doc = new DOMParser().parseFromString(source, "image/svg+xml"),
    root = doc.documentElement;
  for (const child of [...root.children]) if (child.id !== part) child.remove();
  if (part === "face" && expression !== "normal") {
    const mouth = root.querySelector("path");
    if (mouth)
      mouth.setAttribute(
        "d",
        expression === "happy"
          ? "M440 410Q512 500 584 410Z"
          : "M450 435Q512 403 574 435",
      );
  }
  return svgDataUrl(new XMLSerializer().serializeToString(root));
}
export class Puppet extends Phaser.GameObjects.Container {
  private layers = new Map<string, Phaser.GameObjects.Image>();
  private elapsed = 0;
  private lastX: number;
  private walking = false;
  private expression: Expression = "normal";
  private photographic = false;
  private standingTeacher = false;
  private handLocal = { x: -55, y: -90 };
  private heldSample = "";
  private restY = new Map<string, number>();
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    readonly character: string,
    size: number,
  ) {
    super(scene, x, y);
    this.lastX = x;
    if (character === "abbu" && scene.textures.exists("teacher-standing")) {
      this.standingTeacher = true;
      const texture = scene.textures.get("teacher-standing").getSourceImage();
      const ratio = 470 / texture.height;
      const body = scene.add
        .image(0, -155, "teacher-standing")
        .setScale(ratio)
        .setCrop(330, 285, texture.width - 330, texture.height - 285);
      const head = scene.add
        .image(0, -155 - texture.height * 0.34 * ratio, "teacher-standing")
        .setOrigin(0.5, 0.16)
        .setScale(ratio)
        .setCrop(0, 0, texture.width, 300);
      this.layers.set("body", body);
      this.layers.set("head", head);
      const arm = scene.add
        .image(-46, -289, "teacher-reaching-arm")
        .setOrigin(0.5, 0.05);
      this.layers.set("armL", arm);
      this.add([body, arm, head]);
      this.reachHand(x - 55, y - 90);
      scene.add.existing(this);
      this.setDepth(4);
      return;
    }
    const person = character === "ali" ? "student" : "teacher";
    this.photographic =
      scene.textures.exists(`${person}-head`) && character !== "robo";
    if (this.photographic) {
      const layout = [
        ["armL", -64, -22, 160],
        ["body", 0, 0, 183],
        ["head", 0, -128, 108],
        ["armR", 55, -70, 118],
      ] as const;
      for (const [part, px, py, height] of layout) {
        const image = scene.add.image(px, py, `${person}-${part}`);
        image.setScale(height / image.height);
        if (part.startsWith("arm")) image.setOrigin(0.5, 0.08);
        this.layers.set(part, image);
        this.restY.set(part, py);
        this.add(image);
      }
      // Face is part of the source head; do not fabricate lip-sync or expressions.
      const face = scene.add.image(0, 0, `${person}-head`).setVisible(false);
      this.layers.set("face", face);
      this.add(face);
      if (person === "teacher") this.setScale(-1, 1);
      scene.add.existing(this);
      this.setDepth(4);
      return;
    }
    for (const part of puppetParts) {
      const image = scene.add
        .image(0, 0, `${character}_${part}`)
        .setDisplaySize(size, size);
      this.layers.set(part, image);
      this.add(image);
    }
    scene.add.existing(this);
    this.setDepth(4);
  }
  setExpression(expression: Expression) {
    this.expression = expression;
    const face = this.layers.get("face");
    if (this.character === "robo" && face)
      face.setTexture(`robo_face_${expression}`);
  }
  handPosition() {
    return { x: this.x + this.handLocal.x, y: this.y + this.handLocal.y };
  }
  hold(sample: string) {
    this.heldSample = sample;
  }
  reachHand(x: number, y: number) {
    this.handLocal = { x: x - this.x, y: y - this.y };
    if (!this.standingTeacher) return;
    const dx = this.handLocal.x + 46,
      dy = this.handLocal.y + 289;
    const length = Math.hypot(dx, dy);
    this.layers
      .get("armL")!
      .setDisplaySize(length * 0.34, length / 0.95)
      .setAngle(Phaser.Math.RadToDeg(Math.atan2(dy, dx)) - 90);
  }
  tick(delta: number, speed: number) {
    this.elapsed += delta * speed;
    this.walking = Math.abs(this.x - this.lastX) > 0.1;
    this.lastX = this.x;
    const wave = Math.sin(this.elapsed / (this.walking ? 110 : 650)),
      bob = this.walking ? Math.abs(wave) * 3 : wave * 1.4;
    if (this.standingTeacher) {
      this.layers.get("body")!.y = -155 + bob * 0.3;
      this.layers.get("head")!.angle = Math.sin(this.elapsed / 1400) * 0.7;
      return;
    }
    if (this.photographic) {
      for (const [part, image] of this.layers)
        image.y = (this.restY.get(part) ?? 0) + bob;
      this.layers.get("head")!.angle = Math.sin(this.elapsed / 1200) * 1.3;
      this.layers.get("armL")!.angle = wave * (this.walking ? 10 : 2);
      this.layers.get("armR")!.angle = -8 + Math.sin(this.elapsed / 900) * 6;
      return;
    }
    this.layers.get("body")!.y = bob;
    for (const part of ["head", "face"]) {
      const layer = this.layers.get(part)!;
      layer.y = bob - 1;
      layer.angle =
        this.expression === "confused"
          ? Math.sin(this.elapsed / 250) * 5
          : wave * 0.8;
    }
    this.layers.get("armL")!.angle =
      wave * (this.walking ? 12 : this.expression === "happy" ? 7 : 2);
    this.layers.get("armR")!.angle =
      -wave * (this.walking ? 12 : this.expression === "happy" ? 7 : 2);
  }
  pose() {
    return {
      expression: this.expression,
      elapsed: this.elapsed,
      headAngle: this.layers.get("head")!.angle,
      armAngle: this.layers.get("armL")?.angle ?? 0,
      walking: this.walking,
      hand: this.handPosition(),
      heldSample: this.heldSample,
    };
  }
}
