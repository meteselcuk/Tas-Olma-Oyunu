import * as THREE from "three";
import { BaseEra } from "../BaseEra.js";
import { CustomParticle } from "../../vfx/CustomParticle.js";
import { addRocks, addSkyLight, addSmoke, addTerrain, seededRandom } from "../shared/SceneKit.js";

export default class ApocalypseEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x271c19, amplitude: 1.15, tint: 0x5c231b });
    addSkyLight(this, { sky: 0x401610, ground: 0x090403, intensity: 0.42 });
    addRocks(this, { count: 72, seed: 1501, radius: 82, color: 0x302622, amplitude: 1.15 });
    addSmoke(this, { position: [-28, 0, -22], count: 110, color: 0x2f2928, spread: 6, rise: 1.1 });
    addSmoke(this, { position: [34, 0, 17], count: 100, color: 0x3a2c29, spread: 5, rise: 1.35 });

    const ash = new CustomParticle({
      blending: THREE.NormalBlending,
      color: 0xb9aaa0,
      count: this.context.engine.quality === "performance" ? 150 : 320,
      gravity: [0.15, -0.22, 0.04],
      size: 5,
      spawnParticle: (particle) => {
        particle.position.set((Math.random() - 0.5) * 150, 8 + Math.random() * 55, (Math.random() - 0.5) * 150);
        particle.velocity.set((Math.random() - 0.5) * 0.7, -0.25 - Math.random() * 0.55, (Math.random() - 0.5) * 0.35);
        particle.life = 8 + Math.random() * 10;
        particle.size = 3 + Math.random() * 6;
      },
    });
    this.add(ash);
    this.registerSystem(ash);

    const random = seededRandom(1502);
    const meteorMaterial = this.createMaterial({ color: 0x1e1714, emissive: 0xff2d12, emissiveIntensity: 2.4, roughness: 0.8 });
    const meteors = [];
    for (let index = 0; index < 11; index += 1) {
      const meteor = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + random() * 1.8, 1), meteorMaterial);
      meteor.position.set(-75 + random() * 150, 35 + random() * 80, -72 + random() * 110);
      meteor.userData.velocity = new THREE.Vector3(-4 + random() * 8, -16 - random() * 18, 5 + random() * 9);
      meteor.castShadow = true;
      meteors.push(meteor);
      this.add(meteor);
    }

    const impactLight = new THREE.PointLight(0xff4b22, 0, 95, 2);
    this.add(impactLight);
    let impactEnergy = 0;
    this.registerSystem((deltaTime) => {
      meteors.forEach((meteor) => {
        meteor.position.addScaledVector(meteor.userData.velocity, deltaTime);
        meteor.rotation.x += deltaTime * 2.4;
        meteor.rotation.y += deltaTime * 1.8;
        if (meteor.position.y < 0.5) {
          impactLight.position.copy(meteor.position);
          impactEnergy = 1;
          this.context.engine.cameraRig.addShake(0.72);
          this.context.eventBus.emit("apocalypse:impact", { position: meteor.position.clone() });
          meteor.position.set(-75 + Math.random() * 150, 70 + Math.random() * 75, -95 + Math.random() * 75);
        }
      });
      impactEnergy = Math.max(0, impactEnergy - deltaTime * 2.6);
      impactLight.intensity = impactEnergy * 90;
    });
  }
}
