import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addForest, addRocks, addSkyLight, addSun, addTerrain, seededRandom, terrainHeight } from "../shared/SceneKit.js";

export default class DeepTimeEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x384d3b, amplitude: 1.6, tint: 0x7ea68b });
    addSkyLight(this, { sky: 0x8ba9a1, ground: 0x1c231d, intensity: 1.55 });
    addSun(this, { color: 0xe7d2a2, intensity: 3.8, position: [-42, 46, 18] });
    addForest(this, { count: 110, seed: 111, radius: 82, crownColor: 0x1d3b28, trunkColor: 0x3d3022, amplitude: 1.6, windStrength: 0.055 });
    addRocks(this, { count: 68, seed: 112, radius: 84, color: 0x4f574e, amplitude: 1.6 });

    const random = seededRandom(113);
    const material = this.createMaterial({ color: 0x233a2c, roughness: 0.93 }, { windStrength: 0.075 });
    for (let index = 0; index < 18; index += 1) {
      const angle = random() * Math.PI * 2;
      const radius = 15 + random() * 45;
      const fern = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.5, 7), material);
      fern.position.set(Math.cos(angle) * radius, terrainHeight(Math.cos(angle) * radius, Math.sin(angle) * radius, 1.6) + 1.7, Math.sin(angle) * radius);
      fern.scale.set(1.2, 1, 0.25);
      fern.rotation.z = (random() - 0.5) * 0.22;
      fern.castShadow = true;
      this.add(fern);
    }
  }
}
