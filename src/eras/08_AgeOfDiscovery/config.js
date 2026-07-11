import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "age-of-discovery",
  chapter: "V · Erken Modern Dönüşüm",
  name: "Okyanuslar ve Matbaa",
  period: "MS 1450–1750",
  duration: 16,
  accent: "#77b4bd",
  summary: "Matbaa bilgiyi çoğaltıyor, gemiler dünyayı bağlıyor, bilim gökyüzünü yeniden ölçüyor. Keşif denilen şeyin bedelini herkes eşit ödemiyor.",
  facts: [
    "Hareketli metal harfli baskı, Avrupa'da bilgi dolaşımının ölçeğini büyük ölçüde artırdı.",
    "Okyanus aşırı imparatorluklar ticaretle birlikte sömürgecilik, zorunlu göç ve salgınları da büyüttü.",
    "Dünya haritası tamamlandı. Senin çevrende hâlâ yalnızca 360 derece var.",
  ],
  camera: { radius: 32, polar: 1.08, azimuth: 0.82, lookAt: [0, 2.2, -10], autoOrbitSpeed: 0.027 },
  environment: {
    background: 0x536d78,
    exposure: 1,
    fog: { color: 0x79909a, near: 34, far: 155 },
    postFX: { ao: true, aoIntensity: 0.76, bloom: true, bloomStrength: 0.2, bloomThreshold: 0.85, dof: true, focus: 34, aperture: 0.00005, maxBlur: 0.004 },
  },
});
