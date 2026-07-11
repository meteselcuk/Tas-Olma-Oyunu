import { BaseEra } from "../BaseEra.js";
import { addBox, addCampfire, addInstancedBoxes, addPeople, addSkyLight, addSun, addTerrain, addWater, seededRandom, terrainHeight } from "../shared/SceneKit.js";

export default class FirstCitiesEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x83694a, amplitude: 0.5, tint: 0xc49868 });
    addSkyLight(this, { sky: 0xb6c1b5, ground: 0x4b321d, intensity: 1.45 });
    addSun(this, { color: 0xffd08d, intensity: 4.6, position: [-46, 52, 16] });
    addWater(this, { size: [12, 180], position: [26, -0.16, 0], color: 0x416b6d });

    const brick = this.createMaterial({ color: 0x9a6943, roughness: 0.98 });
    [
      [16, 2.8, 14, -10, 1.4, -18],
      [12, 3, 10, -10, 4.2, -18],
      [8, 3.3, 7, -10, 7.35, -18],
      [4.5, 3.5, 4, -10, 10.75, -18],
    ].forEach(([x, y, z, px, py, pz], index) => {
      addBox(this, { size: [x, y, z], position: [px, py, pz], material: brick, name: `ZigguratLevel${index + 1}` });
    });

    const random = seededRandom(401);
    const houses = [];
    for (let index = 0; index < 58; index += 1) {
      const x = -46 + random() * 84;
      const z = -58 + random() * 108;
      if (Math.hypot(x + 10, z + 18) < 18 || Math.abs(x - 26) < 9 || Math.hypot(x, z) < 8) continue;
      const height = 2.4 + random() * 3.4;
      houses.push({
        position: [x, terrainHeight(x, z, 0.5) + height / 2, z],
        rotation: [0, (random() - 0.5) * 0.18, 0],
        scale: [3 + random() * 3.6, height, 3 + random() * 3.2],
      });
    }
    addInstancedBoxes(this, { transforms: houses, color: 0x9c704d, roughness: 0.98, name: "MudBrickHouses" });
    addPeople(this, { count: 52, seed: 402, radius: 48, color: 0x8d6046, center: [-4, 0, -10], amplitude: 0.5 });
    addCampfire(this, { position: [-22, 0.03, 3], intensity: 13 });
  }
}
