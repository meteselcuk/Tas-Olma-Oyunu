import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addInstancedBoxes, addRoad, addSkyLight, addTerrain, seededRandom } from "../shared/SceneKit.js";

export default class DigitalAgeEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x292e32, amplitude: 0.32, tint: 0x3e5960 });
    addSkyLight(this, { sky: 0x314a57, ground: 0x111518, intensity: 0.8 });
    addRoad(this, { width: 12, length: 180, position: [0, 0, 0], color: 0x15191b });
    addRoad(this, { width: 10, length: 180, position: [0, 0, 0], rotation: Math.PI / 2, color: 0x15191b });

    const random = seededRandom(1301);
    const towers = [];
    for (let index = 0; index < 54; index += 1) {
      let x = -66 + random() * 132;
      let z = -66 + random() * 132;
      if (Math.abs(x) < 10) x += Math.sign(x || 1) * 12;
      if (Math.abs(z) < 10) z += Math.sign(z || 1) * 12;
      const height = 8 + Math.pow(random(), 1.8) * 42;
      towers.push({ position: [x, height / 2 - 0.2, z], rotation: [0, random() * 0.18, 0], scale: [4 + random() * 5, height, 4 + random() * 5] });
    }
    addInstancedBoxes(this, { transforms: towers, color: 0x34424a, roughness: 0.42, name: "DigitalCityTowers" });

    const billboardMaterial = this.createMaterial({ color: 0x174a4b, emissive: 0x27d3c2, emissiveIntensity: 2.8, roughness: 0.28 });
    for (let index = 0; index < 12; index += 1) {
      const billboard = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.8, 0.25), billboardMaterial);
      const angle = (index / 12) * Math.PI * 2;
      billboard.position.set(Math.cos(angle) * 25, 5 + (index % 3) * 4, Math.sin(angle) * 25);
      billboard.rotation.y = -angle + Math.PI / 2;
      this.add(billboard);
    }

    const cars = new THREE.Group();
    const carMaterials = [0xffc857, 0xd84c4c, 0x6eb6cf].map((color) => this.createMaterial({ color, roughness: 0.36, metalness: 0.5 }));
    for (let index = 0; index < 18; index += 1) {
      const car = new THREE.Mesh(new THREE.BoxGeometry(2, 0.72, 1), carMaterials[index % carMaterials.length]);
      car.userData.angle = (index / 18) * Math.PI * 2;
      car.userData.radius = 18 + (index % 4) * 7;
      car.position.y = 0.65;
      car.castShadow = true;
      cars.add(car);
    }
    this.add(cars);
    this.registerSystem((deltaTime) => {
      cars.children.forEach((car, index) => {
        car.userData.angle += deltaTime * (0.34 + (index % 4) * 0.08);
        const angle = car.userData.angle;
        const radius = car.userData.radius;
        car.position.x = Math.cos(angle) * radius;
        car.position.z = Math.sin(angle) * radius;
        car.rotation.y = -angle;
      });
    });
  }
}
