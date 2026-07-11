import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "silk-road",
  chapter: "IV · İmparatorluklar ve Fikirler",
  name: "İpek Yolları",
  period: "MÖ 130–MS 1400",
  duration: 15,
  accent: "#ce8d64",
  summary: "Kervanlar yalnız ipek değil; fikir, teknoloji, inanç, hastalık ve dedikodu da taşıyor. Dünya birbirine yaklaşırken sen konum paylaşmayı reddediyorsun.",
  facts: [
    "İpek Yolları tek bir yol değil, Avrasya'yı bağlayan kara ve deniz ağlarının genel adıdır.",
    "Kâğıt yapımı, barut ve sayısal bilgi bu ağlar boyunca farklı toplumlara ulaştı.",
    "Kervan üç ay yürüdü. Sen üç çağdır aynı koordinattasın ve ping'in mükemmel.",
  ],
  camera: { radius: 28, polar: 1.06, azimuth: 0.3, lookAt: [0, 1.8, -6], autoOrbitSpeed: 0.02 },
  environment: {
    background: 0x6c5360,
    exposure: 0.94,
    fog: { color: 0x887064, near: 28, far: 135 },
    postFX: { ao: true, aoIntensity: 0.82, bloom: true, bloomStrength: 0.28, bloomThreshold: 0.78, dof: true, focus: 26, aperture: 0.00006, maxBlur: 0.0045 },
  },
});
