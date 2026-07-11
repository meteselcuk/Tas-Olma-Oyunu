import * as THREE from "three";
import { GAME_EVENTS } from "../core/EventBus.js";

export const ERA_STATES = Object.freeze({
  IDLE: "IDLE",
  PRELOADING: "PRELOADING",
  TRANSITIONING: "TRANSITIONING",
});

const lerp = (from, to, alpha) => THREE.MathUtils.lerp(from ?? to, to ?? from, alpha);

export class EraManager {
  constructor({ registry, context, eventBus, transitionDuration = 3.2 }) {
    this.registry = registry;
    this.context = context;
    this.eventBus = eventBus;
    this.transitionDuration = transitionDuration;
    this.state = ERA_STATES.IDLE;
    this.activeEra = null;
    this.activeIndex = -1;
    this.transition = null;
    this.queuedIndex = null;
    this.eraElapsed = 0;
    this.factElapsed = 0;
    this.factIndex = 0;
    this.timelineCompleted = false;
  }

  async start(index = 0) {
    await this.goTo(index, { instant: true, source: "bootstrap" });
  }

  async goTo(index, { instant = false, source = "manual", transitionSpeed = 1 } = {}) {
    const targetIndex = THREE.MathUtils.clamp(Math.round(index), 0, this.registry.length - 1);
    if (this.state !== ERA_STATES.IDLE) {
      this.queuedIndex = targetIndex;
      return;
    }
    if (targetIndex === this.activeIndex && this.activeEra) return;

    this.state = ERA_STATES.PRELOADING;
    const entry = this.registry[targetIndex];
    const EraClass = await entry.load();
    const nextEra = new EraClass(this.context, entry.config);
    await nextEra.init();
    nextEra.activate(transitionSpeed);

    if (!this.activeEra || instant) {
      this.activeEra?.destroy();
      nextEra.setTransitionAlpha(1);
      this.#commit(nextEra, targetIndex, source);
      return;
    }

    nextEra.setTransitionAlpha(0);
    this.activeEra.deactivate();
    this.transition = {
      duration: this.transitionDuration / Math.max(transitionSpeed, 0.01),
      elapsed: 0,
      from: this.activeEra,
      fromEnvironment: this.activeEra.environment,
      source,
      targetIndex,
      to: nextEra,
      toEnvironment: nextEra.environment,
    };
    this.state = ERA_STATES.TRANSITIONING;
    this.context.engine.cameraRig.setPreset(nextEra.config.camera);
    this.eventBus.emit(GAME_EVENTS.ERA_TRANSITION, {
      from: this.activeEra.config,
      progress: 0,
      state: this.state,
      to: nextEra.config,
    });
  }

  update(deltaTime, elapsedTime, realDeltaTime = deltaTime) {
    if (this.state === ERA_STATES.TRANSITIONING) {
      this.#updateTransition(realDeltaTime, deltaTime, elapsedTime);
      return;
    }
    if (!this.activeEra || this.state !== ERA_STATES.IDLE) return;

    this.activeEra.update(deltaTime, elapsedTime);
    if (deltaTime <= 0) return;
    this.eraElapsed += deltaTime;
    this.factElapsed += deltaTime;

    const facts = this.activeEra.config.facts ?? [];
    const factInterval = this.activeEra.config.factInterval ?? 5.5;
    if (facts.length && this.factElapsed >= factInterval) {
      this.factElapsed = 0;
      this.factIndex = (this.factIndex + 1) % facts.length;
      this.eventBus.emit(GAME_EVENTS.ERA_FACT, {
        config: this.activeEra.config,
        fact: facts[this.factIndex],
        index: this.factIndex,
      });
    }

    if (this.eraElapsed >= this.activeEra.config.duration) {
      if (this.activeIndex < this.registry.length - 1) {
        void this.goTo(this.activeIndex + 1, { source: "timeline" });
      } else if (!this.timelineCompleted) {
        this.timelineCompleted = true;
        this.eventBus.emit(GAME_EVENTS.TIMELINE_COMPLETE, { config: this.activeEra.config });
      }
    }
  }

  next() {
    return this.goTo(Math.min(this.activeIndex + 1, this.registry.length - 1), { source: "manual" });
  }

  previous() {
    return this.goTo(Math.max(this.activeIndex - 1, 0), { source: "manual" });
  }

  get snapshot() {
    const duration = this.activeEra?.config.duration ?? 1;
    return {
      config: this.activeEra?.config ?? null,
      eraElapsed: this.eraElapsed,
      index: this.activeIndex,
      progress: THREE.MathUtils.clamp(this.eraElapsed / duration, 0, 1),
      state: this.state,
    };
  }

