import * as THREE from "three";
import { InstancedMeshFactory } from "../../core/InstancedMeshFactory.js";
import { CustomParticle } from "../../vfx/CustomParticle.js";

export function seededRandom(seed = 1) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

export function terrainHeight(x, z, amplitude = 1) {
  const radialFlatten = THREE.MathUtils.smoothstep(Math.hypot(x, z), 5, 18);
  const broad = Math.sin(x * 0.055) * 0.7 + Math.cos(z * 0.047) * 0.55;
  const detail = Math.sin((x + z) * 0.11) * 0.22;
  return (broad + detail) * amplitude * radialFlatten - 0.35;
}

export function addTerrain(
  era,
  { color = 0x4b4937, size = 180, segments = 64, amplitude = 1, roughness = 0.96, tint = 0xffffff } = {},
) {
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  const positions = geometry.attributes.position;
  for (let index = 0; index < positions.count; index += 1) {
    positions.setZ(index, terrainHeight(positions.getX(index), -positions.getY(index), amplitude));
  }
  geometry.computeVertexNormals();
  const material = era.createMaterial({ color, roughness, metalness: 0 }, { tint, tintStrength: 0.08 });
  const terrain = new THREE.Mesh(geometry, material);
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = true;
  terrain.name = "ProceduralTerrain";
  era.add(terrain);
  return terrain;
}

export function addSkyLight(era, { sky = 0xb8d2d2, ground = 0x2a241d, intensity = 1.3 } = {}) {
  const light = new THREE.HemisphereLight(sky, ground, intensity);
  light.name = "EraSkyLight";
  era.add(light);
  return light;
}

export function addSun(
  era,
  { color = 0xffe2ae, intensity = 4, position = [-35, 48, 22], shadowSize = 42 } = {},
) {
  const light = new THREE.DirectionalLight(color, intensity);
  light.position.fromArray(position);
  light.castShadow = true;
  light.shadow.mapSize.set(era.context.engine.quality === "ultra" ? 2048 : 1024, era.context.engine.quality === "ultra" ? 2048 : 1024);
  light.shadow.camera.left = -shadowSize;
  light.shadow.camera.right = shadowSize;
  light.shadow.camera.top = shadowSize;
  light.shadow.camera.bottom = -shadowSize;
  light.shadow.camera.near = 1;
  light.shadow.camera.far = 150;
  light.shadow.bias = -0.0004;
  light.target.position.set(0, 0, 0);
  era.add(light, light.target);
  return light;
}

export function addBox(
  era,
  { size = [1, 1, 1], position = [0, 0, 0], rotation = [0, 0, 0], color = 0x888888, material = null, name = "Box", ...materialOptions } = {},
) {
  const geometry = new THREE.BoxGeometry(...size);
  const meshMaterial = material ?? era.createMaterial({ color, roughness: 0.82, ...materialOptions });
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.position.fromArray(position);
  mesh.rotation.fromArray([...rotation, "XYZ"]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  era.add(mesh);
  return mesh;
}

export function addCylinder(
  era,
  { radiusTop = 1, radiusBottom = 1, height = 2, segments = 16, position = [0, 1, 0], rotation = [0, 0, 0], color = 0x777777, material = null, name = "Cylinder" } = {},
) {
  const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);
  const mesh = new THREE.Mesh(geometry, material ?? era.createMaterial({ color, roughness: 0.84 }));
  mesh.position.fromArray(position);
  mesh.rotation.fromArray([...rotation, "XYZ"]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  era.add(mesh);
  return mesh;
}

export function addInstancedBoxes(era, { transforms, color, roughness = 0.86, name = "InstancedBoxes" }) {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = era.createMaterial({ color, roughness, metalness: 0.02 });
  const mesh = InstancedMeshFactory.create({ geometry, material, transforms, name });
  era.add(mesh);
  return mesh;
}

export function addForest(
  era,
  { count = 90, seed = 1, radius = 72, trunkColor = 0x463522, crownColor = 0x24442e, amplitude = 1, windStrength = 0.035 } = {},
) {
  const random = seededRandom(seed);
  const trunks = [];
  const crowns = [];
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const distance = 14 + Math.sqrt(random()) * (radius - 14);
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    const height = 3.5 + random() * 5.5;
    const y = terrainHeight(x, z, amplitude);
    trunks.push({ position: [x, y + height * 0.32, z], rotation: [0, random() * Math.PI, 0], scale: [0.45, height * 0.64, 0.45] });
    crowns.push({ position: [x, y + height * 0.86, z], rotation: [0, random() * Math.PI, 0], scale: [2 + random(), height * 0.72, 2 + random()] });
  }

  const trunkMesh = InstancedMeshFactory.create({
    geometry: new THREE.CylinderGeometry(0.5, 0.7, 1, 8),
    material: era.createMaterial({ color: trunkColor, roughness: 1 }),
    transforms: trunks,
    name: "InstancedForestTrunks",
  });
  const crownMesh = InstancedMeshFactory.create({
    geometry: new THREE.ConeGeometry(0.8, 1, 9),
    material: era.createMaterial({ color: crownColor, roughness: 0.95 }, { windStrength }),
    transforms: crowns,
    name: "InstancedForestCrowns",
  });
  era.add(trunkMesh, crownMesh);
  return [trunkMesh, crownMesh];
}

