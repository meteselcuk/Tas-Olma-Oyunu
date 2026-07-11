import "./styles.css";
import { AssetManager } from "./core/AssetManager.js";
import { EventBus, GAME_EVENTS } from "./core/EventBus.js";
import { GameEngine } from "./core/GameEngine.js";
import { TimeController } from "./core/TimeController.js";
import { EraManager } from "./eras/EraManager.js";
import { eraCatalog, eraRegistry } from "./eras/EraRegistry.js";
import { WitnessStone } from "./gameplay/WitnessStone.js";
import { HUD } from "./ui/HUD.js";

const canvas = document.querySelector("#world");
const appRoot = document.querySelector("#app");
const eventBus = new EventBus();
const engine = new GameEngine({ canvas, eventBus });
const assets = new AssetManager({ renderer: engine.renderer, eventBus });
const time = new TimeController({ eventBus });
const hud = new HUD({ root: appRoot, eventBus, catalog: eraCatalog });
const witnessStone = new WitnessStone({ scene: engine.scene, assets, engine });
const context = { assets, engine, eventBus, scene: engine.scene };
const eraManager = new EraManager({ registry: eraRegistry, context, eventBus });

const gameState = {
  actions: 0,
  ending: false,
  started: false,
  witnesses: 0,
};

function updateStats() {
  hud.setStats({ actions: gameState.actions, witnesses: gameState.witnesses });
}

eventBus.on(GAME_EVENTS.UI_START, () => {
  if (gameState.started) return;
  gameState.started = true;
  hud.enterGame();
  time.setPaused(false);
  hud.showToast("Tarih başladı. Başrol sensin; repliğin ve hareket yetkin yok.");
});

eventBus.on(GAME_EVENTS.UI_ACTION, ({ action }) => {
  gameState.actions += 1;
  const reaction = witnessStone.attempt(action);
  updateStats();
  hud.showToast(reaction);
});

eventBus.on(GAME_EVENTS.UI_TIME_SCALE, ({ scale }) => time.setScale(scale));
eventBus.on(GAME_EVENTS.UI_TOGGLE_PAUSE, () => time.togglePause());
eventBus.on(GAME_EVENTS.UI_NEXT_ERA, () => void eraManager.next());
eventBus.on(GAME_EVENTS.UI_PREVIOUS_ERA, () => void eraManager.previous());
eventBus.on(GAME_EVENTS.UI_ERA_SELECT, ({ index }) => void eraManager.goTo(index, { source: "archive" }));
eventBus.on(GAME_EVENTS.TIME_CHANGED, (snapshot) => hud.setTime(snapshot));
eventBus.on(GAME_EVENTS.ENGINE_STATS, (stats) => hud.setEngineStats(stats));

eventBus.on(GAME_EVENTS.ERA_CHANGED, ({ config, index, source }) => {
  gameState.witnesses += 1;
  hud.setEra(config, index);
  updateStats();
  if (source !== "bootstrap") hud.showToast(`${config.name}: dünya değişti. Taş formun kararlılıkla aynı kaldı.`);
});

eventBus.on(GAME_EVENTS.ERA_FACT, ({ fact }) => {
  gameState.witnesses += 1;
  hud.setFact(fact);
  updateStats();
});

eventBus.on(GAME_EVENTS.ERA_TRANSITION, (transition) => hud.setTransition(transition));
eventBus.on(GAME_EVENTS.ASSET_ERROR, ({ key, error }) => {
  console.warn(`[AssetManager] ${key} için fallback kullanıldı.`, error);
});
eventBus.on("apocalypse:impact", () => witnessStone.hit(0.28));

eventBus.on(GAME_EVENTS.TIMELINE_COMPLETE, () => {
  if (gameState.ending) return;
  gameState.ending = true;
  witnessStone.launch();
  engine.cameraRig.addShake(1.1);
  hud.showToast("İnanılmaz: hareket ettin. Sen yapmadın ama fragmanda o ayrıntıyı keseriz.", 4400);
  window.setTimeout(() => hud.showEnding(), 2600);
});

engine.setUpdateHandler((frameDelta, elapsedTime, realDelta) => {
  const gameDelta = time.tick(frameDelta);
  eraManager.update(gameDelta, time.elapsed, realDelta);
  witnessStone.update(gameDelta, elapsedTime);
  hud.setProgress(eraManager.snapshot.progress);
});

window.addEventListener("keydown", (event) => {
  if (!gameState.started || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
  if (event.code === "Space") {
    event.preventDefault();
    time.togglePause();
  }
  if (event.code === "ArrowLeft") void eraManager.previous();
  if (event.code === "ArrowRight") void eraManager.next();
});

window.addEventListener("beforeunload", () => {
  eraManager.destroy();
  witnessStone.destroy();
  assets.dispose();
  engine.destroy();
  eventBus.clear();
});

window.TasOlma = Object.freeze({
  eras: eraCatalog,
  getState: () => ({ era: eraManager.snapshot, game: { ...gameState }, time: time.snapshot }),
  goToEra: (index) => eraManager.goTo(index, { source: "manual-hook" }),
  pause: () => time.setPaused(true),
  resume: () => time.setPaused(false),
  setTimeScale: (scale) => time.setScale(scale),
});

async function bootstrap() {
  hud.setLoading(true);
  engine.start();
  try {
    await Promise.all([witnessStone.init(), eraManager.start(0)]);
    updateStats();
    hud.setLoading(false);
  } catch (error) {
    console.error("Oyun başlatılamadı.", error);
    hud.setLoading(true, "Tarih motoru başlatılamadı. Konsol kaydını kontrol edin.");
  }
}

void bootstrap();
