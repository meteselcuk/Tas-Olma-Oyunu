import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "industrial",
  chapter: "VI · Makine Çağı",
  name: "Sanayi Devrimi",
  period: "MS 1760–1914",
  duration: 17,
  accent: "#e0a34b",
  summary: "Buhar, kömür ve seri üretim zamanı hızlandırıyor. Şehir büyüyor, gökyüzü kararıyor, çalışma günü uzuyor; sen sendikaya üyelik için fazla mineral kaldın.",
  facts: [
    "Buhar gücü üretimin su kaynaklarından bağımsızlaşmasına ve fabrikaların kentlerde yoğunlaşmasına yardım etti.",
    "Demiryolları, insan ve mal taşımacılığının hızını ve ölçeğini kökten değiştirdi.",
    "Makineler çalışıyor, bacalar tütüyor. Sen hâlâ enerji tasarrufu modundasın.",
  ],
  camera: { radius: 34, polar: 1.03, azimuth: -0.52, lookAt: [0, 5, -13], autoOrbitSpeed: 0.019 },
  environment: {
    background: 0x353c3b,
    exposure: 0.82,
    fog: { color: 0x4b514c, near: 18, far: 105 },
    postFX: { ao: true, aoIntensity: 1.02, bloom: true, bloomStrength: 0.38, bloomThreshold: 0.72, dof: true, focus: 30, aperture: 0.00008, maxBlur: 0.006 },
  },
});
