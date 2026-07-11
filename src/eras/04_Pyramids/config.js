import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "pyramids",
  chapter: "III · İlk Kentler",
  name: "Gize Ufku",
  period: "yaklaşık MÖ 2.560",
  duration: 15,
  accent: "#f0c86e",
  summary: "Taş bloklar, matematik, lojistik ve devlet gücü çöl ufkunda birleşiyor. Piramitler yükselirken sen yatay mimarinin ısrarcısısın.",
  facts: [
    "Büyük Piramit, Firavun Khufu döneminde Eski Krallık'ın örgütlenme kapasitesini gösterir.",
    "Yapım işçilerinin kalıcı ve mevsimlik ekipler hâlinde çalıştığına dair arkeolojik kanıtlar vardır.",
    "Yakındaki taşlar dünya harikası oldu. Sen hâlâ spawn noktasındasın.",
  ],
  camera: { radius: 37, polar: 0.98, azimuth: 0.58, lookAt: [0, 4, -16], autoOrbitSpeed: 0.017 },
  environment: {
    background: 0x9ab6c2,
    exposure: 1.14,
    fog: { color: 0xd5c39a, near: 42, far: 190 },
    postFX: { ao: true, aoIntensity: 0.82, bloom: true, bloomStrength: 0.16, bloomThreshold: 0.9, dof: true, focus: 40, aperture: 0.00004, maxBlur: 0.003 },
  },
});
