import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addCampfire, addCylinder, addInstancedBoxes, addPeople, addSkyLight, addSmoke, addSun, addTerrain } from "../shared/SceneKit.js";

export default class TurningPointEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x51483d, amplitude: 0.72, tint: 0x7c6252 });
    addSkyLight(this, { sky: 0x5d6470, ground: 0x241b17, intensity: 0.68 });
    addSun(this, { color: 0xff9b6a, intensity: 3.1, position: [-40, 30, 16] });

    const wallTransforms = [];
    for (let index = 0; index < 22; index += 1) {
      wallTransforms.push({ position: [-48 + index * 4.5, 3.6, -30], scale: [4.2, 7.2, 2.1] });
    }
    addInstancedBoxes(this, { transforms: wallTransforms, color: 0x70685c, roughness: 0.96, name: "TheodosianWall" });
    [-48, -3, 46].forEach((x) => addCylinder(this, { radiusTop: 4.6, radiusBottom: 5.2, height: 10.5, segments: 16, position: [x, 5.1, -29], color: 0x756d61, name: "FortificationTower" }));

    const cannonMaterial = this.createMaterial({ color: 0x2c2b29, roughness: 0.42, metalness: 0.72 });
    [-20, 0, 22].forEach((x, index) => {
      addCylinder(this, {
        radiusTop: 0.65,
        radiusBottom: 1.05,
        height: 8,
        segments: 18,
        position: [x, 1.4, 15 + index * 3],
        rotation: [Math.PI / 2, 0, 0],
        material: cannonMaterial,
        name: "SiegeCannon",
      });
    });
    addPeople(this, { count: 62, seed: 801, radius: 48, color: 0x6f463b, center: [0, 0, 6], amplitude: 0.72 });
    addCampfire(this, { position: [-30, 0.05, 20], intensity: 11 });
    addSmoke(this, { position: [4, 0, -24], count: 72, color: 0x4f4844, spread: 2.4, rise: 1.1 });

    const flash = new THREE.PointLight(0xff7240, 0, 48, 2);
    flash.position.set(0, 3, -21);
    this.add(flash);
    this.registerSystem((_deltaTime, elapsedTime) => {
      const cycle = elapsedTime % 5.2;
      flash.intensity = cycle < 0.12 ? 55 * (1 - cycle / 0.12) : 0;
      if (cycle < 0.035) this.context.engine.cameraRig.addShake(0.16);
    });
  }
}
