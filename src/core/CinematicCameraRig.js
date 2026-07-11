import * as THREE from "three";

export class CinematicCameraRig {
  constructor(camera, canvas) {
    this.camera = camera;
    this.canvas = canvas;
    this.enabled = true;
    this.dragging = false;
    this.pointer = { x: 0, y: 0 };
    this.current = { radius: 20, polar: 1.02, azimuth: 0.55 };
    this.target = { ...this.current };
    this.lookAt = new THREE.Vector3(0, 1.2, 0);
    this.targetLookAt = this.lookAt.clone();
    this.autoOrbitSpeed = 0.025;
    this.shakeStrength = 0;

    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handleWheel = this.handleWheel.bind(this);

    canvas.addEventListener("pointerdown", this.handlePointerDown);
    window.addEventListener("pointermove", this.handlePointerMove);
    window.addEventListener("pointerup", this.handlePointerUp);
    canvas.addEventListener("wheel", this.handleWheel, { passive: false });
  }

  setPreset(preset = {}, immediate = false) {
    this.target.radius = preset.radius ?? this.target.radius;
    this.target.polar = preset.polar ?? this.target.polar;
    this.target.azimuth = preset.azimuth ?? this.target.azimuth;
    if (preset.lookAt) this.targetLookAt.fromArray(preset.lookAt);
    if (preset.autoOrbitSpeed !== undefined) this.autoOrbitSpeed = preset.autoOrbitSpeed;

    if (immediate) {
      Object.assign(this.current, this.target);
      this.lookAt.copy(this.targetLookAt);
    }
  }

  addShake(strength) {
    this.shakeStrength = Math.max(this.shakeStrength, strength);
  }

  update(deltaTime, elapsedTime) {
    const damping = 1 - Math.exp(-deltaTime * 3.8);
    this.current.radius = THREE.MathUtils.lerp(this.current.radius, this.target.radius, damping);
    this.current.polar = THREE.MathUtils.lerp(this.current.polar, this.target.polar, damping);
    this.current.azimuth = THREE.MathUtils.lerp(this.current.azimuth, this.target.azimuth, damping);
    this.lookAt.lerp(this.targetLookAt, damping);

    if (!this.dragging) this.current.azimuth += this.autoOrbitSpeed * deltaTime;

    const radius = THREE.MathUtils.clamp(this.current.radius, 7, 90);
    const polar = THREE.MathUtils.clamp(this.current.polar, 0.24, 1.47);
    const shake = this.shakeStrength;
    this.shakeStrength *= Math.exp(-deltaTime * 6.5);

    this.camera.position.set(
      Math.sin(polar) * Math.sin(this.current.azimuth) * radius,
      Math.cos(polar) * radius + this.lookAt.y,
      Math.sin(polar) * Math.cos(this.current.azimuth) * radius,
    );
    if (shake > 0.001) {
      this.camera.position.add(
        new THREE.Vector3(
          (Math.random() - 0.5) * shake,
          (Math.random() - 0.5) * shake,
          (Math.random() - 0.5) * shake,
        ),
      );
    }
    this.camera.lookAt(this.lookAt);
    this.camera.userData.elapsedTime = elapsedTime;
  }

  handlePointerDown(event) {
    if (!this.enabled || event.button !== 0) return;
    this.dragging = true;
    this.pointer.x = event.clientX;
    this.pointer.y = event.clientY;
    this.canvas.setPointerCapture?.(event.pointerId);
  }

  handlePointerMove(event) {
    if (!this.dragging || !this.enabled) return;
    const deltaX = event.clientX - this.pointer.x;
    const deltaY = event.clientY - this.pointer.y;
    this.target.azimuth -= deltaX * 0.006;
    this.target.polar = THREE.MathUtils.clamp(this.target.polar - deltaY * 0.004, 0.24, 1.47);
    this.pointer.x = event.clientX;
    this.pointer.y = event.clientY;
  }

  handlePointerUp() {
    this.dragging = false;
  }

  handleWheel(event) {
    if (!this.enabled) return;
    event.preventDefault();
    this.target.radius = THREE.MathUtils.clamp(this.target.radius + event.deltaY * 0.018, 7, 90);
  }

  destroy() {
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("pointerup", this.handlePointerUp);
    this.canvas.removeEventListener("wheel", this.handleWheel);
  }
}
