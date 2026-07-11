import test from "node:test";
import assert from "node:assert/strict";
import { TimeController } from "../src/core/TimeController.js";

test("paused time does not advance the game clock", () => {
  const time = new TimeController({ maxDelta: 1 });
  assert.equal(time.tick(0.5), 0);
  assert.equal(time.elapsed, 0);
  assert.equal(time.realElapsed, 0.5);
});

test("time scale accelerates and slows game delta", () => {
  const time = new TimeController({ maxDelta: 1 });
  time.setPaused(false);
  time.setScale(4);
  assert.equal(time.tick(0.25), 1);
  time.setScale(0.5);
  assert.equal(time.tick(0.5), 0.25);
  assert.equal(time.elapsed, 1.25);
});

test("step stays inside configured speed boundaries", () => {
  const time = new TimeController({ scales: [0.5, 1, 2] });
  time.setScale(1);
  assert.equal(time.step(1), 2);
  assert.equal(time.step(1), 2);
  assert.equal(time.step(-1), 1);
});
