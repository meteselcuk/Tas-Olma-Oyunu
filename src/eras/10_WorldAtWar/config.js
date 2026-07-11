import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "world-at-war",
  chapter: "VII · Kırılma ve Yeniden Kuruluş",
  name: "Dünya Savaşları",
  period: "MS 1914–1945",
  duration: 15,
  accent: "#c86c5b",
  summary: "Endüstri kitlesel yıkımın hizmetine giriyor. Bu bölüm zafer gösterisi değil; toprağın, kentlerin ve insanların ödediği bedelin sessiz tanıklığı.",
  facts: [
    "İki dünya savaşı, sivil nüfusu ve kentleri daha önce görülmemiş ölçekte doğrudan etkiledi.",
    "Radar, jet motoru ve hesaplama gibi teknolojiler savaş baskısı altında hızla geliştirildi.",
    "Herkes siper arıyor. Sen doğuştan siper seviyesindesin ama bununla övünmüyorsun.",
  ],
  camera: { radius: 27, polar: 1.13, azimuth: 0.12, lookAt: [0, 1.5, -7], autoOrbitSpeed: 0.012 },
  environment: {
    background: 0x252a2b,
    exposure: 0.72,
    fog: { color: 0x3c4140, near: 14, far: 82 },
    postFX: { ao: true, aoIntensity: 1.04, bloom: true, bloomStrength: 0.58, bloomThreshold: 0.62, dof: true, focus: 24, aperture: 0.0001, maxBlur: 0.008 },
  },
});
