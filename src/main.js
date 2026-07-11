import * as THREE from "three";
import "./styles.css";

const els = {
  canvas: document.querySelector("#world"),
  intro: document.querySelector("#intro"),
  startBtn: document.querySelector("#startBtn"),
  trailerBtn: document.querySelector("#trailerBtn"),
  hud: document.querySelector("#hud"),
  controls: document.querySelector("#controls"),
  chronicle: document.querySelector("#chronicle"),
  eventText: document.querySelector("#eventText"),
  eraName: document.querySelector("#eraName"),
  eraYear: document.querySelector("#eraYear"),
  witnessCount: document.querySelector("#witnessCount"),
  actionCount: document.querySelector("#actionCount"),
  toast: document.querySelector("#toast"),
  realism: document.querySelector("#realism"),
  exitRealism: document.querySelector("#exitRealism"),
  ending: document.querySelector("#ending"),
  restartBtn: document.querySelector("#restartBtn"),
};

const state = {
  running: false,
  ended: false,
  seconds: 0,
  era: 0,
  witnesses: 0,
  actions: 0,
  premium: 0,
  cameraTheta: 0.7,
  cameraPhi: 1.08,
  cameraRadius: 21,
  dragging: false,
  lastX: 0,
  lastY: 0,
  shake: 0,
  rockVelocity: 0,
  rockIsFlying: false,
};

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 2600);
const renderer = new THREE.WebGLRenderer({
  canvas: els.canvas,
  antialias: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const clock = new THREE.Clock();
const world = new THREE.Group();
const transient = new THREE.Group();
const city = new THREE.Group();
scene.add(world, city, transient);

const sun = new THREE.DirectionalLight(0xffe0ae, 2.4);
sun.position.set(-80, 130, 60);
sun.castShadow = true;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 400;
sun.shadow.camera.left = -110;
sun.shadow.camera.right = 110;
sun.shadow.camera.top = 110;
sun.shadow.camera.bottom = -110;
scene.add(sun);
scene.add(new THREE.HemisphereLight(0xbdd7ff, 0x40331d, 1.1));

const moods = {
  ancient: { bg: 0xa8c9db, fog: 0xded0b5, near: 90, far: 560, sun: 0xffe0ae },
  holy: { bg: 0xe3c885, fog: 0xccad72, near: 60, far: 430, sun: 0xffc15f },
  smoky: { bg: 0x8c8b84, fog: 0x77746d, near: 42, far: 300, sun: 0xd7bea0 },
  neon: { bg: 0x101229, fog: 0x25203a, near: 50, far: 380, sun: 0x9cc9ff },
  red: { bg: 0x230a08, fog: 0x5a160f, near: 24, far: 210, sun: 0xff4a2a },
};
let targetMood = moods.ancient;

const mat = {
  grass: new THREE.MeshStandardMaterial({ color: 0x537443, roughness: 0.9 }),
  dirt: new THREE.MeshStandardMaterial({ color: 0x80694a, roughness: 1 }),
  bark: new THREE.MeshStandardMaterial({ color: 0x614425, roughness: 0.95 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x2f6d35, roughness: 0.85 }),
  leafDark: new THREE.MeshStandardMaterial({ color: 0x1f4f2b, roughness: 0.9 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x9b927f, roughness: 0.9 }),
  sand: new THREE.MeshStandardMaterial({ color: 0xc2a16b, roughness: 0.9 }),
  brick: new THREE.MeshStandardMaterial({ color: 0x9a6048, roughness: 0.85 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x363c43, roughness: 0.52, metalness: 0.35 }),
  asphalt: new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: 0.82 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x5e9ecc,
    roughness: 0.16,
    metalness: 0.12,
    transparent: true,
    opacity: 0.8,
  }),
  neonBlue: new THREE.MeshStandardMaterial({
    color: 0x39dfff,
    emissive: 0x14a9ff,
    emissiveIntensity: 1.6,
  }),
  neonPink: new THREE.MeshStandardMaterial({
    color: 0xff4ac4,
    emissive: 0xff1fa5,
    emissiveIntensity: 1.5,
  }),
  fire: new THREE.MeshBasicMaterial({ color: 0xff6a1a }),
};

const growables = [];
const movers = [];
const trees = [];
const particles = [];
const meteors = [];
let timer = null;
let rock;

