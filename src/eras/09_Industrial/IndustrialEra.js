import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addBox, addRoad, addSkyLight, addSmoke, addSun, addTerrain, seededRandom, terrainHeight } from "../shared/SceneKit.js";

export default class IndustrialEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x3f4038, amplitude: 0.55, tint: 0x64604f });
    addSkyLight(this, { sky: 0x697371, ground: 0x25221d, intensity: 0.72 });
    addSun(this, { color: 0xe5b77d, intensity: 2.7, position: [-34, 35, 20] });
    addRoad(this, { width: 9, length: 180, rotation: Math.PI / 2, position: [0, 0, 8], color: 0x292a27 });

    const random = seededRandom(1001);
    const brick = this.createMaterial({ color: 0x6d3f32, roughness: 0.91 });
    const metal = this.createMaterial({ color: 0x42484a, roughness: 0.46, metalness: 0.67 });
    for (let index = 0; index < 10; index += 1) {
      const x = -48 + index * 10.5;
      const z = -24 + Math.sin(index * 1.7) * 9;
      const height = 5 + random() * 5;
      addBox(this, { size: [8.5, height, 9], position: [x, height / 2, z], material: brick, name: "FactoryHall" });
      const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 14 + random() * 6, 14), brick);
      chimney.position.set(x + 2.5, 8.5 + random() * 2.5, z - 2.5);
      chimney.castShadow = true;
      this.add(chimney);
      addSmoke(this, { position: [chimney.position.x, chimney.position.y + 8, chimney.position.z], count: 34, spread: 1.3, rise: 1.1 });
    }

    const train = new THREE.Group();
    train.name = "SteamTrain";
    for (let index = 0; index < 6; index += 1) {
      const carriage = new THREE.Mesh(new THREE.BoxGeometry(index ? 5.8 : 6.7, index ? 3 : 3.8, 3.1), index ? metal : brick);
      carriage.position.set(index * -6.4, index ? 1.8 : 2.1, 0);
      carriage.castShadow = true;
      train.add(carriage);
    }
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 5.4, 16), metal);
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(1.8, 3.5, 0);
    train.add(boiler);
    train.position.set(-64, terrainHeight(-64, 8, 0.55) + 0.2, 8);
    this.add(train);
    this.registerSystem((deltaTime) => {
      train.position.x += deltaTime * 7;
      if (train.position.x > 72) train.position.x = -74;
    });
  }
}
