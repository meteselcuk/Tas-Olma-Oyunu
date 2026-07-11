import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addBox, addPeople, addSkyLight, addSun, addTerrain, addWater, terrainHeight } from "../shared/SceneKit.js";

export default class AgeOfDiscoveryEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x58634f, amplitude: 0.7, tint: 0x789593 });
    addSkyLight(this, { sky: 0x91abb6, ground: 0x30342b, intensity: 1.32 });
    addSun(this, { color: 0xffd29b, intensity: 4.2, position: [-43, 42, 28] });
    addWater(this, { size: [72, 190], position: [43, -0.18, 0], color: 0x345e69 });

    const timber = this.createMaterial({ color: 0x4b2f22, roughness: 0.9 });
    for (let index = 0; index < 7; index += 1) {
      addBox(this, { size: [22, 0.45, 2.2], position: [20 + index * 1.8, 0.25, -35 + index * 11], material: timber, name: "HarborPier" });
    }

    const ship = new THREE.Group();
    ship.name = "OceanShip";
    const hull = new THREE.Mesh(new THREE.ConeGeometry(3.8, 16, 5), timber);
    hull.rotation.z = Math.PI / 2;
    hull.rotation.y = Math.PI / 2;
    hull.scale.z = 0.72;
    hull.castShadow = true;
    ship.add(hull);
    const sailMaterial = this.createMaterial({ color: 0xd7c9a9, roughness: 0.8, side: THREE.DoubleSide });
    [-3.5, 2.5].forEach((x, mastIndex) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, mastIndex ? 10 : 12, 9), timber);
      mast.position.set(x, mastIndex ? 4.5 : 5.4, 0);
      mast.castShadow = true;
      ship.add(mast);
      const sail = new THREE.Mesh(new THREE.PlaneGeometry(mastIndex ? 5 : 6.5, mastIndex ? 4.5 : 5.5), sailMaterial);
      sail.position.set(x + (mastIndex ? 1.8 : 2.2), mastIndex ? 6 : 7.1, 0);
      sail.rotation.y = Math.PI / 2;
      ship.add(sail);
    });
    ship.position.set(50, 1.25, -10);
    ship.rotation.y = -0.34;
    this.add(ship);
    this.registerSystem((_deltaTime, elapsedTime) => {
      ship.position.y = 1.25 + Math.sin(elapsedTime * 0.8) * 0.16;
      ship.rotation.z = Math.sin(elapsedTime * 0.55) * 0.025;
    });

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      this.createMaterial({ color: 0x9b9077, roughness: 0.86 }),
    );
    dome.position.set(-22, terrainHeight(-22, -22, 0.7), -22);
    dome.castShadow = true;
    this.add(dome);
    addBox(this, { size: [9, 5, 9], position: [-22, 2.4, -22], color: 0x8f8269, name: "Observatory" });
    addPeople(this, { count: 48, seed: 901, radius: 46, color: 0x765143, center: [0, 0, -4], amplitude: 0.7 });
  }
}