const eraPlan = [
  {
    at: 0,
    name: "Vahşi Dünya",
    year: "M.Ö. 352.000",
    mood: "ancient",
    text: "Bir vadide doğdun. Doğmak dediğimiz şey: dağdan kopup yere düşmek.",
    build: buildWild,
  },
  {
    at: 24,
    name: "İlk Ateş",
    year: "M.Ö. 100.000",
    mood: "ancient",
    text: "İnsanlar ateşi kontrol etti. Seni de ocak taşı sandılar. Kariyer başladı.",
    build: buildCamp,
  },
  {
    at: 48,
    name: "Göbeklitepe Gecesi",
    year: "M.Ö. 9.600",
    mood: "holy",
    text: "Dikili taşların yanında sıradan taş olarak kaldın. Network kuramadın.",
    build: buildSanctuary,
  },
  {
    at: 72,
    name: "Piramit Gölgesi",
    year: "M.Ö. 2.560",
    mood: "holy",
    text: "Piramitler yükseldi. Seni kullanmadılar. CV'nde 'uygun görülmedi' yazıyor.",
    build: buildPyramids,
  },
  {
    at: 96,
    name: "Büyük Meydanlar",
    year: "1453",
    mood: "ancient",
    text: "Surlar, pazarlar, fetih naraları. Sen tarihin ortasında full sessiz moddasın.",
    build: buildMedievalCity,
  },
  {
    at: 120,
    name: "Sanayi Devrimi",
    year: "1850",
    mood: "smoky",
    text: "Fabrikalar kuruldu. Hava kirlendi. Nefes alamıyorsun, ama zaten alamıyordun.",
    build: buildIndustry,
  },
  {
    at: 144,
    name: "Ay Yayını",
    year: "1969",
    mood: "smoky",
    text: "İnsanlık Ay'a baktı. Ay taşı meşhur oldu. Dünya taşı yine kimsenin umurunda değil.",
    build: buildMoonBroadcast,
  },
  {
    at: 168,
    name: "Dijital Gürültü",
    year: "2026",
    mood: "neon",
    text: "Herkes canlı yayında. Sen 352 bin yıllık içeriksin, ama thumbnail'ın yok.",
    build: buildModern,
  },
  {
    at: 198,
    name: "Aşırı Gelecek",
    year: "2300",
    mood: "neon",
    text: "Uçan araçlar, yapay zeka tapınakları, neon kuleler. Taş halen offline.",
    build: buildFuture,
  },
  {
    at: 228,
    name: "Kıyamet Fragmanı",
    year: "2301",
    mood: "red",
    text: "Gökyüzü sponsorlu içerik gibi yanıyor. Evren final bölümüne bütçe ayırmış.",
    build: buildApocalypse,
  },
];

const randomEvents = [
  ["Bir böcek üzerinden geçti. Antik ulaşım altyapısı oldun.", "Kuş gölgesi düştü. Oscar'lık performans: kıpırdamadın."],
  ["Biri sana oturdu. Taht icat edilmeden önce taht oldun.", "Bir çocuk üstüne işaret çizdi. İlk kullanıcı yorumu: 'sert'."],
  ["Rahipler seni kutsal sandı, sonra küçük buldu.", "İnsanlar göğe baktı. Sen yere. Mecburen."],
  ["Bir işçi seni kaldırmayı denedi. Vazgeçti. Sendika kazandı.", "Firavunun gölgesi düştü. Gölge geçti, sen kaldın."],
  ["Bir atlı yanından geçti. Toz yuttun. Mecazi olarak.", "Pazarcı seni tezgah ağırlığı yaptı. Maaş yok."],
  ["Duman seni kararttı. İlk skin güncellemen istemsiz geldi.", "Tren geçti. Sen hâlâ platformdasın."],
  ["Ay taşı koleksiyona girdi. Sen discount sepetindesin.", "Televizyonlar parladı. Senin röportajın yine kesildi."],
  ["Influencer seni 'antik vibe' diye paylaştı. Konum etiketi yanlış.", "Bir scooter sana çarptı. Scooter daha çok zarar gördü."],
  ["Robot seni taradı: 'duygusal hasar yok, işlemci yok.'", "Uçan taksi seni ezemedi. Sonunda bir avantaj."],
  ["Meteor yağmuru başladı. Kaçış butonu hâlâ disabled.", "Denizler yükseldi, şehirler sustu, sen yorum yapmadın."],
];

