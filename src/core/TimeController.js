import { GAME_EVENTS } from "./EventBus.js";

export class TimeController {
  constructor({ eventBus, scales = [0.25, 0.5, 1, 2, 4, 8], maxDelta = 0.1 } = {}) {
    this.eventBus = eventBus;
    this.scales = [...scales].sort((a, b) => a - b);
    this.maxDelta = maxDelta;
    this.timeScale = 1;
    this.paused = true;
    this.elapsed = 0;
    this.realElapsed = 0;
  }

  tick(realDelta) {
    const safeDelta = Math.min(Math.max(realDelta, 0), this.maxDelta);
    this.realElapsed += safeDelta;
    const gameDelta = this.paused ? 0 : safeDelta * this.timeScale;
    this.elapsed += gameDelta;
    return gameDelta;
  }

  setScale(scale) {
    if (!Number.isFinite(scale) || scale <= 0) return this.timeScale;
    this.timeScale = scale;
    this.#notify();
    return this.timeScale;
  }

  step(direction) {
    const currentIndex = this.scales.reduce((bestIndex, candidate, index) => {
      return Math.abs(candidate - this.timeScale) < Math.abs(this.scales[bestIndex] - this.timeScale)
        ? index
        : bestIndex;
    }, 0);
    const nextIndex = Math.min(Math.max(currentIndex + Math.sign(direction), 0), this.scales.length - 1);
    return this.setScale(this.scales[nextIndex]);
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    this.#notify();
  }

  togglePause() {
    this.setPaused(!this.paused);
    return this.paused;
  }

  reset() {
    this.elapsed = 0;
    this.realElapsed = 0;
    this.timeScale = 1;
    this.paused = true;
    this.#notify();
  }

  get snapshot() {
    return {
      elapsed: this.elapsed,
      paused: this.paused,
      realElapsed: this.realElapsed,
      scale: this.timeScale,
    };
  }

  #notify() {
    this.eventBus?.emit(GAME_EVENTS.TIME_CHANGED, this.snapshot);
  }
}
