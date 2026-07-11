import test from "node:test";
import assert from "node:assert/strict";
import { EventBus } from "../src/core/EventBus.js";
import { ERA_STATES, EraManager } from "../src/eras/EraManager.js";

class FakeEra {
  constructor(_context, config) {
    this.config = config;
    this.environment = config.environment;
    this.destroyed = false;
    this.alpha = 0;
  }

  async init() {}
  activate() {}
  deactivate() {}
  update() {}
  setTransitionAlpha(alpha) { this.alpha = alpha; }
  destroy() { this.destroyed = true; }
}

const config = (id) => ({
  id,
  name: id,
  duration: 10,
  facts: [],
  camera: {},
  environment: { background: 0, fog: { color: 0, near: 1, far: 10 }, postFX: {} },
});

test("EraManager commits an initial era and crossfades to the next", async () => {
  const appliedEnvironments = [];
  const context = {
    engine: {
      applyEnvironment: (environment) => appliedEnvironments.push(environment),
      cameraRig: { setPreset() {} },
    },
  };
  const registry = ["one", "two"].map((id) => ({ config: config(id), load: async () => FakeEra }));
  const manager = new EraManager({ registry, context, eventBus: new EventBus(), transitionDuration: 1 });

  await manager.start(0);
  assert.equal(manager.activeIndex, 0);
  assert.equal(manager.state, ERA_STATES.IDLE);

  const previous = manager.activeEra;
  await manager.goTo(1);
  assert.equal(manager.state, ERA_STATES.TRANSITIONING);
  manager.update(1, 1, 1);
  assert.equal(manager.activeIndex, 1);
  assert.equal(previous.destroyed, true);
  assert.equal(manager.activeEra.alpha, 1);
  assert.ok(appliedEnvironments.length >= 2);
});