function seededNoise(x, z) {
  return (
    Math.sin(x * 12.9898 + z * 78.233) * 43758.5453123 -
    Math.floor(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453123)
  );
}

function terrainHeight(x, z) {
  const d = Math.hypot(x, z);
  return (
    Math.sin(x * 0.028) * 1.8 +
    Math.cos(z * 0.023) * 1.6 +
    seededNoise(Math.floor(x * 0.08), Math.floor(z * 0.08)) * 1.3 -
    Math.max(0, d - 75) * 0.018
  );
}

function buildWild() {
  const geo = new THREE.PlaneGeometry(520, 520, 150, 150);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    pos.setY(i, terrainHeight(pos.getX(i), pos.getZ(i)));
  }
  geo.computeVertexNormals();
  const terrain = new THREE.Mesh(geo, mat.grass);
  terrain.receiveShadow = true;
  world.add(terrain);

  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 300, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x3b7a8e, roughness: 0.32, metalness: 0.05 })
  );
  river.position.set(-54, 0.18, 12);
  river.rotation.x = -Math.PI / 2;
  river.rotation.z = -0.32;
  river.receiveShadow = true;
  world.add(river);

  for (let i = 0; i < 120; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const r = 16 + Math.random() ** 0.62 * 92;
    addTree(Math.cos(a) * r, Math.sin(a) * r, 0.65 + Math.random() * 1.45);
  }

  rock = makeRock();
  world.add(rock);
  addDustRing(0, 0, 0x13100b, 4.4, 0.22);
}

function makeRock() {
  const geo = new THREE.IcosahedronGeometry(1.45, 4);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
    const n = 0.75 + seededNoise(v.x * 6.2, v.z * 7.7) * 0.32;
    v.multiplyScalar(n);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const stone = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: 0x8f887a,
      roughness: 0.96,
      metalness: 0,
      flatShading: false,
    })
  );
  stone.position.set(0, 1.65, 0);
  stone.castShadow = true;
  stone.receiveShadow = true;
  return stone;
}

function addTree(x, z, s = 1) {
  const y = terrainHeight(x, z);
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.22 * s, 2.1 * s, 7), mat.bark);
  trunk.position.y = 1.05 * s;
  trunk.castShadow = true;
  g.add(trunk);
  for (let i = 0; i < 3; i += 1) {
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry((1.05 - i * 0.22) * s, 1.8 * s, 9),
      i % 2 ? mat.leaf : mat.leafDark
    );
    crown.position.y = (1.95 + i * 0.75) * s;
    crown.castShadow = true;
    g.add(crown);
  }
  g.position.set(x, y, z);
  g.rotation.y = Math.random() * Math.PI;
  world.add(g);
  trees.push(g);
}

function makeBox(w, h, d, material, x, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, terrainHeight(x, z) + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function grow(mesh, delay = 0) {
  mesh.userData.finalScale = mesh.scale.clone();
  mesh.scale.y = 0.02;
  growables.push({ mesh, start: performance.now() + delay, duration: 700 + Math.random() * 1300 });
}

function clearCity(percentTrees = 0.2) {
  city.clear();
  const removeCount = Math.floor(trees.length * percentTrees);
  for (let i = 0; i < removeCount; i += 1) {
    const t = trees.shift();
    if (t) world.remove(t);
  }
}

function buildCamp() {
  clearCity(0.12);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.35, 8), mat.fire);
  fire.position.set(5, terrainHeight(5, 4) + 0.7, 4);
  city.add(fire);
  city.add(new THREE.PointLight(0xff7a20, 18, 38));
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2;
    const hut = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 5), mat.dirt);
    hut.position.set(Math.cos(a) * 10, terrainHeight(Math.cos(a) * 10, Math.sin(a) * 10) + 1.2, Math.sin(a) * 10);
    hut.castShadow = true;
    city.add(hut);
    grow(hut, i * 130);
  }
  addCrowd(14, 11, 0xd1a46f);
}

function buildSanctuary() {
  clearCity(0.18);
  for (let ring = 0; ring < 2; ring += 1) {
    const count = ring ? 16 : 8;
    const radius = ring ? 18 : 9;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      const pillar = makeBox(1.25, 5.2 + ring, 0.75, mat.stone, Math.cos(a) * radius, Math.sin(a) * radius);
      pillar.rotation.y = -a;
      city.add(pillar);
      grow(pillar, i * 55);
    }
  }
  addCrowd(28, 22, 0xb88762);
}

