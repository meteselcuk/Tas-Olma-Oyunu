import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addSkyLight, addTerrain, seededRandom } from "../shared/SceneKit.js";

export default class FutureEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x111522, amplitude: 0.24, tint: 0x25344f });
    addSkyLight(this, { sky: 0x202b58, ground: 0x070910, intensity: 0.72 });
    const random = seededRandom(1401);
    const towerMaterials = [
      this.createMaterial({ color: 0x273654, emissive: 0x1f8dff, emissiveIntensity: 1.4, roughness: 0.26, metalness: 0.72 }),
      this.createMaterial({ color: 0x4a2347, emissive: 0xff3cae, emissiveIntensity: 1.25, roughness: 0.25, metalness: 0.64 }),
      this.createMaterial({ color: 0x1c4844, emissive: 0x2dffc6, emissiveIntensity: 1.12, roughness: 0.3, metalness: 0.58 }),
    ];
    for (let index = 0; index < 34; index += 1) {
      const angle = random() * Math.PI * 2;
      const radius = 18 + random() * 57;
      const height = 14 + random() * 52;
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(2 + random() * 2.8, 3 + random() * 3.5, height, 7 + Math.floor(random() * 5)),
        towerMaterials[index % towerMaterials.length],
      );
      tower.position.set(Math.cos(angle) * radius, height / 2, Math.sin(angle) * radius);
      tower.rotation.y = random() * Math.PI;
      tower.castShadow = true;
      this.add(tower);
      if (index % 4 === 0) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(3.8 + random() * 2, 0.12, 8, 32),
          towerMaterials[(index + 1) % towerMaterials.length],
        );
        ring.position.copy(tower.position);
        ring.position.y = height * 0.72;
        ring.rotation.x = Math.PI / 2;
        this.add(ring);
      }
    }

    const flyers = new THREE.Group();
    for (let index = 0; index < 22; index += 1) {
      const flyer = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 0.9), towerMaterials[index % 3]);
      flyer.userData.angle = (index / 22) * Math.PI * 2;
      flyer.userData.radius = 24 + (index % 7) * 7;
      flyer.userData.height = 12 + (index % 5) * 6;
      flyers.add(flyer);
    }
    this.add(flyers);
    this.registerSystem((deltaTime, elapsedTime) => {
      flyers.children.forEach((flyer, index) => {
        flyer.userData.angle += deltaTime * (0.22 + (index % 5) * 0.045);
        const angle = flyer.userData.angle;
        flyer.position.set(
          Math.cos(angle) * flyer.userData.radius,
          flyer.userData.height + Math.sin(elapsedTime * 1.5 + index) * 1.2,
          Math.sin(angle) * flyer.userData.radius,
        );
        flyer.rotation.y = -angle;
      });
    });
  }
}
