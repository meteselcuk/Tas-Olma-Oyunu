import * as THREE from "three";
import { MANUAL_PBR_PATHS } from "../core/AssetManager.js";
import { applyManualShader, updateManualShader } from "../vfx/Shaders.js";

// SceneKit.terrainHeight sahne merkezinde bu kotta düzleşir; taş buraya oturur.
export const GROUND_LEVEL = -0.35;
// 25 cm çap => 0.125 m yarıçap.
export const STONE_RADIUS = 0.125;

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
    // 25 cm çapında, oval ve basık bir dere taşı: yarıçap 0.125 m, ardından
    // Y/Z eksenlerinde ezilerek yassı çakıl formu geometriye işlenir.
    const geometry = new THREE.DodecahedronGeometry(STONE_RADIUS, 3);
    const positions = geometry.attributes.position;
    for (let index = 0; index < positions.count; index += 1) {
      const vertex = new THREE.Vector3().fromBufferAttribute(positions, index);
      const distortion = 0.96 + Math.sin(index * 12.9898) * 0.03 + Math.cos(index * 4.37) * 0.02;
      vertex.multiplyScalar(distortion);
      positions.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
    geometry.scale(1, 0.55, 0.8);
    geometry.computeVertexNormals();

    const material = await this.assets.loadPBRMaterial("witness-stone", MANUAL_PBR_PATHS.stone, {
      color: 0x756d5e,
      roughness: 0.95,
      repeat: [2, 2],
    });
    material.envMapIntensity = 0.72;
    applyManualShader(material, { tint: 0xb4aa96, tintStrength: 0.08 });
    this.mesh = new THREE.Mesh(geometry, material);
    // Taş toprağa hafifçe gömülü: yarı yüksekliğinden biraz daha az yukarıda.
    this.mesh.position.y = GROUND_LEVEL + STONE_RADIUS * 0.55 * 0.78;
    this.mesh.rotation.set(-0.12, 0.55, 0.08);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.root.add(this.mesh);

    const marker = new THREE.Mesh(
      new THREE.RingGeometry(0.19, 0.23, 48),
      new THREE.MeshBasicMaterial({ color: 0xf6bd5b, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
    );
    marker.rotation.x = -Math.PI / 2;
    marker.position.y = GROUND_LEVEL + 0.006;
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
    // Küçük çakıl ölçeğinde final fırlatışı: kadraja uygun, daha alçak bir yay.
    this.velocity.set(0.9, 5.5, -0.7);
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