function buildPyramids() {
  clearCity(0.24);
  for (let i = 0; i < 3; i += 1) {
    const pyramid = new THREE.Mesh(new THREE.ConeGeometry(9 - i * 2, 8 - i * 1.2, 4), mat.sand);
    pyramid.position.set(-24 + i * 18, terrainHeight(-24 + i * 18, -26) + 4, -26);
    pyramid.rotation.y = Math.PI / 4;
    pyramid.castShadow = true;
    pyramid.receiveShadow = true;
    city.add(pyramid);
    grow(pyramid, i * 260);
  }
  addRoad(46, -8, 70, 3, -0.23);
  addCrowd(36, 26, 0xc39b6d);
}

function buildMedievalCity() {
  clearCity(0.28);
  for (let i = 0; i < 24; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const r = 13 + Math.random() * 32;
    const house = makeBox(2.5 + Math.random() * 2, 2.4 + Math.random() * 2.3, 2.6, mat.brick, Math.cos(a) * r, Math.sin(a) * r);
    city.add(house);
    grow(house, i * 45);
  }
  for (let i = 0; i < 22; i += 1) {
    const a = (i / 22) * Math.PI * 2;
    const wall = makeBox(4.2, 4.4, 1, mat.stone, Math.cos(a) * 45, Math.sin(a) * 45);
    wall.rotation.y = -a;
    city.add(wall);
    grow(wall, i * 35);
  }
  addCrowd(46, 38, 0xcab095);
}

function buildIndustry() {
  clearCity(0.42);
  addRoad(0, 0, 104, 5, 0.74);
  for (let i = 0; i < 8; i += 1) {
    const x = -38 + i * 11;
    const factory = makeBox(7, 4 + Math.random() * 2, 6, mat.brick, x, 24 + Math.sin(i) * 7);
    city.add(factory);
    grow(factory, i * 75);
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 9, 10), mat.brick);
    chimney.position.set(factory.position.x + 2.4, factory.position.y + 5.5, factory.position.z - 1.7);
    chimney.castShadow = true;
    city.add(chimney);
    grow(chimney, i * 90);
    addSmoke(chimney.position.x, chimney.position.y + 4.8, chimney.position.z);
  }
  addTrain();
}

function buildMoonBroadcast() {
  const screen = makeBox(11, 7, 0.5, mat.metal, -18, -12);
  screen.material = new THREE.MeshStandardMaterial({
    color: 0x1b222c,
    emissive: 0x9bbcff,
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  city.add(screen);
  grow(screen);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), mat.stone);
  moon.position.set(-18, terrainHeight(-18, -12) + 4, -11.5);
  city.add(moon);
  addCrowd(62, 43, 0xe8d7bd);
}

function buildModern() {
  clearCity(0.3);
  addRoad(0, 0, 36, 5, 0);
  for (let i = 0; i < 34; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const r = 18 + Math.random() * 55;
    const h = 8 + Math.random() * 28;
    const tower = makeBox(2.6 + Math.random() * 3, h, 2.6 + Math.random() * 3, Math.random() > 0.4 ? mat.glass : mat.metal, Math.cos(a) * r, Math.sin(a) * r);
    city.add(tower);
    grow(tower, i * 34);
  }
  for (let i = 0; i < 11; i += 1) addCar(i * 0.58, 20 + (i % 3) * 8, i % 2 ? 1 : -1);
}

function buildFuture() {
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const tower = makeBox(2.2, 28 + Math.random() * 26, 2.2, i % 2 ? mat.neonBlue : mat.neonPink, Math.cos(a) * 60, Math.sin(a) * 60);
    city.add(tower);
    grow(tower, i * 80);
  }
  for (let i = 0; i < 10; i += 1) addFlyer(i * 0.63, 24 + Math.random() * 24, 38 + Math.random() * 34);
}

function buildApocalypse() {
  targetMood = moods.red;
  state.shake = 0.8;
  addToast("Final başladı. Oyunun ilk aksiyon sahnesinde hâlâ oynanabilir değilsin.");
}

