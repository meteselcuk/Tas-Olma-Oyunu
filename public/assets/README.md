# Harici Varlık Dizini

Önerilen yerleşim:

```text
public/assets/
  models/       .glb / .gltf
  textures/     albedo, normal, roughness, ao, displacement
  audio/        ambience, foley, impact, narration
  hdri/         .hdr / .exr ortam haritaları
```

Vite içinde yollar `assets/models/model.glb` biçiminde göreli yazılır; bu biçim hem yerel geliştirmede hem GitHub Pages alt dizininde çalışır. PBR setlerinde aynı fiziksel yüzeye ait haritaların çözünürlük ve UV ölçeği eşleşmelidir. Renk haritası sRGB, normal/roughness/AO haritaları linear color space olarak yüklenir.

Ticari yayından önce her dosya için kaynak adresi, lisans türü, satın alma belgesi ve atıf gereksinimini kayıt altına alın. CC0 olmayan bir varlığı lisansı doğrulanmadan repoya eklemeyin.
