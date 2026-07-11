import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { clone as cloneSkeleton } from "three/addons/utils/SkeletonUtils.js";
import { GAME_EVENTS } from "./EventBus.js";

// TODO: MANUEL MÜDAHALE - Buraya gerçek .glb model yollarını ekleyin.
export const MANUAL_MODEL_PATHS = Object.freeze({
  witnessStone: null,
  firstFirePeople: null,
  gobeklitepePillar: null,
  pyramidWorkers: null,
  industrialTrain: null,
  modernVehicles: null,
  futureArchitecture: null,
});

// TODO: MANUEL MÜDAHALE - Buraya gerçek PBR doku setlerinin yollarını ekleyin.
export const MANUAL_PBR_PATHS = Object.freeze({
  stone: { color: null, normal: null, roughness: null, ao: null },
  soil: { color: null, normal: null, roughness: null, ao: null },
  limestone: { color: null, normal: null, roughness: null, ao: null },
  brick: { color: null, normal: null, roughness: null, ao: null },
  metal: { color: null, normal: null, roughness: null, ao: null },
});

// TODO: MANUEL MÜDAHALE - Buraya lisanslı HDRI ortam haritası yolunu ekleyin.
export const MANUAL_HDRI_PATH = null;

// public/ kökünden servis edilir; kendi tree.glb dosyanızı aynı yola koymanız yeterli.
export const TREE_MODEL_PATH = "assets/models/tree.glb";

export class AssetManager {
  constructor({ renderer, eventBus } = {}) {
    this.renderer = renderer;
    this.eventBus = eventBus;
    this.cache = new Map();
    this.failures = new Map();
    this.loadingManager = new THREE.LoadingManager();
    this.textureLoader = new THREE.TextureLoader(this.loadingManager);
    this.gltfLoader = new GLTFLoader(this.loadingManager);
    this.rgbeLoader = new RGBELoader(this.loadingManager);
  }