function addRoad(x, z, length, width, angle) {
  const road = new THREE.Mesh(new THREE.PlaneGeometry(width, length), mat.asphalt);
  road.position.set(x, terrainHeight(x, z) + 0.1, z);
  road.rotation.x = -Math.PI / 2;
  road.rotation.z = angle;
  road.receiveShadow = true;
  city.add(road);
}

function addCrowd(count, radius, color) {
  const humanMat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * radius;
    const person = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.72, 4, 7), humanMat);
    person.position.set(Math.cos(a) * r, terrainHeight(Math.cos(a) * r, Math.sin(a) * r) + 0.75, Math.sin(a) * r);
    person.userData.baseY = person.position.y;
    person.userData.speed = 0.9 + Math.random() * 1.5;
    person.castShadow = true;
    city.add(person);
    movers.push({ mesh: person, type: "person", angle: a, radius: r, speed: 0.05 + Math.random() * 0.11 });
  }
}

function addSmoke(x, y, z) {
  for (let i = 0; i < 8; i += 1) {
    const smoke = new THREE.Mesh(
      new THREE.SphereGeometry(0.8 + Math.random() * 0.9, 12, 8),
      new THREE.MeshStandardMaterial({ color: 0x4d4c49, transparent: true, opacity: 0.35, roughness: 1 })
    );
    smoke.position.set(x, y + i * 0.7, z);
    smoke.userData.float = Math.random() * 10;
    transient.add(smoke);
    particles.push(smoke);
  }
}

function addDustRing(x, z, color, radius, opacity) {
  const dust = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.35, radius, 48),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide })
  );
  dust.position.set(x, terrainHeight(x, z) + 0.08, z);
  dust.rotation.x = -Math.PI / 2;
  world.add(dust);
}

function addTrain() {
  const train = new THREE.Group();
  for (let i = 0; i < 4; i += 1) {
    train.add(makeBox(4, 2.2, 2, i ? mat.metal : mat.brick, -6 + i * 4.4, 0));
  }
  train.position.set(-46, terrainHeight(-46, -3) + 0.8, -3);
  train.userData.t = 0;
  city.add(train);
  movers.push({ mesh: train, type: "train", speed: 0.16 });
}

function addCar(seed, radius, dir) {
  const car = makeBox(1.8, 0.7, 1, new THREE.MeshStandardMaterial({ color: seed % 1 > 0.5 ? 0xf7b849 : 0xc44b3d }), 0, 0);
  car.userData.angle = seed;
  car.userData.radius = radius;
  car.userData.dir = dir;
  city.add(car);
  movers.push({ mesh: car, type: "car", speed: 0.42 * dir });
}

function addFlyer(seed, y, radius) {
  const flyer = makeBox(2.4, 0.45, 0.9, mat.neonBlue, 0, 0);
  flyer.userData.angle = seed;
  flyer.userData.y = y;
  flyer.userData.radius = radius;
  city.add(flyer);
  movers.push({ mesh: flyer, type: "flyer", speed: 0.3 + Math.random() * 0.22 });
}

function spawnMeteor() {
  const meteor = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.9 + Math.random() * 1.4, 1),
    new THREE.MeshStandardMaterial({ color: 0x2a211b, emissive: 0xff3b17, emissiveIntensity: 0.6 })
  );
  meteor.position.set(-80 + Math.random() * 160, 90 + Math.random() * 40, -100);
  meteor.userData.v = new THREE.Vector3(-0.32 + Math.random() * 0.64, -1.25 - Math.random() * 0.8, 0.8 + Math.random());
  meteor.castShadow = true;
  transient.add(meteor);
  meteors.push(meteor);
}

function explodeAt(v) {
  const flash = new THREE.PointLight(0xff5c2b, 45, 85);
  flash.position.copy(v);
  transient.add(flash);
  const blast = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 20, 12),
    new THREE.MeshBasicMaterial({ color: 0xff6a2a, transparent: true, opacity: 0.75 })
  );
  blast.position.copy(v);
  transient.add(blast);
  movers.push({ mesh: blast, light: flash, type: "blast", born: performance.now() });
  state.shake = Math.max(state.shake, 1.8);
}

function setEra(index) {
  state.era = index;
  const era = eraPlan[index];
  els.eraName.textContent = era.name;
  els.eraYear.textContent = era.year;
  els.eventText.textContent = era.text;
  targetMood = moods[era.mood];
  era.build?.();
  state.witnesses += 1;
  els.witnessCount.textContent = state.witnesses;
  addToast(era.text);
}

