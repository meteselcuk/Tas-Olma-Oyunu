import * as THREE from "three";
import { PARTICLE_FRAGMENT_SHADER, PARTICLE_VERTEX_SHADER } from "./Shaders.js";

export class CustomParticle extends THREE.Points {
  constructor({
    count = 128,
    color = 0xffffff,
    size = 10,
    blending = THREE.AdditiveBlending,
    gravity = [0, 0, 0],
    spawnParticle,
  } = {}) {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    const material = new THREE.ShaderMaterial({
      blending,
      depthWrite: false,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: 1 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
    });
    super(geometry, material);

    this.count = count;
    this.spawnParticle = spawnParticle;
    this.velocities = Array.from({ length: count }, () => new THREE.Vector3());
    this.ages = new Float32Array(count);
    this.lifetimes = new Float32Array(count);
    this.baseSize = size;
    this.gravity = new THREE.Vector3().fromArray(gravity);
    this.frustumCulled = false;
    this.name = "CustomParticleSystem";

    for (let index = 0; index < count; index += 1) this.#spawn(index, true);
  }

  update(deltaTime) {
    const positions = this.geometry.attributes.position.array;
    const alphas = this.geometry.attributes.aAlpha.array;
    for (let index = 0; index < this.count; index += 1) {
      this.ages[index] += deltaTime;
      if (this.ages[index] >= this.lifetimes[index]) {
        this.#spawn(index, false);
        continue;
      }

      const velocity = this.velocities[index];
      velocity.addScaledVector(this.gravity, deltaTime);
      const offset = index * 3;
      positions[offset] += velocity.x * deltaTime;
      positions[offset + 1] += velocity.y * deltaTime;
      positions[offset + 2] += velocity.z * deltaTime;
      const life = this.ages[index] / this.lifetimes[index];
      alphas[index] = Math.sin(Math.PI * Math.min(life, 1));
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aAlpha.needsUpdate = true;
  }

  setOpacity(opacity) {
    this.material.uniforms.uOpacity.value = opacity;
  }

  #spawn(index, stagger) {
    const position = new THREE.Vector3();
    const velocity = this.velocities[index];
    velocity.set(0, 0.5, 0);
    const particle = {
      index,
      life: 1 + Math.random(),
      position,
      size: this.baseSize * (0.65 + Math.random() * 0.7),
      velocity,
    };
    this.spawnParticle?.(particle);
    this.lifetimes[index] = Math.max(particle.life, 0.05);
    this.ages[index] = stagger ? Math.random() * this.lifetimes[index] : 0;
    const offset = index * 3;
    const positions = this.geometry.attributes.position.array;
    positions[offset] = particle.position.x;
    positions[offset + 1] = particle.position.y;
    positions[offset + 2] = particle.position.z;
    this.geometry.attributes.aSize.array[index] = particle.size;
    this.geometry.attributes.aAlpha.array[index] = 0;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
