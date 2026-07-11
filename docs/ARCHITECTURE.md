# Mimari Rehber

## Tasarım hedefi

Bir çağın sahne kodu değiştiğinde motor, HUD veya diğer çağlar etkilenmemelidir. `core` katmanı tarih içeriğini bilmez; `eras` katmanı renderer ayrıntılarını doğrudan yönetmez; `ui` katmanı Three.js nesnelerine erişmez. Haberleşme `EventBus` ve açık sınıf arayüzleri üzerinden yapılır.

## Oyun yaşam döngüsü

```mermaid
stateDiagram-v2
  [*] --> PRELOADING
  PRELOADING --> IDLE: init + activate
  IDLE --> PRELOADING: çağ isteği
  PRELOADING --> TRANSITIONING: yeni çağ hazır
  TRANSITIONING --> IDLE: opacity, ışık, sis ve post FX tamamlandı
  IDLE --> [*]: final zaman çizgisi bitti
```

`GameEngine` gerçek kare süresini üretir. `TimeController` bu süreyi duraklatır veya `0.25x–8x` arasında ölçekler. `EraManager` yalnız ölçeklenmiş süreyi aldığı için sahne animasyonları, olaylar ve geçişler aynı zaman sistemine uyar.

## Ana sınıflar

- `GameEngine`: renderer, scene, camera, render loop, resize ve kalite profili.
- `PostProcessing`: `RenderPass → GTAO → Bloom → DoF → OutputPass` zinciri.
- `AssetManager`: GLTF, texture, PBR ve HDRI yükleme; cache ve fallback üretimi.
- `BaseEra`: `init()`, `activate()`, `update()`, `deactivate()`, `destroy()` yaşam döngüsü.
- `EraManager`: lazy-load, geçiş durum makinesi, çevre interpolasyonu ve otomatik zaman çizgisi.
- `WitnessStone`: çağlardan bağımsız oyuncu nesnesi ve başarısız eylemler.
- `HUD`: DOM üretimi ve yalnız olay yayınlayan sunum katmanı.

## Yeni çağ ekleme

1. `src/eras/15_MyEra/` klasörünü oluşturun.
2. `config.js` içinde `defineEra(...)` ile tarih, süre, kamera, sis ve post FX değerlerini tanımlayın.
3. `MyEra.js` içinde `BaseEra` sınıfından türeyin.
4. Çağa ait modelleri, ışıkları ve efektleri yalnız `build()` içinde kurun.
5. Her kare güncellenecek sistemi `registerSystem(...)` ile kaydedin.
6. Config ve dinamik import kaydını `EraRegistry.js` dosyasına ekleyin.
7. `npm test` ve `npm run build` çalıştırın.

Örnek iskelet:

```js
import { BaseEra } from "../BaseEra.js";
import { addSkyLight, addSun, addTerrain } from "../shared/SceneKit.js";

export default class MyEra extends BaseEra {
  async build() {
    addTerrain(this, { color: 0x665544 });
    addSkyLight(this);
    addSun(this);
    // Bu çağın modeli, ışığı ve efekti burada kalır.
  }
}
```

## Varlık değiştirme

`AssetManager` içindeki `MANUAL_*` sabitlerinde `null` değerini gerçek `/assets/...` yolu ile değiştirin. Yükleme başarısız olursa motor hata olayını yayınlar ve prosedürel fallback kullanır; zaman çizgisi kırılmaz.

Bir model örneği çağ içinde şöyle alınır:

```js
const model = await this.context.assets.instantiateModel(
  "gobeklitepe-pillar",
  MANUAL_MODEL_PATHS.gobeklitepePillar,
  { size: [1.2, 5.5, 0.8], color: 0xb59b72 },
);
this.add(model);
```

## Shader müdahalesi

`vfx/Shaders.js` içindeki `MANUAL_VERTEX_CHUNK` ve `MANUAL_FRAGMENT_CHUNK`, standart PBR materyallere `onBeforeCompile` ile enjekte edilir. Shader tamamen değiştirilmese bile Three.js ışık, gölge ve PBR hesapları korunur. Çağ materyalleri `this.createMaterial(parameters, shaderOptions)` ile oluşturulmalıdır.

## Performans bütçesi

- Tekrarlanan ağaç, insan, kaya ve yapı kümelerinde `InstancedMeshFactory` kullanın.
- Her çağ `destroy()` sırasında kendi geometrisini ve materyalini bırakır.
- Mobil kalite profilinde GTAO, DoF ve parçacık sayısı otomatik azaltılır.
- Gerçek modellerde Draco/KTX2 eklemek istenirse decoder yapılandırması yalnız `AssetManager` içinde yapılmalıdır.
- Yeni çağların başka çağ modüllerini import etmesine izin vermeyin; ortak kod `eras/shared` içine taşınmalıdır.
