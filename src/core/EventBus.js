export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(eventName, listener) {
    const listeners = this.listeners.get(eventName) ?? new Set();
    listeners.add(listener);
    this.listeners.set(eventName, listeners);

    return () => this.off(eventName, listener);
  }

  once(eventName, listener) {
    const unsubscribe = this.on(eventName, (payload) => {
      unsubscribe();
      listener(payload);
    });
    return unsubscribe;
  }

  off(eventName, listener) {
    const listeners = this.listeners.get(eventName);
    listeners?.delete(listener);
    if (listeners?.size === 0) this.listeners.delete(eventName);
  }

  emit(eventName, payload) {
    const listeners = this.listeners.get(eventName);
    if (!listeners) return;
    [...listeners].forEach((listener) => listener(payload));
  }

  clear() {
    this.listeners.clear();
  }
}

export const GAME_EVENTS = Object.freeze({
  ASSET_ERROR: "asset:error",
  ENGINE_STATS: "engine:stats",
  ERA_CHANGED: "era:changed",
  ERA_FACT: "era:fact",
  ERA_TRANSITION: "era:transition",
  TIMELINE_COMPLETE: "timeline:complete",
  TIME_CHANGED: "time:changed",
  UI_ACTION: "ui:action",
  UI_ERA_SELECT: "ui:era-select",
  UI_NEXT_ERA: "ui:next-era",
  UI_PREVIOUS_ERA: "ui:previous-era",
  UI_START: "ui:start",
  UI_TIME_SCALE: "ui:time-scale",
  UI_TOGGLE_PAUSE: "ui:toggle-pause",
});