  destroy() {
    this.activeEra?.destroy();
    this.transition?.to?.destroy();
    this.activeEra = null;
    this.transition = null;
  }

  #updateTransition(realDeltaTime, simulationDeltaTime, elapsedTime) {
    const transition = this.transition;
    if (!transition) return;
    transition.elapsed += realDeltaTime;
    const rawProgress = THREE.MathUtils.clamp(transition.elapsed / transition.duration, 0, 1);
    const progress = rawProgress * rawProgress * (3 - 2 * rawProgress);

    transition.from.update(simulationDeltaTime, elapsedTime);
    transition.to.update(simulationDeltaTime, elapsedTime);
    transition.from.setTransitionAlpha(1 - progress);
    transition.to.setTransitionAlpha(progress);
    this.context.engine.applyEnvironment(
      this.#interpolateEnvironment(transition.fromEnvironment, transition.toEnvironment, progress),
    );
    this.eventBus.emit(GAME_EVENTS.ERA_TRANSITION, {
      from: transition.from.config,
      progress,
      state: this.state,
      to: transition.to.config,
    });

    if (rawProgress >= 1) {
      transition.from.destroy();
      this.#commit(transition.to, transition.targetIndex, transition.source);
    }
  }

  #commit(era, index, source) {
    this.activeEra = era;
    this.activeIndex = index;
    this.activeEra.activate();
    this.activeEra.setTransitionAlpha(1);
    this.state = ERA_STATES.IDLE;
    this.transition = null;
    this.eraElapsed = 0;
    this.factElapsed = 0;
    this.factIndex = 0;
    this.timelineCompleted = false;
    this.context.engine.applyEnvironment(era.environment);
    this.context.engine.cameraRig.setPreset(era.config.camera, source === "bootstrap");
    this.eventBus.emit(GAME_EVENTS.ERA_CHANGED, { config: era.config, index, source });
    if (era.config.facts?.[0]) {
      this.eventBus.emit(GAME_EVENTS.ERA_FACT, { config: era.config, fact: era.config.facts[0], index: 0 });
    }

    if (this.queuedIndex !== null && this.queuedIndex !== index) {
      const queuedIndex = this.queuedIndex;
      this.queuedIndex = null;
      queueMicrotask(() => void this.goTo(queuedIndex, { source: "queued" }));
    } else {
      this.queuedIndex = null;
    }
  }

  #interpolateEnvironment(from = {}, to = {}, alpha) {
    const fromFog = from.fog ?? {};
    const toFog = to.fog ?? {};
    const fromPost = from.postFX ?? {};
    const toPost = to.postFX ?? {};
    const background = new THREE.Color(from.background ?? 0x101010)
      .lerp(new THREE.Color(to.background ?? 0x101010), alpha)
      .getHex();
    const fogColor = new THREE.Color(fromFog.color ?? from.background ?? 0x101010)
      .lerp(new THREE.Color(toFog.color ?? to.background ?? 0x101010), alpha)
      .getHex();

    return {
      background,
      exposure: lerp(from.exposure ?? 1, to.exposure ?? 1, alpha),
      fog: {
        color: fogColor,
        far: lerp(fromFog.far ?? 120, toFog.far ?? 120, alpha),
        near: lerp(fromFog.near ?? 24, toFog.near ?? 24, alpha),
      },
      postFX: {
        ao: alpha < 0.5 ? fromPost.ao : toPost.ao,
        aoIntensity: lerp(fromPost.aoIntensity ?? 0.72, toPost.aoIntensity ?? 0.72, alpha),
        aperture: lerp(fromPost.aperture ?? 0.00008, toPost.aperture ?? 0.00008, alpha),
        bloom: alpha < 0.5 ? fromPost.bloom : toPost.bloom,
        bloomRadius: lerp(fromPost.bloomRadius ?? 0.45, toPost.bloomRadius ?? 0.45, alpha),
        bloomStrength: lerp(fromPost.bloomStrength ?? 0.28, toPost.bloomStrength ?? 0.28, alpha),
        bloomThreshold: lerp(fromPost.bloomThreshold ?? 0.9, toPost.bloomThreshold ?? 0.9, alpha),
        dof: alpha < 0.5 ? fromPost.dof : toPost.dof,
        focus: lerp(fromPost.focus ?? 18, toPost.focus ?? 18, alpha),
        maxBlur: lerp(fromPost.maxBlur ?? 0.006, toPost.maxBlur ?? 0.006, alpha),
      },
    };
  }
}
