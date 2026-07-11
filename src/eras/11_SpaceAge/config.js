import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "space-age",
  chapter: "VIII · Küresel ve Dijital Dünya",
  name: "Uzay Çağı",
  period: "MS 1957–1972",
  duration: 16,
  accent: "#cbdcff",
  summary: "Roketler atmosferi aşıyor, televizyon aynı görüntüyü milyonlara taşıyor. İnsan Ay'a ayak basıyor; kamera dönüp sana bakınca bütçe bitiyor.",
  facts: [
    "Sputnik 1'in 1957'de fırlatılması uzay çağının simgesel başlangıcı kabul edilir.",
    "Apollo 11'in Ay'a inişi 1969'da dünya çapında canlı yayınlarla izlendi.",
    "İnsanlık Ay'a ulaştı. Senin en uzak seyahatin yağmur suyuyla üç santimetre.",
  ],
  camera: { radius: 30, polar: 0.9, azimuth: -0.3, lookAt: [0, 5.2, -10], autoOrbitSpeed: 0.023 },
  environment: {
    background: 0x080b14,
    exposure: 0.86,
    fog: { color: 0x171c28, near: 32, far: 150 },
    postFX: { ao: true, aoIntensity: 0.74, bloom: true, bloomStrength: 0.74, bloomThreshold: 0.58, dof: true, focus: 29, aperture: 0.00007, maxBlur: 0.005 },
  },
});
