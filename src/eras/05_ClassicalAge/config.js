import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "classical-age",
  chapter: "IV · İmparatorluklar ve Fikirler",
  name: "Klasik Dünya",
  period: "MÖ 500–MS 200",
  duration: 16,
  accent: "#d9d5c8",
  summary: "Meydanlarda siyaset, tiyatrolarda trajedi, yollarda imparatorluk dolaşıyor. Filozoflar varlığı tartışıyor; sen örnek vaka olarak susuyorsun.",
  facts: [
    "Akdeniz dünyasındaki kentler yol, liman ve ortak hukuk ağlarıyla birbirine bağlandı.",
    "Demokrasi, yurttaşlık ve temsil fikirleri dönemin eşitsizlikleri içinde gelişti.",
    "Bir filozof sana 'değişmeyen öz' dedi. İlk kez pasifliğin akademik karşılık buldu.",
  ],
  camera: { radius: 29, polar: 1.02, azimuth: -0.75, lookAt: [0, 2.6, -8], autoOrbitSpeed: 0.024 },
  environment: {
    background: 0x788e9a,
    exposure: 1.06,
    fog: { color: 0x9ba6a3, near: 32, far: 150 },
    postFX: { ao: true, aoIntensity: 0.92, bloom: true, bloomStrength: 0.14, bloomThreshold: 0.92, dof: true, focus: 28, aperture: 0.00005, maxBlur: 0.004 },
  },
});
