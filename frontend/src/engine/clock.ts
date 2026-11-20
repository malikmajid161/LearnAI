/** Wall-clock pacing obeys pause and current speed without losing remaining time. */
export class DirectorClock {
  paused = false;
  speed = 1;
  async wait(milliseconds: number, signal: AbortSignal) {
    if (signal.aborted) throw new DOMException("Stopped", "AbortError");
    if (milliseconds <= 0) return;
    return new Promise<void>((resolve, reject) => {
      let remaining = milliseconds,
        last = performance.now();
      const cleanup = () => {
        clearInterval(timer);
        signal.removeEventListener("abort", abort);
      };
      const abort = () => {
        cleanup();
        reject(new DOMException("Stopped", "AbortError"));
      };
      const timer = setInterval(() => {
        const now = performance.now();
        if (!this.paused) remaining -= (now - last) * this.speed;
        last = now;
        if (remaining <= 0) {
          cleanup();
          resolve();
        }
      }, 16);
      signal.addEventListener("abort", abort, { once: true });
    });
  }
  async checkpoint(signal: AbortSignal) {
    while (this.paused)
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => {
          signal.removeEventListener("abort", abort);
          resolve();
        }, 16);
        const abort = () => {
          clearTimeout(timer);
          reject(new DOMException("Stopped", "AbortError"));
        };
        signal.addEventListener("abort", abort, { once: true });
        if (signal.aborted) abort();
      });
    if (signal.aborted) throw new DOMException("Stopped", "AbortError");
  }
}
