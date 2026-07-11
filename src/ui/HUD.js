import { GAME_EVENTS } from "../core/EventBus.js";

const SPEEDS = [0.25, 0.5, 1, 2, 4, 8];

export class HUD {
  constructor({ root, eventBus, catalog }) {
    this.root = root;
    this.eventBus = eventBus;
    this.catalog = catalog;
    this.toastTimer = null;
    this.root.innerHTML = this.#template();
    this.elements = this.#collectElements();
    this.#bindEvents();
    this.setTime({ paused: true, scale: 1 });
  }

  enterGame() {
    this.elements.intro.classList.add("is-hidden");
    this.elements.gameUi.classList.remove("is-hidden");
  }

  setEra(config, index) {
    if (!config) return;
    this.root.style.setProperty("--era-accent", config.accent);
    this.elements.chapter.textContent = config.chapter;
    this.elements.eraName.textContent = config.name;
    this.elements.eraPeriod.textContent = config.period;
    this.elements.summary.textContent = config.summary;
    this.elements.currentIndex.textContent = String(index + 1).padStart(2, "0");
    this.elements.totalEras.textContent = String(this.catalog.length).padStart(2, "0");
    this.root.querySelectorAll("[data-era-index]").forEach((button) => {
      const active = Number(button.dataset.eraIndex) === index;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-current", active ? "step" : "false");
    });
  }

  setFact(fact) {
    this.elements.fact.textContent = fact;
    this.elements.fact.animate?.(
      [
        { opacity: 0.25, transform: "translateY(5px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 320, easing: "ease-out" },
    );
  }

  setProgress(progress) {
    const safeProgress = Math.min(Math.max(progress, 0), 1);
    this.elements.progressBar.style.transform = `scaleX(${safeProgress})`;
    this.elements.progressText.textContent = `%${Math.round(safeProgress * 100)}`;
  }

  setTime({ paused, scale }) {
    this.elements.pauseButton.textContent = paused ? "Devam" : "Duraklat";
    this.elements.pauseButton.setAttribute("aria-pressed", String(paused));
    this.elements.timeState.textContent = paused ? "Zaman askıda" : `${scale}x akış`;
    this.root.querySelectorAll("[data-time-scale]").forEach((button) => {
      button.classList.toggle("is-active", Number(button.dataset.timeScale) === Number(scale));
      button.setAttribute("aria-pressed", String(Number(button.dataset.timeScale) === Number(scale)));
    });
  }

  setStats({ actions, witnesses }) {
    this.elements.actionCount.textContent = actions;
    this.elements.witnessCount.textContent = witnesses;
  }

  setEngineStats({ quality, calls, triangles }) {
    this.elements.quality.textContent = `${quality.toUpperCase()} · ${calls} çağrı · ${Math.round(triangles / 1000)}K üçgen`;
  }

  setTransition({ progress, to }) {
    const percent = Math.round(progress * 100);
    this.elements.transitionStatus.textContent = progress < 1 ? `${to.name} dokusu kuruluyor · %${percent}` : "";
  }

  showToast(message, duration = 3400) {
    this.elements.toast.textContent = message;
    this.elements.toast.classList.add("is-visible");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.elements.toast.classList.remove("is-visible"), duration);
  }

  showEnding() {
    this.elements.ending.classList.remove("is-hidden");
  }

  setLoading(loading, message = "Tarih katmanları hazırlanıyor") {
    this.elements.loading.classList.toggle("is-hidden", !loading);
    this.elements.loadingText.textContent = message;
  }

  toggleTimeline(force) {
    const shouldOpen = force ?? !this.elements.timeline.classList.contains("is-open");
    this.elements.timeline.classList.toggle("is-open", shouldOpen);
    this.elements.timelineToggle.setAttribute("aria-expanded", String(shouldOpen));
    this.elements.timeline.setAttribute("aria-hidden", String(!shouldOpen));
  }

  #collectElements() {
    const byId = (id) => this.root.querySelector(`#${id}`);
    return {
      actionCount: byId("actionCount"),
      chapter: byId("chapter"),
      currentIndex: byId("currentIndex"),
      ending: byId("ending"),
      eraName: byId("eraName"),
      eraPeriod: byId("eraPeriod"),
      fact: byId("fact"),
      gameUi: byId("gameUi"),
      intro: byId("intro"),
      loading: byId("loading"),
      loadingText: byId("loadingText"),
      pauseButton: byId("pauseButton"),
      progressBar: byId("progressBar"),
      progressText: byId("progressText"),
      quality: byId("quality"),
      summary: byId("summary"),
      timeState: byId("timeState"),
      timeline: byId("timeline"),
      timelineToggle: byId("timelineToggle"),
      toast: byId("toast"),
      totalEras: byId("totalEras"),
      transitionStatus: byId("transitionStatus"),
      witnessCount: byId("witnessCount"),
    };
  }

