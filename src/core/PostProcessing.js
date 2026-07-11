import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const QUALITY_PROFILES = {
  performance: { ao: false, bloom: true, dof: false },
  high: { ao: true, bloom: true, dof: true },
  ultra: { ao: true, bloom: true, dof: true },
};

export class PostProcessing {
  constructor({ renderer, scene, camera, quality = "high" }) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.quality = QUALITY_PROFILES[quality] ? quality : "high";
    this.profile = QUALITY_PROFILES[this.quality];

    const size = renderer.getSize(new THREE.Vector2());
    this.composer = new EffectComposer(renderer);
    this.renderPass = new RenderPass(scene, camera);
    this.gtaoPass = new GTAOPass(scene, camera, size.x, size.y);
    this.gtaoPass.output = GTAOPass.OUTPUT.Default;
    this.gtaoPass.blendIntensity = this.quality === "ultra" ? 0.95 : 0.72;

    this.bloomPass = new UnrealBloomPass(size, 0.28, 0.45, 0.9);
    this.dofPass = new BokehPass(scene, camera, {
      focus: 18,
      aperture: 0.00008,
      maxblur: 0.006,
    });
    this.outputPass = new OutputPass();

    this.gtaoPass.enabled = this.profile.ao;
    this.bloomPass.enabled = this.profile.bloom;
    this.dofPass.enabled = this.profile.dof;

    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.gtaoPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.dofPass);
    this.composer.addPass(this.outputPass);
  }

  setPreset(preset = {}) {
    this.bloomPass.enabled = this.profile.bloom && preset.bloom !== false;
    this.bloomPass.strength = preset.bloomStrength ?? 0.28;
    this.bloomPass.radius = preset.bloomRadius ?? 0.45;
    this.bloomPass.threshold = preset.bloomThreshold ?? 0.9;

    this.dofPass.enabled = this.profile.dof && preset.dof !== false;
    const uniforms = this.dofPass.materialBokeh.uniforms;
    uniforms.focus.value = preset.focus ?? 18;
    uniforms.aperture.value = preset.aperture ?? 0.00008;
    uniforms.maxblur.value = preset.maxBlur ?? 0.006;

    this.gtaoPass.enabled = this.profile.ao && preset.ao !== false;
    this.gtaoPass.blendIntensity = preset.aoIntensity ?? (this.quality === "ultra" ? 0.95 : 0.72);
  }

  setSize(width, height) {
    this.composer.setSize(width, height);
  }

  render(deltaTime) {
    this.composer.render(deltaTime);
  }

  dispose() {
    [this.gtaoPass, this.bloomPass, this.dofPass, this.outputPass, this.composer].forEach((item) => {
      item?.dispose?.();
    });
  }
}
