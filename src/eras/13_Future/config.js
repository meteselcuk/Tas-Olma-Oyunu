import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "future",
  chapter: "IX · Spekülatif Gelecek",
  name: "Aşırı Gelecek",
  period: "MS 2187 · olası",
  duration: 16,
  accent: "#ff6ec7",
  summary: "Kentler dikey, trafik havada, reklamlar kişisel rüyalara kadar girmiş. İnsanlık ölümsüzlüğü konuşuyor; sen zaten teknik olarak deneme sürümündesin.",
  facts: [
    "Bu dönem tarihsel değil, bugünkü enerji, kentleşme ve otomasyon eğilimlerinden üretilmiş bir olasılıktır.",
    "Gelecek teknolojilerinin toplumsal sonucu, onları kimin yönettiğine ve kimlerin erişebildiğine bağlı olacaktır.",
    "Taş 2.0 güncellemesi çıktı. Değişiklik notu: aynı taş, daha pahalı abonelik.",
  ],
  camera: { radius: 38, polar: 0.89, azimuth: -0.85, lookAt: [0, 10, -15], autoOrbitSpeed: 0.035 },
  environment: {
    background: 0x080b18,
    exposure: 0.9,
    fog: { color: 0x151a36, near: 25, far: 145 },
    postFX: { ao: true, aoIntensity: 0.72, bloom: true, bloomStrength: 1.12, bloomThreshold: 0.4, dof: true, focus: 38, aperture: 0.00007, maxBlur: 0.0055 },
  },
});
