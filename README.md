# Taş Olma Oyunu

Oyuncunun sabit bir taş olarak dünya tarihinin dönüm noktalarını izlediği, Three.js ve Vite tabanlı sinematik kara mizah oyunu.

## Öne çıkanlar

- 15 bağımsız çağ: Derin Zaman'dan Göbeklitepe'ye, 1453'ten Uzay Çağı'na ve kıyamet finaline.
- Her çağ için ayrı sahne, ışık, sis, kamera, efekt ve tarih verisi.
- Dinamik import ile çağ bazlı kod bölme; yalnız gereken dönem yüklenir.
- GTAO, Bloom, DoF, ACES Filmic tone mapping ve fiziksel ışık altyapısı.
- Prosedürel shader partikülleri, PBR materyal kancaları ve `InstancedMesh` kalabalık desteği.
- `0.25x`, `0.5x`, `1x`, `2x`, `4x`, `8x` zaman kontrolü ve çağ arşivi.
- Harici varlık bulunamadığında oyunu çalışır tutan model ve PBR fallback sistemi.
- Mobil ve masaüstüne uyarlanan HUD.

## Çalıştırma

```bash
npm install
npm run dev
```

Kalite kontrolleri:

```bash
npm test
npm run build
```

İlk yayında GitHub deposunda `Settings → Pages → Source: GitHub Actions` seçilmelidir. Bundan sonra `main` dalına gönderilen her commit, `.github/workflows/deploy-pages.yml` üzerinden test edilip GitHub Pages'a otomatik yayınlanır. Pages henüz açık değilse iş akışı build'i doğrular ve yayın adımını açıklayıcı bir bildirimle atlar.

## Mimari

Ana bağımlılık yönü şöyledir:

```text
main.js
  ├─ core/       render, zaman, varlık, kamera, post-processing
  ├─ eras/       bağımsız tarih çağları ve geçiş durum makinesi
  ├─ gameplay/   çağlardan bağımsız oyuncu taşı
  ├─ vfx/        GLSL kancaları ve shader partikülleri
  └─ ui/         HUD ve kullanıcı olayları
```

Ayrıntılı sınıf tasarımı ve yeni çağ ekleme akışı için [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) dosyasına bakın.

## Gerçek varlık bağlama

Model ve PBR yolları `src/core/AssetManager.js` içindeki `MANUAL_MODEL_PATHS`, `MANUAL_PBR_PATHS` ve `MANUAL_HDRI_PATH` alanlarına eklenir. Dosyaları `public/assets/` altında tutun ve yolları `assets/models/model.glb` biçiminde göreli yazın. Beklenen dizin ve lisans notları [public/assets/README.md](public/assets/README.md) içinde yer alır.

## Manuel yönetim API'si

Oyun çalışırken tarayıcı konsolundan:

```js
TasOlma.goToEra(2);       // Göbeklitepe
TasOlma.setTimeScale(8);  // zamanı hızlandır
TasOlma.pause();
TasOlma.resume();
TasOlma.getState();
```

## Lisans

Tüm hakları saklıdır. Ticari kullanım, dağıtım ve harici varlık lisansları proje sahibinin sorumluluğundadır.
