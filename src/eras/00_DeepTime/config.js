import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "deep-time",
  chapter: "I · İnsan Öncesi",
  name: "Derin Zaman",
  period: "MÖ 2.500.000",
  duration: 13,
  accent: "#9bc2a4",
  summary: "İnsanlık sahneye çıkmadan önce dünya zaten milyonlarca yıllık bir prodüksiyondu. Sen de dekorun en inandırıcı parçasısın.",
  facts: [
    "İlk taş alet gelenekleri yaklaşık 2,6 milyon yıl öncesine uzanır.",
    "İklim döngüleri, kıtaların görünümünü ve canlıların göç yollarını sürekli değiştirdi.",
    "Taşın kariyeri başladı: görev tanımı belirsiz, sözleşme jeolojik.",
  ],
  camera: { radius: 23, polar: 1.03, azimuth: 0.45, lookAt: [0, 1.2, 0], autoOrbitSpeed: 0.022 },
  environment: {
    background: 0x162421,
    exposure: 0.92,
    fog: { color: 0x263a34, near: 24, far: 112 },
    postFX: { ao: true, aoIntensity: 0.88, bloom: true, bloomStrength: 0.12, bloomThreshold: 0.9, dof: true, focus: 22, aperture: 0.00006, maxBlur: 0.004 },
  },
});
