import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "turning-point-1453",
  chapter: "V · Erken Modern Dönüşüm",
  name: "1453: Bir Eşik",
  period: "MS 1453",
  duration: 16,
  accent: "#c95742",
  summary: "Surlar, top teknolojisi ve imparatorluk stratejisi aynı sahnede. Bir başkent el değiştirirken ticaret ve bilgi ağları yeni yönler arıyor.",
  facts: [
    "Konstantinopolis'in fethi, Osmanlı İmparatorluğu'nun bölgesel gücünü belirgin biçimde artırdı.",
    "Büyük topların kuşatmadaki rolü, tahkimat mimarisinin sonraki gelişimini etkiledi.",
    "Şehir el değiştirdi; sen tapu kaydında hâlâ 'arazi unsuru' görünüyorsun.",
  ],
  camera: { radius: 33, polar: 1.01, azimuth: -0.18, lookAt: [0, 3.2, -12], autoOrbitSpeed: 0.016 },
  environment: {
    background: 0x352d32,
    exposure: 0.88,
    fog: { color: 0x5c4a43, near: 22, far: 118 },
    postFX: { ao: true, aoIntensity: 0.96, bloom: true, bloomStrength: 0.52, bloomThreshold: 0.68, dof: true, focus: 31, aperture: 0.00007, maxBlur: 0.0055 },
  },
});