  #bindEvents() {
    this.root.addEventListener("click", (event) => {
      const target = event.target.closest("button");
      if (!target) return;
      if (target.id === "startButton") this.eventBus.emit(GAME_EVENTS.UI_START);
      if (target.id === "pauseButton") this.eventBus.emit(GAME_EVENTS.UI_TOGGLE_PAUSE);
      if (target.id === "previousEra") this.eventBus.emit(GAME_EVENTS.UI_PREVIOUS_ERA);
      if (target.id === "nextEra") this.eventBus.emit(GAME_EVENTS.UI_NEXT_ERA);
      if (target.id === "timelineToggle" || target.id === "timelineClose") this.toggleTimeline();
      if (target.id === "realismButton") this.root.querySelector("#realism").classList.remove("is-hidden");
      if (target.id === "realismExit") this.root.querySelector("#realism").classList.add("is-hidden");
      if (target.id === "restartButton") window.location.reload();
      if (target.dataset.action) this.eventBus.emit(GAME_EVENTS.UI_ACTION, { action: target.dataset.action });
      if (target.dataset.timeScale) this.eventBus.emit(GAME_EVENTS.UI_TIME_SCALE, { scale: Number(target.dataset.timeScale) });
      if (target.dataset.eraIndex) {
        this.eventBus.emit(GAME_EVENTS.UI_ERA_SELECT, { index: Number(target.dataset.eraIndex) });
        this.toggleTimeline(false);
      }
    });
  }

  #template() {
    const timelineItems = this.catalog
      .map(
        (era, index) => `
          <button class="timeline__item" data-era-index="${index}" style="--item-accent: ${era.accent}">
            <span class="timeline__number">${String(index + 1).padStart(2, "0")}</span>
            <span class="timeline__copy">
              <small>${era.chapter}</small>
              <strong>${era.name}</strong>
              <span>${era.period}</span>
            </span>
          </button>`,
      )
      .join("");

    const speedButtons = SPEEDS.map(
      (speed) => `<button data-time-scale="${speed}" aria-pressed="false">${speed}x</button>`,
    ).join("");

    return `
      <section class="intro" id="intro">
        <div class="intro__content">
          <p class="eyebrow">Jeolojik sabır simülatörü</p>
          <h1>Taş Olma Oyunu</h1>
          <p class="intro__lead">İnsanlık ateşi bulacak, kentler kuracak, Ay'a çıkacak ve interneti yorumlar bölümü için kullanacak. Sen bütün bunları tek bir kusursuz hareketle karşılayacaksın: hiçbir şey yapmayarak.</p>
          <div class="intro__actions">
            <button class="button button--primary" id="startButton">Taş Ol</button>
            <button class="button button--secondary" id="realismButton">Tam gerçekçi mod</button>
          </div>
          <p class="intro__edition">Tarihsel olaylar · prosedürel 3D dünya · sıfır karakter gelişimi</p>
        </div>
      </section>

      <section class="game-ui is-hidden" id="gameUi">
        <header class="hud-top">
          <div class="era-overview">
            <p class="eyebrow" id="chapter">I · İnsan Öncesi</p>
            <div class="era-overview__line">
              <h2 id="eraName">Derin Zaman</h2>
              <span id="eraPeriod">MÖ 2.500.000</span>
            </div>
            <p class="transition-status" id="transitionStatus" aria-live="polite"></p>
          </div>
          <div class="status-cluster">
            <div><span>Şahitlik</span><strong id="witnessCount">0</strong></div>
            <div><span>Boşa hamle</span><strong id="actionCount">0</strong></div>
            <button id="timelineToggle" aria-expanded="false" aria-controls="timeline">Dönem arşivi</button>
          </div>
        </header>

        <aside class="chronicle" aria-live="polite">
          <div class="chronicle__index"><span id="currentIndex">01</span><i></i><span id="totalEras">15</span></div>
          <p class="chronicle__summary" id="summary"></p>
          <p class="chronicle__fact" id="fact"></p>
          <small id="quality">Grafik profili hazırlanıyor</small>
        </aside>

        <section class="time-panel" aria-label="Zaman akışı">
          <div class="time-panel__heading">
            <span>Zaman akışı</span>
            <strong id="timeState">Zaman askıda</strong>
          </div>
          <div class="segmented-control">${speedButtons}</div>
          <div class="time-panel__navigation">
            <button id="previousEra" title="Önceki çağ">Önceki</button>
            <button id="pauseButton" aria-pressed="true">Devam</button>
            <button id="nextEra" title="Sonraki çağ">Sonraki</button>
          </div>
        </section>

        <nav class="action-bar" aria-label="Taş eylemleri">
          <button data-action="move">Hareket et</button>
          <button data-action="jump">Zıpla</button>
          <button data-action="speak">Konuş</button>
          <button data-action="protest">Protesto et</button>
          <button data-action="premium">Premium taş</button>
        </nav>

        <div class="era-progress" aria-hidden="true">
          <span id="progressBar"></span>
          <small id="progressText">%0</small>
        </div>
      </section>

      <aside class="timeline" id="timeline" aria-hidden="true">
        <header>
          <div><p class="eyebrow">Küratörlü zaman çizgisi</p><h2>Dönem Arşivi</h2></div>
          <button id="timelineClose" aria-label="Dönem arşivini kapat">Kapat</button>
        </header>
        <div class="timeline__list">${timelineItems}</div>
        <footer>Tarih notları öğretici bağlam sunar; sahneler sanatsal temsildir.</footer>
      </aside>

      <div class="toast" id="toast" role="status" aria-live="polite"></div>
      <div class="loading" id="loading"><span></span><p id="loadingText">Tarih katmanları hazırlanıyor</p></div>

      <section class="realism is-hidden" id="realism">
        <p>Taşların gözü yoktur. Tam gerçekçilik özelliği başarıyla etkinleştirildi.</p>
        <button id="realismExit" aria-label="Tam gerçekçi moddan çık">Görüntüyü geri getir</button>
      </section>

      <section class="ending is-hidden" id="ending">
        <div>
          <p class="eyebrow">Nihai başarı</p>
          <h2>İlk Kez Hareket Ettin</h2>
          <p>Milyonlarca yıl bekledin. Ateş, yazı, imparatorluk, sanayi, uzay ve internet gördün. Sonunda hareket ettin; özgür iradeyle değil, meteor fiziğiyle.</p>
          <button class="button button--primary" id="restartButton">Yeniden taş ol</button>
        </div>
      </section>
    `;
  }
}
