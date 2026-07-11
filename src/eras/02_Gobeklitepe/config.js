import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "gobeklitepe",
  chapter: "II · Yerleşik Hayata Geçiş",
  name: "Göbeklitepe",
  period: "MÖ 9.600–8.200",
  duration: 16,
  accent: "#e3bc79",
  summary: "Avcı-toplayıcı topluluklar devasa T biçimli dikilitaşları bir araya getiriyor. Tarih, tarımdan önce anıtsal bir mekân kurmuş olabilir.",
  facts: [
    "Göbeklitepe'nin en eski anıtsal yapıları Çanak Çömleksiz Neolitik döneme tarihlenir.",
    "Dikilitaşlardaki hayvan kabartmaları dönemin sembolik dünyasına açılan nadir pencerelerdir.",
    "Binlerce kişi ritüel için geldi; taş olduğun için seni organizasyon ekibine yazdılar.",
  ],
  camera: { radius: 26, polar: 1.0, azimuth: 0.25, lookAt: [0, 1.8, -6], autoOrbitSpeed: 0.026 },
  environment: {
    background: 0x5e7a83,
    exposure: 1.05,
    fog: { color: 0x8ba0a0, near: 35, far: 145 },
    postFX: { ao: true, aoIntensity: 0.98, bloom: true, bloomStrength: 0.18, bloomThreshold: 0.9, dof: true, focus: 27, aperture: 0.00005, maxBlur: 0.004 },
  },
});
