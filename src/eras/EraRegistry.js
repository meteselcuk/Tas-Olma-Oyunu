import { config as deepTime } from "./00_DeepTime/config.js";
import { config as firstFire } from "./01_FirstFire/config.js";
import { config as gobeklitepe } from "./02_Gobeklitepe/config.js";
import { config as firstCities } from "./03_FirstCities/config.js";
import { config as pyramids } from "./04_Pyramids/config.js";
import { config as classicalAge } from "./05_ClassicalAge/config.js";
import { config as silkRoad } from "./06_SilkRoad/config.js";
import { config as turningPoint } from "./07_1453TurningPoint/config.js";
import { config as ageOfDiscovery } from "./08_AgeOfDiscovery/config.js";
import { config as industrial } from "./09_Industrial/config.js";
import { config as worldAtWar } from "./10_WorldAtWar/config.js";
import { config as spaceAge } from "./11_SpaceAge/config.js";
import { config as digitalAge } from "./12_DigitalAge/config.js";
import { config as future } from "./13_Future/config.js";
import { config as apocalypse } from "./14_Apocalypse/config.js";

export const eraRegistry = Object.freeze([
  { config: deepTime, load: () => import("./00_DeepTime/DeepTimeEra.js").then((module) => module.default) },
  { config: firstFire, load: () => import("./01_FirstFire/FirstFireEra.js").then((module) => module.default) },
  { config: gobeklitepe, load: () => import("./02_Gobeklitepe/GobeklitepeEra.js").then((module) => module.default) },
  { config: firstCities, load: () => import("./03_FirstCities/FirstCitiesEra.js").then((module) => module.default) },
  { config: pyramids, load: () => import("./04_Pyramids/PyramidsEra.js").then((module) => module.default) },
  { config: classicalAge, load: () => import("./05_ClassicalAge/ClassicalAgeEra.js").then((module) => module.default) },
  { config: silkRoad, load: () => import("./06_SilkRoad/SilkRoadEra.js").then((module) => module.default) },
  { config: turningPoint, load: () => import("./07_1453TurningPoint/TurningPointEra.js").then((module) => module.default) },
  { config: ageOfDiscovery, load: () => import("./08_AgeOfDiscovery/AgeOfDiscoveryEra.js").then((module) => module.default) },
  { config: industrial, load: () => import("./09_Industrial/IndustrialEra.js").then((module) => module.default) },
  { config: worldAtWar, load: () => import("./10_WorldAtWar/WorldAtWarEra.js").then((module) => module.default) },
  { config: spaceAge, load: () => import("./11_SpaceAge/SpaceAgeEra.js").then((module) => module.default) },
  { config: digitalAge, load: () => import("./12_DigitalAge/DigitalAgeEra.js").then((module) => module.default) },
  { config: future, load: () => import("./13_Future/FutureEra.js").then((module) => module.default) },
  { config: apocalypse, load: () => import("./14_Apocalypse/ApocalypseEra.js").then((module) => module.default) },
]);

export const eraCatalog = eraRegistry.map(({ config }) => config);
