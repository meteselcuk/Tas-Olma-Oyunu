import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addPeople, addRocks, addSkyLight, addSun, addTerrain } from "../shared/SceneKit.js";

export default class PyramidsEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0xb79658, amplitude: 0.7, tint: 0xe6c477 });
    addSkyLight(this, { sky: 0xb8d1dd, ground: 0x725328, intensity: 1.62 });
    addSun(this, { color: 0xffe0a0, intensity: 5.2, position: [-52, 58, 8], shadowSize: 60 });
    addRocks(this, { count: 34, seed: 501, radius: 84, color: 0xa88d5e, amplitude: 0.7 });

    const limestone = this.createMaterial({ color: 0xc9b47c, roughness: 0.9 });
    const pyramids = [
      { position: [-12, 10, -29], radius: 15, height: 20 },
      { position: [17, 7.5, -38], radius: 11, height: 15 },
      { position: [35, 5, -32], radius: 7.5, height: 10 },
    ];
    pyramids.forEach(({ position, radius, height }, index) => {
      const pyramid = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 4), limestone);
      pyramid.position.fromArray(position);
      pyramid.rotation.y = Math.PI / 4;
      pyramid.castShadow = true;
      pyramid.receiveShadow = true;
      pyramid.name = `Pyramid${index + 1}`;
      this.add(pyramid);
    });

    const causeway = new THREE.Mesh(new THREE.BoxGeometry(5, 0.35, 60), limestone);
    causeway.position.set(-1, 0, 2);
    causeway.rotation.y = -0.23;
    causeway.receiveShadow = true;
    this.add(causeway);
    addPeople(this, { count: 64, seed: 502, radius: 48, color: 0x9a6542, center: [-4, 0, -8], amplitude: 0.7 });
  }
}