function tick() {
  if (!state.running || state.ended) return;
  state.seconds += 1;
  const next = eraPlan[state.era + 1];
  if (next && state.seconds >= next.at) setEra(state.era + 1);

  if (state.seconds > 6 && state.seconds % 11 === 0) {
    const list = randomEvents[Math.min(state.era, randomEvents.length - 1)];
    els.eventText.textContent = list[Math.floor(Math.random() * list.length)];
    state.witnesses += 1;
    els.witnessCount.textContent = state.witnesses;
  }

  if (state.era === eraPlan.length - 1) {
    if (state.seconds % 2 === 0) spawnMeteor();
    if (state.seconds === eraPlan.at(-1).at + 9) {
      state.rockIsFlying = true;
      state.rockVelocity = 0.42;
      addToast("İnanılmaz: hareket ettin. Teknik olarak sen yapmadın, ama fragmanda güzel durur.");
    }
    if (state.seconds === eraPlan.at(-1).at + 17) endGame();
  }
}

function startGame() {
  if (state.running) return;
  state.running = true;
  els.intro.classList.add("is-hidden");
  els.hud.classList.remove("is-hidden");
  els.controls.classList.remove("is-hidden");
  els.chronicle.classList.remove("is-hidden");
  setEra(0);
  timer = setInterval(tick, 1000);
}

function endGame() {
  state.ended = true;
  clearInterval(timer);
  els.ending.classList.remove("is-hidden");
}

function addToast(text) {
  els.toast.textContent = text;
  els.toast.classList.add("is-visible");
  clearTimeout(els.toast._timer);
  els.toast._timer = setTimeout(() => els.toast.classList.remove("is-visible"), 3900);
}

function handleAction(action) {
  state.actions += 1;
  els.actionCount.textContent = state.actions;
  state.shake = Math.max(state.shake, 0.22);

  const lines = {
    move: ["Bacak bulunamadı.", "Patika seni çağırıyor. Sen yanıt veremiyorsun.", "Yol var, yolculuk yok."],
    jump: ["Yerçekimi yine kazandı.", "Zıplamak için önce kas gerekir. Spoiler: yok.", "Newton bunu görse not almazdı."],
    speak: ["...", "Taş sessizliği: çok derin, hiç kullanışlı değil.", "Dilin yok ama lore'un sağlam."],
    protest: ["Tarihin en uzun oturma eylemine devam.", "Pankart tutamadın. Duruşun aynı kaldı.", "Sisteme karşısın. Sistem bunu fark etmedi."],
    premium: ["Premium Taş alındı. Hiçbir şey değişmedi.", "Parlaklık +0. Dignity -1.", "Tebrikler, kozmetik olarak aynı kaldın."],
  };
  if (action === "premium") state.premium += 1;
  const pack = lines[action] ?? lines.move;
  addToast(pack[(state.actions + state.era) % pack.length]);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  const t = clock.elapsedTime;

  scene.background = new THREE.Color(scene.background ?? targetMood.bg).lerp(new THREE.Color(targetMood.bg), 0.012);
  if (!scene.fog) scene.fog = new THREE.Fog(targetMood.fog, targetMood.near, targetMood.far);
  scene.fog.color.lerp(new THREE.Color(targetMood.fog), 0.012);
  scene.fog.near += (targetMood.near - scene.fog.near) * 0.012;
  scene.fog.far += (targetMood.far - scene.fog.far) * 0.012;
  sun.color.lerp(new THREE.Color(targetMood.sun), 0.018);

  growables.forEach((item, index) => {
    const p = Math.max(0, Math.min(1, (performance.now() - item.start) / item.duration));
    item.mesh.scale.y = item.mesh.userData.finalScale.y * (p * p * (3 - 2 * p));
    if (p >= 1) growables.splice(index, 1);
  });

  movers.forEach((m, index) => {
    if (m.type === "person") {
      m.angle += m.speed * dt;
      m.mesh.position.x += Math.cos(m.angle * 2.4) * 0.007;
      m.mesh.position.z += Math.sin(m.angle * 2.1) * 0.007;
      m.mesh.position.y = m.mesh.userData.baseY + Math.sin(t * m.mesh.userData.speed) * 0.05;
    }
    if (m.type === "train") {
      m.mesh.position.x += m.speed;
      if (m.mesh.position.x > 62) m.mesh.position.x = -62;
    }
    if (m.type === "car" || m.type === "flyer") {
      m.mesh.userData.angle += m.speed * dt;
      const a = m.mesh.userData.angle;
      const r = m.mesh.userData.radius;
      m.mesh.position.x = Math.cos(a) * r;
      m.mesh.position.z = Math.sin(a) * r;
      m.mesh.position.y =
        m.type === "flyer" ? m.mesh.userData.y + Math.sin(t * 2 + r) * 1.3 : terrainHeight(m.mesh.position.x, m.mesh.position.z) + 0.6;
      m.mesh.rotation.y = -a;
    }
    if (m.type === "blast") {
      const p = (performance.now() - m.born) / 850;
      m.mesh.scale.setScalar(1 + p * 12);
      m.mesh.material.opacity = Math.max(0, 0.75 * (1 - p));
      m.light.intensity = Math.max(0, 45 * (1 - p));
      if (p >= 1) {
        transient.remove(m.mesh, m.light);
        movers.splice(index, 1);
      }
    }
  });

  particles.forEach((p, index) => {
    p.userData.float += dt;
    p.position.y += dt * 0.42;
    p.position.x += Math.sin(p.userData.float) * 0.01;
    p.scale.setScalar(1 + Math.sin(p.userData.float * 0.8 + index) * 0.18);
    if (p.position.y > 40) p.position.y -= 8;
  });

  meteors.forEach((m, index) => {
    m.position.add(m.userData.v);
    m.rotation.x += 0.08;
    m.rotation.y += 0.11;
    if (m.position.y < terrainHeight(m.position.x, m.position.z) + 1) {
      explodeAt(m.position.clone());
      transient.remove(m);
      meteors.splice(index, 1);
    }
  });

  if (state.rockIsFlying && rock) {
    rock.position.y += state.rockVelocity;
    state.rockVelocity -= 0.012;
    rock.rotation.x += 0.08;
    rock.rotation.z += 0.05;
    if (rock.position.y < 1.65) {
      rock.position.y = 1.65;
      state.rockVelocity *= -0.28;
    }
  }

  updateCamera();
  renderer.render(scene, camera);
}