  async loadModel(key, url, fallbackOptions = {}) {
    const cacheKey = `model:${key}`;
    if (!this.cache.has(cacheKey)) {
      this.cache.set(
        cacheKey,
        this.#loadWithFallback(
          cacheKey,
          url ? () => this.gltfLoader.loadAsync(url).then((gltf) => gltf.scene) : null,
          () => this.createModelFallback(key, fallbackOptions),
        ),
      );
    }
    return this.cache.get(cacheKey);
  }

  async instantiateModel(key, url, fallbackOptions = {}) {
    const model = await this.loadModel(key, url, fallbackOptions);
    const instance = cloneSkeleton(model);
    instance.traverse((node) => {
      if (node.geometry) node.geometry = node.geometry.clone();
      if (Array.isArray(node.material)) node.material = node.material.map((material) => material.clone());
      else if (node.material) node.material = node.material.clone();
    });
    return instance;
  }

  // Tek bir GLTF modelini yükleyip sahnede yüzlerce kopyasını tek draw call ile
  // çizmek için InstancedMesh kümesi üretir. Model içindeki her Mesh düğümü,
  // kendi yerel dönüşümü instance matrisiyle çarpılarak ayrı bir InstancedMesh olur.
  async createInstancedModel(key, url, { transforms = [], name = `Instanced:${key}`, fallbackOptions = {} } = {}) {
    const source = await this.loadModel(key, url, fallbackOptions);
    source.updateMatrixWorld(true);

    const instanceMatrices = transforms.map((transform) => {
      if (transform instanceof THREE.Matrix4) return transform.clone();
      const position = new THREE.Vector3().fromArray(transform.position ?? [0, 0, 0]);
      const quaternion = new THREE.Quaternion().setFromEuler(
        new THREE.Euler().fromArray([...(transform.rotation ?? [0, 0, 0]), "XYZ"]),
      );
      const rawScale = transform.scale ?? [1, 1, 1];
      const scale = typeof rawScale === "number"
        ? new THREE.Vector3().setScalar(rawScale)
        : new THREE.Vector3().fromArray(rawScale);
      return new THREE.Matrix4().compose(position, quaternion, scale);
    });

    const group = new THREE.Group();
    group.name = name;
    const matrix = new THREE.Matrix4();
    source.traverse((node) => {
      if (!node.isMesh) return;
      // Materyaller klonlanır: aynı model iki çağda kullanılırsa geçiş
      // opaklıkları birbirini ezmesin.
      const material = Array.isArray(node.material)
        ? node.material.map((entry) => entry.clone())
        : node.material.clone();
      const mesh = new THREE.InstancedMesh(node.geometry, material, instanceMatrices.length);
      instanceMatrices.forEach((instanceMatrix, index) => {
        matrix.multiplyMatrices(instanceMatrix, node.matrixWorld);
        mesh.setMatrixAt(index, matrix);
      });
      mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `${name}:${node.name || "Mesh"}`;
      mesh.computeBoundingSphere();
      group.add(mesh);
    });
    return group;
  }

  async loadTexture(key, url, { colorSpace = THREE.NoColorSpace, repeat = [1, 1], fallbackType = "color" } = {}) {
    const cacheKey = `texture:${key}`;
    if (!this.cache.has(cacheKey)) {
      this.cache.set(
        cacheKey,
        this.#loadWithFallback(
          cacheKey,
          url ? () => this.textureLoader.loadAsync(url) : null,
          () => this.createTextureFallback(fallbackType),
        ).then((texture) => {
          texture.colorSpace = colorSpace;
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          texture.repeat.fromArray(repeat);
          texture.anisotropy = this.renderer?.capabilities.getMaxAnisotropy?.() ?? 1;
          texture.needsUpdate = true;
          return texture;
        }),
      );
    }
    return this.cache.get(cacheKey);
  }

  async loadPBRMaterial(key, paths = {}, options = {}) {
    const [map, normalMap, roughnessMap, aoMap] = await Promise.all([
      this.loadTexture(`${key}:color`, paths.color, {
        colorSpace: THREE.SRGBColorSpace,
        repeat: options.repeat,
        fallbackType: "color",
      }),
      this.loadTexture(`${key}:normal`, paths.normal, { repeat: options.repeat, fallbackType: "normal" }),
      this.loadTexture(`${key}:roughness`, paths.roughness, { repeat: options.repeat, fallbackType: "roughness" }),
      this.loadTexture(`${key}:ao`, paths.ao, { repeat: options.repeat, fallbackType: "ao" }),
    ]);

    return new THREE.MeshStandardMaterial({
      color: options.color ?? 0xffffff,
      map,
      normalMap,
      roughnessMap,
      aoMap,
      roughness: options.roughness ?? 0.88,
      metalness: options.metalness ?? 0,
    });
  }

  async loadEnvironment(url = MANUAL_HDRI_PATH) {
    const cacheKey = "environment:primary";
    if (!this.cache.has(cacheKey)) {
      this.cache.set(
        cacheKey,
        this.#loadWithFallback(
          cacheKey,
          url ? () => this.rgbeLoader.loadAsync(url) : null,
          () => null,
        ).then((texture) => {
          if (!texture || !this.renderer) return null;
          texture.mapping = THREE.EquirectangularReflectionMapping;
          return texture;
        }),
      );
    }
    return this.cache.get(cacheKey);
  }

  createModelFallback(key, { color = 0xd4923a, size = [2, 2, 2], shape = "box" } = {}) {
    if (shape === "tree") {
      const group = new THREE.Group();
      group.name = `Fallback:${key}`;
      group.userData.assetFallback = true;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.3, 3.2, 6),
        new THREE.MeshStandardMaterial({ color: 0x4a3623, roughness: 0.96 }),
      );
      trunk.position.y = 1.6;
      const crown = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.6, 1),
        new THREE.MeshStandardMaterial({ color: 0x2c5232, roughness: 0.94, flatShading: true }),
      );
      crown.position.y = 4.1;
      crown.scale.y = 0.85;
      group.add(trunk, crown);
      return group;
    }
    const geometry = shape === "rock" ? new THREE.DodecahedronGeometry(1, 1) : new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.82,
      metalness: 0.04,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.fromArray(size);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = `Fallback:${key}`;
    mesh.userData.assetFallback = true;
    return mesh;
  }

  createTextureFallback(type = "color") {
    const palettes = {
      ao: [255, 255, 255, 255],
      color: [132, 121, 102, 255],
      normal: [128, 128, 255, 255],
      roughness: [220, 220, 220, 255],
    };
    const pixel = palettes[type] ?? palettes.color;
    const data = new Uint8Array([...pixel, ...pixel, ...pixel, ...pixel]);
    const texture = new THREE.DataTexture(data, 2, 2, THREE.RGBAFormat);
    texture.needsUpdate = true;
    texture.userData.assetFallback = true;
    return texture;
  }

  async #loadWithFallback(key, loader, fallbackFactory) {
    if (!loader) return fallbackFactory();
    try {
      return await loader();
    } catch (error) {
      this.failures.set(key, error);
      this.eventBus?.emit(GAME_EVENTS.ASSET_ERROR, { error, key });
      return fallbackFactory();
    }
  }

  dispose() {
    this.cache.forEach(async (value) => {
      const asset = await value;
      if (asset?.isTexture) asset.dispose();
      asset?.traverse?.((node) => {
        node.geometry?.dispose?.();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.filter(Boolean).forEach((material) => material.dispose?.());
      });
    });
    this.cache.clear();
  }
}