export function addPeople(
  era,
  { count = 28, seed = 1, radius = 24, color = 0x9b6c4b, center = [0, 0, 0], amplitude = 1 } = {},
) {
  const random = seededRandom(seed);
  const transforms = [];
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const distance = 7 + random() * radius;
    const x = center[0] + Math.cos(angle) * distance;
    const z = center[2] + Math.sin(angle) * distance;
    transforms.push({
      position: [x, terrainHeight(x, z, amplitude) + 0.82, z],
      rotation: [0, -angle + (random() - 0.5), 0],
      scale: [0.42, 1.45 + random() * 0.28, 0.42],
      color: new THREE.Color(color).offsetHSL((random() - 0.5) * 0.04, 0, (random() - 0.5) * 0.1),
    });
  }
  const mesh = InstancedMeshFactory.create({
    geometry: new THREE.CapsuleGeometry(0.48, 0.9, 3, 7),
    material: era.createMaterial({ color, roughness: 0.92 }),
    transforms,
    name: "InstancedPeople",
  });
  era.add(mesh);
  return mesh;
}

export function addRocks(era, { count = 45, seed = 1, radius = 75, color = 0x5d594e, amplitude = 1 } = {}) {
  const random = seededRandom(seed);
  const transforms = [];
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const distance = 10 + Math.sqrt(random()) * radius;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    const scale = 0.5 + random() * 2.4;
    transforms.push({
      position: [x, terrainHeight(x, z, amplitude) + scale * 0.35, z],
      rotation: [random(), random() * Math.PI, random()],
      scale: [scale, scale * (0.55 + random() * 0.35), scale * (0.8 + random() * 0.5)],
    });
  }
  const mesh = InstancedMeshFactory.create({
    geometry: new THREE.DodecahedronGeometry(0.8, 0),
    material: era.createMaterial({ color, roughness: 0.96 }),
    transforms,
    name: "InstancedRocks",
  });
  era.add(mesh);
  return mesh;
}

export function addCampfire(era, { position = [0, 0, 0], intensity = 22, color = 0xff7424 } = {}) {
  const group = new THREE.Group();
  group.position.fromArray(position);
  group.name = "Campfire";
  const logMaterial = era.createMaterial({ color: 0x3b2114, roughness: 0.96 });
  for (let index = 0; index < 3; index += 1) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.2, 8), logMaterial);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = (index / 3) * Math.PI;
    log.position.y = 0.22;
    log.castShadow = true;
    group.add(log);
  }
  const light = new THREE.PointLight(color, intensity, 25, 2);
  light.position.y = 1.4;
  light.castShadow = era.context.engine.quality !== "performance";
  group.add(light);
  era.add(group);

  const particles = new CustomParticle({
    count: era.context.engine.quality === "performance" ? 36 : 72,
    color,
    size: 8,
    gravity: [0, 0.8, 0],
    spawnParticle: (particle) => {
      particle.position.set(position[0] + (Math.random() - 0.5) * 0.7, position[1] + 0.35, position[2] + (Math.random() - 0.5) * 0.7);
      particle.velocity.set((Math.random() - 0.5) * 0.45, 0.8 + Math.random() * 1.5, (Math.random() - 0.5) * 0.45);
      particle.life = 0.45 + Math.random() * 0.9;
    },
  });
  era.add(particles);
  era.registerSystem(particles);
  era.registerSystem((_deltaTime, elapsedTime) => {
    light.intensity = intensity * (0.82 + Math.sin(elapsedTime * 13.2) * 0.09 + Math.sin(elapsedTime * 7.1) * 0.08);
  });
  return group;
}

export function addSmoke(
  era,
  { position = [0, 0, 0], count = 90, color = 0x4c4b48, spread = 1.2, rise = 1.5 } = {},
) {
  const smoke = new CustomParticle({
    blending: THREE.NormalBlending,
    color,
    count: era.context.engine.quality === "performance" ? Math.ceil(count * 0.5) : count,
    gravity: [0, 0.05, 0],
    size: 22,
    spawnParticle: (particle) => {
      particle.position.set(
        position[0] + (Math.random() - 0.5) * spread,
        position[1],
        position[2] + (Math.random() - 0.5) * spread,
      );
      particle.velocity.set((Math.random() - 0.5) * 0.4, rise * (0.6 + Math.random() * 0.8), (Math.random() - 0.5) * 0.4);
      particle.life = 3 + Math.random() * 4;
      particle.size = 14 + Math.random() * 24;
    },
  });
  era.add(smoke);
  era.registerSystem(smoke);
  return smoke;
}

export function addRoad(era, { width = 6, length = 120, position = [0, 0, 0], rotation = 0, color = 0x3a3832 } = {}) {
  const material = era.createMaterial({ color, roughness: 0.98 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(width, length), material);
  road.position.fromArray(position);
  road.position.y += 0.03;
  road.rotation.set(-Math.PI / 2, 0, rotation);
  road.receiveShadow = true;
  era.add(road);
  return road;
}

export function addWater(era, { size = [22, 100], position = [0, -0.1, 0], color = 0x416f78 } = {}) {
  const material = era.createMaterial(
    { color, roughness: 0.18, metalness: 0.08, transparent: true, opacity: 0.82, physical: true, transmission: 0.08 },
    { tint: 0x8fd4dc, tintStrength: 0.15, windStrength: 0.025 },
  );
  const water = new THREE.Mesh(new THREE.PlaneGeometry(...size, 24, 24), material);
  water.position.fromArray(position);
  water.rotation.x = -Math.PI / 2;
  era.add(water);
  return water;
}
