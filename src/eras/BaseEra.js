import * as THREE from "three";
import { applyManualShader, updateManualShader } from "../vfx/Shaders.js";

export class BaseEra {
  constructor(context, config) {
    if (new.target === BaseEra) throw new TypeError("BaseEra doğrudan örneklenemez.");
    if (!context?.scene || !config?.id) throw new Error("Bir çağ, scene context ve config.id gerektirir.");

    this.context = context;
    this.config = config;
    this.root = new THREE.Group();
    this.root.name = `Era:${config.id}`;
    this.context.scene.add(this.root);
    this.initialized = false;
    this.active = false;
    this.transitionAlpha = 0;
    this.transitionSpeed = 1;
    this.systems = new Set();
    this.materialStates = new Map();
    this.lightStates = new Map();
    this.elapsed = 0;
  }

  async init() {
    if (this.initialized) return this;
    await this.preload();
    await this.build();
    this.#captureTransitionState();
    this.setTransitionAlpha(0);
    this.initialized = true;
    return this;
  }

  async preload() {
    const assets = this.config.assets ?? [];
    await Promise.all(
      assets.map((asset) => {
        if (asset.type === "model") {
          return this.context.assets.loadModel(asset.key, asset.url, asset.fallback);
        }
        if (asset.type === "texture") {
          return this.context.assets.loadTexture(asset.key, asset.url, asset.options);
        }
        return Promise.resolve();
      }),
    );
  }

  async build() {
    throw new Error(`${this.constructor.name}.build() uygulanmalıdır.`);
  }

  activate(transitionSpeed = 1) {
    this.active = true;
    this.transitionSpeed = Math.max(transitionSpeed, 0.01);
    this.root.visible = true;
    this.onActivate?.();
  }

  deactivate() {
    this.active = false;
    this.onDeactivate?.();
  }

  update(deltaTime, elapsedTime) {
    if (!this.initialized) return;
    this.elapsed += deltaTime;
    this.systems.forEach((system) => {
      if (typeof system === "function") system(deltaTime, elapsedTime, this);
      else system.update?.(deltaTime, elapsedTime);
    });
    this.materialStates.forEach((_state, material) => updateManualShader(material, elapsedTime));
    this.onUpdate?.(deltaTime, elapsedTime);
  }

  setTransitionAlpha(alpha) {
    this.transitionAlpha = THREE.MathUtils.clamp(alpha, 0, 1);
    this.root.visible = this.transitionAlpha > 0.001;

    this.materialStates.forEach((state, material) => {
      const wasTransparent = material.transparent;
      material.opacity = state.opacity * this.transitionAlpha;
      if (this.transitionAlpha < 0.999) {
        material.transparent = true;
        material.depthWrite = false;
      } else {
        material.transparent = state.transparent;
        material.depthWrite = state.depthWrite;
      }
      if (material.uniforms?.uOpacity) material.uniforms.uOpacity.value = this.transitionAlpha;
      if (wasTransparent !== material.transparent) material.needsUpdate = true;
    });
    this.lightStates.forEach((intensity, light) => {
      light.intensity = intensity * this.transitionAlpha;
    });
    this.systems.forEach((system) => system?.setOpacity?.(this.transitionAlpha));
  }

  createMaterial(parameters = {}, shaderOptions = {}) {
    const { physical = false, ...materialParameters } = parameters;
    const material = physical
      ? new THREE.MeshPhysicalMaterial(materialParameters)
      : new THREE.MeshStandardMaterial(materialParameters);
    return applyManualShader(material, shaderOptions);
  }

  add(...objects) {
    this.root.add(...objects.filter(Boolean));
    return objects[0];
  }

  registerSystem(system) {
    this.systems.add(system);
    return system;
  }

  get environment() {
    return this.config.environment;
  }

  destroy() {
    this.deactivate();
    const geometries = new Set();
    const materials = new Set();
    this.root.traverse((node) => {
      if (node.geometry) geometries.add(node.geometry);
      const nodeMaterials = Array.isArray(node.material) ? node.material : [node.material];
      nodeMaterials.filter(Boolean).forEach((material) => materials.add(material));
    });
    this.systems.forEach((system) => system?.dispose?.());
    geometries.forEach((geometry) => geometry.dispose?.());
    materials.forEach((material) => material.dispose?.());
    this.systems.clear();
    this.materialStates.clear();
    this.lightStates.clear();
    this.root.removeFromParent();
    this.initialized = false;
  }

  #captureTransitionState() {
    this.root.traverse((node) => {
      if (node.isLight) this.lightStates.set(node, node.intensity);
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.filter(Boolean).forEach((material) => {
        if (!this.materialStates.has(material)) {
          this.materialStates.set(material, {
            depthWrite: material.depthWrite,
            opacity: material.opacity,
            transparent: material.transparent,
          });
        }
      });
    });
  }
}
