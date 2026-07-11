import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addBox, addSkyLight, addSmoke, addTerrain, seededRandom } from "../shared/SceneKit.js";

export default class WorldAtWarEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x373a34, amplitude: 1.05, tint: 0x56564e });
    addSkyLight(this, { sky: 0x50585c, ground: 0x201d1a, intensity: 0.56 });

    const earth = this.createMaterial({ color: 0x42382d, roughness: 1 });
    [-22, 18].forEach((z, row) => {
      for (let index = 0; index < 8; index += 1) {
        addBox(this, {
          size: [11, 2.4, 3.2],
          position: [-42 + index * 12, 0.4, z + Math.sin(index * 1.4 + row) * 4],
          rotation: [0, (index % 2 ? 1 : -1) * 0.18, 0],
          material: earth,
          name: "TrenchBank",
        });
      }
    });

    const random = seededRandom(1101);
    for (let index = 0; index < 18; index += 1) {
      const x = -55 + random() * 110;
      const z = -48 + random() * 96;
      addBox(this, {
        size: [2 + random() * 5, 1 + random() * 6, 1.2],
        position: [x, 1.2 + random() * 2, z],
        rotation: [0, random() * Math.PI, (random() - 0.5) * 0.2],
        color: 0x55524b,
        name: "RuinedWall",
      });
    }
    addSmoke(this, { position: [-28, 0, -31], count: 90, color: 0x343638, spread: 4.5, rise: 0.9 });
    addSmoke(this, { position: [34, 0, 17], count: 75, color: 0x3d3c39, spread: 3.5, rise: 1.2 });

    const flashA = new THREE.PointLight(0xff7a3a, 0, 70, 2);
    const flashB = new THREE.PointLight(0xffd286, 0, 80, 2);
    flashA.position.set(-28, 4, -31);
    flashB.position.set(34, 6, 17);
    this.add(flashA, flashB);

    const searchLight = new THREE.SpotLight(0xdde6d8, 28, 125, 0.08, 0.28, 1.5);
    searchLight.position.set(-45, 18, 38);
    searchLight.target.position.set(30, 2, -45);
    this.add(searchLight, searchLight.target);
    this.registerSystem((_deltaTime, elapsedTime) => {
      const cycleA = elapsedTime % 4.7;
      const cycleB = (elapsedTime + 2.1) % 6.3;
      flashA.intensity = cycleA < 0.14 ? 75 * (1 - cycleA / 0.14) : 0;
      flashB.intensity = cycleB < 0.2 ? 55 * (1 - cycleB / 0.2) : 0;
      searchLight.target.position.x = Math.sin(elapsedTime * 0.35) * 54;
      if (cycleA < 0.025 || cycleB < 0.025) this.context.engine.cameraRig.addShake(0.11);
    });
  }
}
