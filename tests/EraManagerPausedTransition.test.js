import test from "node:test";
import assert from "node:assert/strict";
import { EventBus } from "../src/core/EventBus.js";
import { EraManager } from "../src/eras/EraManager.js";

class PauseAwareEra {
  constructor(_context, config) {
    this.config = config;
    this.environment = config.environment;
    this.alpha = 0;
  }

  async init() {}
  activate() {}
  deactivate() {}
  update() {}
  setTransitionAlpha(alpha) { this.alpha = alpha; }
  destroy() {}
}

const makeConfig = (id) => ({
  id,
  name: id,
  duration: 10,
  facts: [],
  camera: {},
  environment: { background: 0, fog: { color: 0, near: 1, far: 10 }, postFX: {} },
});

test("crossfade continues in real time while simulation time is paused", async () => {
  const context = { engine: { applyEnvironment() {}, cameraRig: { setPreset() {} } } };
  const registry = ["one", "two"].map((id) => ({ config: makeConfig(id), load: async () => PauseAwareEra }));
  const manager = new EraManager({ registry, context, eventBus: new EventBus(), transitionDuration: 1 });

  await manager.start(0);
  await manager.goTo(1);
  manager.update(0, 0, 1);

  assert.equal(manager.activeIndex, 1);
  assert.equal(manager.activeEra.alpha, 1);
});
