import * as THREE from "three";
import { PostProcessing } from "./PostProcessing.js";
import { CinematicCameraRig } from "./CinematicCameraRig.js";
import { GAME_EVENTS } from "./EventBus.js";

function selectQuality() {
  const compact = window.innerWidth < 820;
  const constrainedCpu = (navigator.hardwareConcurrency ?? 8) < 6;
  if (compact || constrainedCpu) return "performance";
  return (navigator.hardwareConcurrency ?? 8) >= 10 ? "ultra" : "high";
}

export class GameEngine {
  constructor({ canvas, eventBus, quality = selectQuality() }) {
    if (!canvas) throw new Error("GameEngine bir canvas öğesi gerektirir.");
    this.canvas = canvas;
    this.eventBus = eventBus;
    this.quality = quality;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1010);
    this.scene.fog = new THREE.Fog(0x0b1010, 25, 120);

    // Geniş açı + yakın near düzlemi: kamera yerdeki 25 cm'lik taşa yaklaşırken
    // etraftaki dünyanın devasa görünmesini sağlayan sinematik "eziklik" lensi.
    this.camera = new THREE.PerspectiveCamera(56, 1, 0.05, 1200);
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: quality !== "performance",
      alpha: false,
      powerPreference: "high-performance",
      stencil: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = quality === "ultra" ? THREE.VSMShadowMap : THREE.PCFSoftShadowMap;
    // Modern Three.js sürümlerinde fiziksel ışık hesabı varsayılan ve zorunlu davranıştır.

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.updateHandler = null;
    this.running = false;
    this.statsAccumulator = 0;
    this.cameraRig = new CinematicCameraRig(this.camera, canvas);
    this.postProcessing = new PostProcessing({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      quality,
    });

    this.resize = this.resize.bind(this);
    this.handleVisibility = this.handleVisibility.bind(this);
    window.addEventListener("resize", this.resize);
    document.addEventListener("visibilitychange", this.handleVisibility);
    this.resize();
  }

  setUpdateHandler(handler) {
    this.updateHandler = handler;
  }

  applyEnvironment(environment = {}) {
    const background = new THREE.Color(environment.background ?? 0x0b1010);
    this.scene.background.copy(background);
    const fog = environment.fog ?? {};
    if (!(this.scene.fog instanceof THREE.Fog)) {
      this.scene.fog = new THREE.Fog(fog.color ?? background, fog.near ?? 24, fog.far ?? 120);
    }
    this.scene.fog.color.set(fog.color ?? background);
    this.scene.fog.near = fog.near ?? 24;
    this.scene.fog.far = fog.far ?? 120;
    this.renderer.toneMappingExposure = environment.exposure ?? 1;
    this.postProcessing.setPreset(environment.postFX);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.start();
    this.renderer.setAnimationLoop(() => this.#frame());
  }

  stop() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
    this.clock.stop();
  }

  resize() {
    const width = Math.max(this.canvas.clientWidth || window.innerWidth, 1);
    const height = Math.max(this.canvas.clientHeight || window.innerHeight, 1);
    const pixelRatioCap = this.quality === "ultra" ? 2 : this.quality === "high" ? 1.6 : 1.15;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioCap));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.postProcessing.setSize(width, height);
  }

  handleVisibility() {
    if (!document.hidden) {
      this.clock.stop();
      this.clock.start();
    }
  }

  #frame() {
    if (!this.running) return;
    const realDeltaTime = Math.min(this.clock.getDelta(), 1);
    const frameDeltaTime = Math.min(realDeltaTime, 0.1);
    this.elapsed += realDeltaTime;
    this.updateHandler?.(frameDeltaTime, this.elapsed, realDeltaTime);
    this.cameraRig.update(frameDeltaTime, this.elapsed);
    this.postProcessing.render(frameDeltaTime);

    this.statsAccumulator += realDeltaTime;
    if (this.statsAccumulator >= 1) {
      this.eventBus?.emit(GAME_EVENTS.ENGINE_STATS, {
        calls: this.renderer.info.render.calls,
        geometries: this.renderer.info.memory.geometries,
        quality: this.quality,
        triangles: this.renderer.info.render.triangles,
      });
      this.renderer.info.reset();
      this.statsAccumulator = 0;
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.handleVisibility);
    this.cameraRig.destroy();
    this.postProcessing.dispose();
    this.renderer.dispose();
  }
}
