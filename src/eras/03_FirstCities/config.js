import { defineEra } from "../shared/eraConfig.js";

export const config = defineEra({
  id: "first-cities",
  chapter: "III · İlk Kentler",
  name: "Yazı ve İlk Kentler",
  period: "yaklaşık MÖ 3.500",
  duration: 15,
  accent: "#d6a66d",
  summary: "Kanallar, kerpiç mahalleler, tapınak ekonomisi ve kayıt tutma ihtiyacı aynı ovada yükseliyor. Bürokrasi icat edildi; taş formu hâlâ eksiksiz.",
  facts: [
    "Uruk, erken kentleşmenin en önemli örneklerinden biri olarak on binlerce kişiyi barındırdı.",
    "En eski yazı örnekleri büyük ölçüde mal ve iş gücü kayıtlarıyla ilişkilidir.",
    "İnsanlık yazıyı buldu. Senin karakter gelişimin hâlâ tek piksel ilerlemedi.",
  ],
  camera: { radius: 31, polar: 0.94, azimuth: -0.4, lookAt: [0, 2.3, -9], autoOrbitSpeed: 0.021 },
  environment: {
    background: 0x8f775c,
    exposure: 1.03,
    fog: { color: 0xb09874, near: 38, far: 160 },
    postFX: { ao: true, aoIntensity: 0.94, bloom: true, bloomStrength: 0.12, bloomThreshold: 0.92, dof: true, focus: 32, aperture: 0.000045, maxBlur: 0.0035 },
  },
});
