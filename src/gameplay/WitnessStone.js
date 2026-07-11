import * as THREE from "three";
import { MANUAL_PBR_PATHS } from "../core/AssetManager.js";
import { applyManualShader, updateManualShader } from "../vfx/Shaders.js";

const REACTIONS = {
  move: ["Bacak bulunamadı.", "Yol hazır. Yolculuk özelliği lisans dışında.", "Koordinatların fikrini değiştirmedi."],
  jump: ["Yerçekimi teklifini yine reddetmedi.", "Kas sistemi yüklenemedi.", "Zıplama animasyonu taşın hayal gücünde oynatıldı."],
  speak: ["...", "Jeolojik sessizlik başarıyla iletildi.", "Ses aygıtı: tortul kayaç."],
  protest: ["Tarihin en uzun oturma eylemi sürüyor.", "Pankart yok; duruş fazlasıyla net.", "Sistem seni doğal çevre düzenlemesi sandı."],
  premium: ["Premium Taş etkin. Görsel fark: bilirkişi incelemesi bekleniyor.", "Abonelik yenilendi. Hareket kabiliyeti ayrıca satılıyor.", "Yeni kaplama sözde geldi; sen aynı görünüyorsun."],
};

export class WitnessStone {
  constructor({ scene, assets, engine }) {
    this.scene = scene;
    this.assets = assets;
    this.engine = engine;
    this.root = new THREE.Group();
    this.root.name = "WitnessStone";
    this.scene.add(this.root);
    this.mesh = null;
    this.actions = 0;
    this.premiumAttempts = 0;
    this.flying = false;
    this.velocity = new THREE.Vector3();
    this.angularVelocity = new THREE.Vector3();
  }

  async init() {
    const geometry = new THREE.DodecahedronGeometry(1.65, 3);
    const positions = geometry.attributes.position;
    for (let index = 0; index < positions.count; index += 1) {
      const vertex = new THREE.Vector3().fromBufferAttribute(positions, index);
      const distortion = 0.9 + Math.sin(index * 12.9898) * 0.055 + Math.cos(index * 4.37) * 0.035;
      vertex.multiplyScalar(distortion);
      positions.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
    geometry.computeVertexNormals();

    const material = await this.assets.loadPBRMaterial("witness-stone", MANUAL_PBR_PATHS.stone, {
      color: 0x756d5e,
      roughness: 0.92,
      repeat: [2, 2],
    });
    material.envMapIntensity = 0.72;
    applyManualShader(material, { tint: 0xb4aa96, tintStrength: 0.08 });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.y = 1.28;
    this.mesh.rotation.set(-0.12, 0.55, 0.08);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.root.add(this.mesh);

    const marker = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.28, 64),
      new THREE.MeshBasicMaterial({ color: 0xf6bd5b, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
    );
    marker.rotation.x = -Math.PI / 2;
    marker.position.y = 0.05;
    this.root.add(marker);
    return this;
  }

  attempt(action) {
    this.actions += 1;
    if (action === "premium") this.premiumAttempts += 1;
    this.engine.cameraRig.addShake(0.08);
    const reactions = REACTIONS[action] ?? REACTIONS.move;
    return reactions[(this.actions + this.premiumAttempts) % reactions.length];
  }

  hit(strength = 0.15) {
    if (!this.mesh || this.flying) return;
    this.mesh.rotation.z += strength * 0.08;
    this.engine.cameraRig.addShake(strength);
  }

  launch() {
    if (this.flying) return;
    this.flying = true;
    this.velocity.set(1.8, 11.5, -1.3);
    this.angularVelocity.set(2.8, 1.9, 2.2);
  }

  update(deltaTime, elapsedTime) {
    if (!this.mesh) return;
    updateManualShader(this.mesh.material, elapsedTime);
    if (!this.flying) return;
    this.velocity.y -= 9.81 * deltaTime;
    this.root.position.addScaledVector(this.velocity, deltaTime);
    this.root.rotation.x += this.angularVelocity.x * deltaTime;
    this.root.rotation.y += this.angularVelocity.y * deltaTime;
    this.root.rotation.z += this.angularVelocity.z * deltaTime;
    if (this.root.position.y < 0) {
      this.root.position.y = 0;
      this.velocity.y *= -0.34;
      this.velocity.x *= 0.72;
      this.velocity.z *= 0.72;
      this.engine.cameraRig.addShake(Math.abs(this.velocity.y) * 0.035);
    }
  }

  destroy() {
    this.root.traverse((node) => {
      node.geometry?.dispose?.();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.filter(Boolean).forEach((material) => material.dispose?.());
    });
    this.root.removeFromParent();
  }
}
