import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "first-fire",
  chapter: "I · İnsan Öncesi",
  name: "Ateşin Evcilleştirilmesi",
  period: "yaklaşık MÖ 400.000",
  duration: 14,
  accent: "#ff9c4a",
  summary: "Gece ilk kez geri çekiliyor. Isı, güvenlik ve hikâye aynı çemberde buluşuyor; sen ateşe en yakın oturma mobilyasısın.",
  facts: [
    "Kontrollü ateş kullanımının tarihi tartışmalıdır; güçlü kanıtlar yüz binlerce yıl öncesine gider.",
    "Pişirme, besinlerden alınan enerjiyi artırarak insan evriminde büyük rol oynamış olabilir.",
    "Biri seni ateşin kenarına çekti. Oyundaki ilk hareketin yine sana ait değil.",
  ],
  camera: { radius: 18, polar: 1.12, azimuth: 0.72, lookAt: [0, 1.1, -1], autoOrbitSpeed: 0.018 },
  environment: {
    background: 0x070b0d,
    exposure: 0.82,
    fog: { color: 0x11191b, near: 15, far: 76 },
    postFX: { ao: true, aoIntensity: 0.78, bloom: true, bloomStrength: 0.82, bloomThreshold: 0.62, dof: true, focus: 15, aperture: 0.00012, maxBlur: 0.008 },
  },
});
