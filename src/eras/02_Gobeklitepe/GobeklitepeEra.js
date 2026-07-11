import { BaseEra } from "../BaseEra.js";
import { addCampfire, addInstancedBoxes, addPeople, addRocks, addSkyLight, addSun, addTerrain } from "../shared/SceneKit.js";

export default class GobeklitepeEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x79664d, amplitude: 0.75, tint: 0xd2b587 });
    addSkyLight(this, { sky: 0xa7c0c1, ground: 0x433424, intensity: 1.38 });
    addSun(this, { color: 0xffd69b, intensity: 4.4, position: [-34, 46, 26] });
    addRocks(this, { count: 38, seed: 301, radius: 78, color: 0x806f59, amplitude: 0.75 });

    const stems = [];
    const caps = [];
    [10, 18].forEach((radius, ringIndex) => {
      const count = ringIndex === 0 ? 12 : 18;
      for (let index = 0; index < count; index += 1) {
        const angle = (index / count) * Math.PI * 2 + ringIndex * 0.13;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius - 6;
        const height = ringIndex === 0 ? 5.8 : 4.4;
        stems.push({ position: [x, height / 2 - 0.2, z], rotation: [0, -angle, 0], scale: [1.1, height, 0.72] });
        caps.push({ position: [x, height - 0.1, z], rotation: [0, -angle, 0], scale: [3, 0.78, 0.92] });
      }
    });
    addInstancedBoxes(this, { transforms: stems, color: 0xb59b72, roughness: 0.96, name: "T-PillarStems" });
    addInstancedBoxes(this, { transforms: caps, color: 0xbda57d, roughness: 0.96, name: "T-PillarCaps" });
    addPeople(this, { count: 38, seed: 302, radius: 29, color: 0x94694d, center: [0, 0, -6], amplitude: 0.75 });
    addCampfire(this, { position: [0, 0.02, -6], intensity: 19 });
    addCampfire(this, { position: [23, 0.02, -11], intensity: 10 });
  }
}
