import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addCampfire, addForest, addPeople, addRocks, addSkyLight, addTerrain } from "../shared/SceneKit.js";

export default class FirstFireEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x22251f, amplitude: 1.25, tint: 0x6f5a42 });
    addSkyLight(this, { sky: 0x202c38, ground: 0x120d09, intensity: 0.48 });
    addForest(this, { count: 88, seed: 201, radius: 78, crownColor: 0x101b17, trunkColor: 0x241b14, amplitude: 1.25, windStrength: 0.045 });
    addRocks(this, { count: 45, seed: 202, radius: 73, color: 0x383a35, amplitude: 1.25 });
    addPeople(this, { count: 17, seed: 203, radius: 10, color: 0x7f5140, center: [-3, 0, -7], amplitude: 1.25 });
    addCampfire(this, { position: [-3, 0.05, -7], intensity: 30 });
    addCampfire(this, { position: [15, 0.05, -19], intensity: 14, color: 0xff5b23 });

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(3.8, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xc8d0cf, fog: false }),
    );
    moon.position.set(-42, 48, -92);
    this.add(moon);
  }
}
