import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addBox, addPeople, addSkyLight, addSun, addTerrain } from "../shared/SceneKit.js";

export default class ClassicalAgeEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x6f725d, amplitude: 0.65, tint: 0xb7b9a4 });
    addSkyLight(this, { sky: 0xabc0c8, ground: 0x464232, intensity: 1.5 });
    addSun(this, { color: 0xffdfad, intensity: 4.7, position: [-38, 48, 30] });

    const marble = this.createMaterial({ color: 0xc9c7ba, roughness: 0.72 });
    const columns = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.58, 0.72, 7.5, 16), marble, 18);
    const matrix = new THREE.Matrix4();
    for (let index = 0; index < 18; index += 1) {
      const row = index < 9 ? 0 : 1;
      const x = -18 + (index % 9) * 4.5;
      const z = row ? -22 : -7;
      matrix.makeTranslation(x, 3.45, z);
      columns.setMatrixAt(index, matrix);
    }
    columns.castShadow = true;
    columns.receiveShadow = true;
    columns.name = "ClassicalColumns";
    this.add(columns);
    addBox(this, { size: [40, 1.25, 18], position: [0, 7.35, -14.5], material: marble, name: "TempleEntablature" });
    addBox(this, { size: [42, 1, 20], position: [0, -0.05, -14.5], material: marble, name: "TemplePlatform" });

    const seatMaterial = this.createMaterial({ color: 0x9c9a89, roughness: 0.9 });
    for (let ring = 0; ring < 5; ring += 1) {
      const seats = new THREE.Mesh(new THREE.TorusGeometry(18 + ring * 2.4, 0.55, 6, 56, Math.PI), seatMaterial);
      seats.position.set(0, ring * 0.85, 26);
      seats.rotation.x = Math.PI / 2;
      seats.rotation.z = Math.PI;
      seats.castShadow = true;
      this.add(seats);
    }
    addPeople(this, { count: 58, seed: 601, radius: 43, color: 0x8c5e47, center: [0, 0, 6], amplitude: 0.65 });
  }
}
