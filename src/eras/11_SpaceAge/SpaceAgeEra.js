import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { addBox, addSkyLight, addSmoke, addSun, addTerrain } from "../shared/SceneKit.js";

export default class SpaceAgeEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x3e4144, amplitude: 0.38, tint: 0x626974 });
    addSkyLight(this, { sky: 0x1c2840, ground: 0x17191d, intensity: 0.66 });
    addSun(this, { color: 0xdce7ff, intensity: 3.4, position: [-44, 52, 24] });

    const starGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(650 * 3);
    for (let index = 0; index < 650; index += 1) {
      const radius = 180 + Math.random() * 300;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.48;
      starPositions[index * 3] = Math.cos(theta) * Math.sin(phi) * radius;
      starPositions[index * 3 + 1] = 30 + Math.cos(phi) * radius;
      starPositions[index * 3 + 2] = Math.sin(theta) * Math.sin(phi) * radius;
    }
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    this.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xe6edff, size: 1.1, sizeAttenuation: true, fog: false })));

    const rocket = new THREE.Group();
    const bodyMaterial = this.createMaterial({ color: 0xd8d8d2, roughness: 0.44, metalness: 0.25 });
    const darkMaterial = this.createMaterial({ color: 0x202327, roughness: 0.38, metalness: 0.65 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.6, 13, 24), bodyMaterial);
    body.castShadow = true;
    rocket.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.35, 4, 24), bodyMaterial);
    nose.position.y = 8.5;
    nose.castShadow = true;
    rocket.add(nose);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 1.4, 24), darkMaterial);
    band.position.y = -3.2;
    rocket.add(band);
    rocket.position.set(-17, 7, -20);
    this.add(rocket);
    addSmoke(this, { position: [-17, 0, -20], count: 110, color: 0xc8c7bd, spread: 3.5, rise: 0.8 });

    for (let level = 0; level < 6; level += 1) {
      addBox(this, { size: [7, 0.45, 3.5], position: [-10, 2 + level * 3.1, -20], color: 0x4a5359, metalness: 0.55, roughness: 0.45, name: "LaunchGantry" });
    }
    addBox(this, { size: [9, 6, 0.5], position: [20, 4.5, -16], color: 0x202733, emissive: 0x91a9d8, emissiveIntensity: 0.38, name: "BroadcastScreen" });

    const moon = new THREE.Mesh(new THREE.SphereGeometry(8, 32, 20), this.createMaterial({ color: 0xaaa9a2, roughness: 1 }));
    moon.position.set(75, 72, -150);
    this.add(moon);
    this.registerSystem((deltaTime) => {
      if (this.elapsed > 8) rocket.position.y += deltaTime * Math.min((this.elapsed - 8) * 0.7, 14);
    });
  }
}
