import type { EventBus } from "./bus";
import { DirectorClock } from "./clock";
import type {
  Command,
  SceneScript,
  ModelPort,
  WorldPort,
  WorldSnapshot,
} from "./types";
export class Director {
  explanationPacing = false;
  narrationDurations: Record<string, number> = {};
  readonly clock = new DirectorClock();
  private controller = new AbortController();
  private commands: Command[] = [];
  private step = 0;
  private running = false;
  private replaying = false;
  private hasErrors = false;
  private snapshotState?: WorldSnapshot;
  constructor(
    private bus: EventBus,
    private model: ModelPort,
    private world: WorldPort,
    private script: SceneScript,
  ) {}
  private state(
    status: "idle" | "running" | "paused" | "finished" | "error",
    error?: string,
  ) {
    this.bus.emit("director_state", {
      status,
      step: this.step,
      total: this.commands.length,
      speed: this.clock.speed,
      error,
    });
  }
  async start() {
    this.stop();
    this.controller = new AbortController();
    this.clock.paused = false;
    this.world.reset();
    this.commands = this.script.scenes.flatMap((s) => s.commands);
    this.step = 0;
    this.hasErrors = false;
    const signal = this.controller.signal;
    try {
      await this.model.reset(this.script.seed, this.script.dataset);
      if (!signal.aborted) await this.runFromCurrent(signal);
    } catch (error) {
      if (!signal.aborted) this.fail(error);
    }
  }
  private fail(error: unknown) {
    this.running = false;
    this.state("error", error instanceof Error ? error.message : String(error));
  }
  private async runFromCurrent(signal: AbortSignal) {
    this.running = true;
    this.state("running");
    try {
      while (this.step < this.commands.length) {
        await this.clock.checkpoint(signal);
        await this.execute(this.commands[this.step], signal);
        if (signal.aborted) return;
        this.step++;
        this.bus.emit("progress", {
          chapter: this.script.chapter,
          step: this.step,
          total: this.commands.length,
        });
        this.state(this.clock.paused ? "paused" : "running");
      }
      this.running = false;
      this.state("finished");
    } catch (error) {
      if (!signal.aborted) this.fail(error);
    }
  }
  async execute(
    command: Command,
    signal = this.controller.signal,
  ): Promise<void> {
    await this.clock.checkpoint(signal);
    switch (command.type) {
      case "say":
        this.bus.emit("dialogue", {
          key: command.key,
          character: command.character,
        });
        await this.clock.wait(
          this.explanationPacing
            ? Math.max(
                command.durationMs,
                this.narrationDurations[command.key] ?? 0,
              )
            : command.durationMs,
          signal,
        );
        return;
      case "spawn":
        await this.world.spawn(command.target, signal);
        return;
      case "walk":
        await this.world.walk(
          command.target,
          command.x,
          command.y,
          command.durationMs,
          signal,
        );
        return;
      case "toGraph":
        await this.world.toGraph(command.ids, command.durationMs, signal);
        return;
      case "train":
        await this.train(command.maxEpochs, signal);
        return;
      case "predict":
        await this.model.predict(command.sample);
        return;
      case "react":
        await this.world.react(command.source);
        return;
      case "highlight":
        this.bus.emit("highlight", { target: command.target });
        await this.world.highlight(command.target, command.durationMs, signal);
        return;
      case "showLabel":
        this.bus.emit("label", { target: command.target, key: command.key });
        await this.world.showLabel(command.target, command.key);
        return;
      case "enableControls":
        this.bus.emit("controls", { enabled: command.enabled });
        return;
      case "waitFor":
        await new Promise<void>((resolve, reject) => {
          const cleanup = () => {
            this.bus.off(command.event, finish);
            signal.removeEventListener("abort", abort);
          };
          const finish = () => {
            cleanup();
            resolve();
          };
          const abort = () => {
            cleanup();
            reject(new DOMException("Stopped", "AbortError"));
          };
          this.bus.on(command.event, finish);
          signal.addEventListener("abort", abort, { once: true });
          if (signal.aborted) abort();
        });
        return;
      case "branch":
        for (const child of this.hasErrors ? command.then : command.otherwise)
          await this.execute(child, signal);
        return;
    }
  }
  async train(maxEpochs = 50, signal = this.controller.signal) {
    const initialEpoch = (await this.model.state()).epoch;
    for (let round = 1; round <= maxEpochs; round++) {
      let updates = 0;
      const count = (await this.model.state()).examples;
      for (let index = 0; index < count; index++) {
        await this.clock.checkpoint(signal);
        const update = await this.model.trainStep(index);
        updates += Math.abs(update.error);
        this.hasErrors = update.mistakes > 0;
        await this.clock.wait(
          this.explanationPacing ? (update.error ? 8200 : 6500) : 600,
          signal,
        );
      }
      const epoch = initialEpoch + round,
        state = await this.model.endEpoch(epoch, updates);
      this.hasErrors = state.mistakes > 0;
      if (!updates) {
        await this.model.done(true, epoch);
        return;
      }
    }
    await this.model.done(false, initialEpoch + maxEpochs);
  }
  pause() {
    this.clock.paused = true;
    this.world.setPaused(true);
    this.state("paused");
  }
  resume() {
    if (this.replaying) return;
    this.clock.paused = false;
    this.world.setPaused(false);
    this.bus.emit("controls", { enabled: false });
    if (!this.running && this.step < this.commands.length)
      void this.runFromCurrent(this.controller.signal);
    else
      this.state(
        this.running
          ? "running"
          : this.commands.length && this.step === this.commands.length
            ? "finished"
            : "idle",
      );
  }
  setSpeed(speed: number) {
    if (!Number.isFinite(speed) || speed < 0.5 || speed > 2)
      throw new Error("Speed must be between 0.5x and 2x.");
    this.clock.speed = speed;
    this.world.setSpeed(speed);
    this.state(
      this.clock.paused ? "paused" : this.running ? "running" : "idle",
    );
  }
  whatIf() {
    this.pause();
    this.snapshotState = this.world.snapshot();
    this.bus.emit("controls", { enabled: true, snapshot: this.snapshotState });
    return this.snapshotState;
  }
  async replayStep() {
    if (this.replaying) return;
    if (this.running && !this.clock.paused)
      throw new Error("Pause before replaying a step.");
    const command = this.commands[Math.max(0, this.step - 1)];
    if (!command) return;
    this.controller.abort();
    this.controller = new AbortController();
    this.running = false;
    this.replaying = true;
    this.clock.paused = false;
    this.world.setPaused(false);
    this.state("running");
    try {
      await this.execute(command, this.controller.signal);
    } catch (error) {
      if (!this.controller.signal.aborted) this.fail(error);
    } finally {
      this.replaying = false;
      this.pause();
    }
  }
  async trainEditedData() {
    this.controller.abort();
    this.controller = new AbortController();
    this.running = true;
    this.step = this.commands.length;
    this.clock.paused = false;
    this.world.setPaused(false);
    this.bus.emit("controls", { enabled: false });
    this.state("running");
    const signal = this.controller.signal;
    try {
      await this.train(50, signal);
      if (!signal.aborted) {
        this.running = false;
        this.state("finished");
        this.bus.emit("controls", { enabled: true });
      }
    } catch (error) {
      if (!signal.aborted) this.fail(error);
    }
  }
  stop() {
    this.controller.abort();
    this.running = false;
    this.replaying = false;
    this.clock.paused = false;
    this.world.setPaused(false);
    this.state("idle");
  }
}
