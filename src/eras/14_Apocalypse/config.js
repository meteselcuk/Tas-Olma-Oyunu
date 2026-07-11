import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "apocalypse",
  chapter: "X · Final",
  name: "Kıyamet Fragmanı",
  period: "tarih verilmedi",
  duration: 18,
  accent: "#ff5a3d",
  summary: "Gökyüzü sözleşmeyi feshediyor. Meteorlar, kül ve sarsıntı arasında oyunun ilk gerçek aksiyon sahnesi başlıyor; sen yine aksiyonun nesnesisin.",
  facts: [
    "Bu final bilimsel öngörü değil; jeolojik sabır simülatörünün bütçeyi patlattığı kurmaca bölümdür.",
    "Büyük çarpışmalar atmosferi, iklimi ve ekosistemleri küresel ölçekte değiştirebilir.",
    "Sonunda hareket edeceksin. Motivasyonla değil, çarpışma fiziğiyle.",
  ],
  camera: { radius: 25, polar: 1.08, azimuth: 0.18, lookAt: [0, 2.5, -5], autoOrbitSpeed: 0.045 },
  environment: {
    background: 0x160504,
    exposure: 0.7,
    fog: { color: 0x3b100c, near: 10, far: 72 },
    postFX: { ao: true, aoIntensity: 1.05, bloom: true, bloomStrength: 1.35, bloomThreshold: 0.3, dof: true, focus: 20, aperture: 0.00012, maxBlur: 0.009 },
  },
});
