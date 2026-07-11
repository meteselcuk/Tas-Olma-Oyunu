import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "digital-age",
  chapter: "VIII · Küresel ve Dijital Dünya",
  name: "Ağ Toplumu",
  period: "MS 1991–2026",
  duration: 17,
  accent: "#55d5c7",
  summary: "Web, akıllı telefonlar, uydular ve yapay zekâ gezegeni sürekli konuşan bir sisteme çeviriyor. Senin çevrim içi durumun: sonsuza dek meşgul.",
  facts: [
    "World Wide Web'in halka açılması bilgi üretme ve paylaşma maliyetini dramatik biçimde düşürdü.",
    "Dijital altyapı fiziksel veri merkezleri, denizaltı kabloları ve büyük enerji tüketimi üzerinde çalışır.",
    "Milyarlarca cihaz bağlandı. Seni Bluetooth listesinde yine bulamadılar.",
  ],
  camera: { radius: 35, polar: 0.96, azimuth: 0.7, lookAt: [0, 7, -12], autoOrbitSpeed: 0.03 },
  environment: {
    background: 0x101820,
    exposure: 0.88,
    fog: { color: 0x26323a, near: 24, far: 130 },
    postFX: { ao: true, aoIntensity: 0.8, bloom: true, bloomStrength: 0.88, bloomThreshold: 0.54, dof: true, focus: 34, aperture: 0.000065, maxBlur: 0.005 },
  },
});
