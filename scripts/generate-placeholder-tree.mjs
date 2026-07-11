// Generates a low-poly placeholder tree at public/assets/models/tree.glb.
// Trunk + branch + 3 foliage blobs, ~6m tall, sitting on y=0.
import * as THREE from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const outputPath = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "assets", "models", "tree.glb");

// Minimal FileReader polyfill for GLTFExporter's binary path.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
      this.onload?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buffer).toString("base64")}`;
      this.onloadend?.();
      this.onload?.();
    });
  }
};

const tree = new THREE.Group();
tree.name = "Tree";

const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x5a4128, roughness: 0.95, metalness: 0 });
trunkMaterial.name = "TrunkBark";
const crownMaterial = new THREE.MeshStandardMaterial({ color: 0x2e5d34, roughness: 0.9, metalness: 0, flatShading: true });
crownMaterial.name = "CrownLeaves";

const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 3.4, 7, 1), trunkMaterial);
trunk.name = "Trunk";
trunk.position.y = 1.7;
tree.add(trunk);

const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 1.5, 5, 1), trunkMaterial);
branch.name = "Branch";
branch.position.set(0.42, 2.9, 0.1);
branch.rotation.z = -0.85;
tree.add(branch);

function jitter(geometry, amount, seed) {
  const positions = geometry.attributes.position;
  for (let index = 0; index < positions.count; index += 1) {
    const wobble = 1 + Math.sin(index * 12.9898 + seed) * amount;
    positions.setXYZ(index, positions.getX(index) * wobble, positions.getY(index) * wobble, positions.getZ(index) * wobble);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const crowns = [
  { position: [0, 4.6, 0], radius: 1.55, seed: 1 },
  { position: [1.05, 3.75, 0.35], radius: 1.05, seed: 7 },
  { position: [-0.8, 3.9, -0.45], radius: 0.95, seed: 13 },
];
crowns.forEach(({ position, radius, seed }, index) => {
  const crown = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(radius, 1), 0.12, seed), crownMaterial);
  crown.name = `Crown${index}`;
  crown.position.fromArray(position);
  crown.scale.y = 0.85;
  tree.add(crown);
});

const exporter = new GLTFExporter();
exporter.parse(
  tree,
  (result) => {
    writeFileSync(outputPath, Buffer.from(result));
    console.log("tree.glb yazıldı:", result.byteLength, "bayt");
  },
  (error) => {
    console.error(error);
    process.exit(1);
  },
  { binary: true },
);
