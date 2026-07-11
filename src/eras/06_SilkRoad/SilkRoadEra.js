import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addCampfire, addPeople, addRoad, addRocks, addSkyLight, addSun, addTerrain, seededRandom, terrainHeight } from "../shared/SceneKit.js";

export default class SilkRoadEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x8a674a, amplitude: 0.9, tint: 0xb98465 });
    addSkyLight(this, { sky: 0x8f8793, ground: 0x3e281e, intensity: 1.02 });
    addSun(this, { color: 0xffbd86, intensity: 3.5, position: [-45, 30, -25] });
    addRoad(this, { width: 7, length: 180, rotation: -0.42, color: 0x71543e });
    addRocks(this, { count: 48, seed: 701, radius: 83, color: 0x735748, amplitude: 0.9 });

    const random = seededRandom(702);
    const tentMaterial = this.createMaterial({ color: 0x9b5545, roughness: 0.92 });
    for (let index = 0; index < 9; index += 1) {
      const x = 8 + (random() - 0.5) * 26;
      const z = -19 + (random() - 0.5) * 18;
      const tent = new THREE.Mesh(new THREE.ConeGeometry(3.1, 3.5, 4), tentMaterial);
      tent.position.set(x, terrainHeight(x, z, 0.9) + 1.7, z);
      tent.rotation.y = Math.PI / 4;
      tent.castShadow = true;
      this.add(tent);
    }

    const caravan = new THREE.Group();
    const bodyMaterial = this.createMaterial({ color: 0x75503a, roughness: 0.9 });
    for (let index = 0; index < 14; index += 1) {
      const camel = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.4, 4, 8), bodyMaterial);
      camel.scale.set(1.45, 0.85, 0.65);
      camel.position.set(-45 + index * 6.5, 1.15, 18 - index * 2.75);
      camel.rotation.z = Math.PI / 2;
      camel.castShadow = true;
      caravan.add(camel);
    }
    this.add(caravan);
    this.registerSystem((deltaTime) => {
      caravan.position.x += deltaTime * 0.55;
      caravan.position.z += deltaTime * 0.22;
      if (caravan.position.x > 18) caravan.position.set(-28, 0, 11);
    });
    addPeople(this, { count: 24, seed: 703, radius: 28, color: 0x8a5844, center: [5, 0, -16], amplitude: 0.9 });
    addCampfire(this, { position: [3, 0.05, -15], intensity: 16 });
  }
}