function updateCamera() {
  state.cameraPhi = THREE.MathUtils.clamp(state.cameraPhi, 0.32, 1.45);
  state.cameraRadius = THREE.MathUtils.clamp(state.cameraRadius, 8, 76);
  const shake = state.shake;
  state.shake *= 0.91;
  const sx = (Math.random() - 0.5) * shake;
  const sy = (Math.random() - 0.5) * shake;
  const sz = (Math.random() - 0.5) * shake;
  const r = state.cameraRadius;
  camera.position.set(
    Math.sin(state.cameraPhi) * Math.sin(state.cameraTheta) * r + sx,
    Math.cos(state.cameraPhi) * r + 5 + sy,
    Math.sin(state.cameraPhi) * Math.cos(state.cameraTheta) * r + sz
  );
  camera.lookAt(rock?.position.x ?? 0, rock?.position.y ?? 1.2, rock?.position.z ?? 0);
}

function pointerDown(x, y) {
  state.dragging = true;
  state.lastX = x;
  state.lastY = y;
}

function pointerMove(x, y) {
  if (!state.dragging) return;
  state.cameraTheta -= (x - state.lastX) * 0.006;
  state.cameraPhi -= (y - state.lastY) * 0.004;
  state.lastX = x;
  state.lastY = y;
}

els.startBtn.addEventListener("click", startGame);
els.trailerBtn.addEventListener("click", () => els.realism.classList.remove("is-hidden"));
els.exitRealism.addEventListener("click", () => els.realism.classList.add("is-hidden"));
els.restartBtn.addEventListener("click", () => location.reload());
els.controls.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (button) handleAction(button.dataset.action);
});

els.canvas.addEventListener("pointerdown", (event) => pointerDown(event.clientX, event.clientY));
addEventListener("pointermove", (event) => pointerMove(event.clientX, event.clientY));
addEventListener("pointerup", () => {
  state.dragging = false;
});
addEventListener(
  "wheel",
  (event) => {
    state.cameraRadius += event.deltaY * 0.025;
  },
  { passive: true }
);
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

buildWild();
targetMood = moods.ancient;
animate();
