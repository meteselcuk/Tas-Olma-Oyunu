import * as THREE from "three";

// TODO: MANUEL MÜDAHALE - Aşağıdaki GLSL bloklarını dönem bazlı özel shader kodlarınızla genişletin.
export const MANUAL_VERTEX_CHUNK = /* glsl */ `
  uniform float uEraTime;
  uniform float uWindStrength;
`;

// TODO: MANUEL MÜDAHALE - Renk ayrıştırma, ıslaklık veya kir katmanlarını burada ekleyin.
export const MANUAL_FRAGMENT_CHUNK = /* glsl */ `
  uniform vec3 uEraTint;
  uniform float uEraTintStrength;
`;

export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = min(aSize * uPixelRatio * (120.0 / max(-viewPosition.z, 0.1)), 96.0);
    vAlpha = aAlpha;
  }
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float distanceFromCenter = distance(gl_PointCoord, vec2(0.5));
    float softDisc = 1.0 - smoothstep(0.18, 0.5, distanceFromCenter);
    if (softDisc <= 0.01) discard;
    gl_FragColor = vec4(uColor, softDisc * vAlpha * uOpacity);
  }
`;

export function applyManualShader(
  material,
  { tint = 0xffffff, tintStrength = 0, windStrength = 0 } = {},
) {
  const previousCompile = material.onBeforeCompile;
  const state = {
    shader: null,
    tint: new THREE.Color(tint),
    tintStrength,
    time: 0,
    windStrength,
  };
  material.userData.manualShader = state;

  material.onBeforeCompile = (shader, renderer) => {
    previousCompile?.(shader, renderer);
    shader.uniforms.uEraTime = { value: state.time };
    shader.uniforms.uWindStrength = { value: state.windStrength };
    shader.uniforms.uEraTint = { value: state.tint };
    shader.uniforms.uEraTintStrength = { value: state.tintStrength };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${MANUAL_VERTEX_CHUNK}`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         float manualWind = sin(position.y * 1.71 + uEraTime * 1.35) * uWindStrength;
         transformed.x += manualWind;
         transformed.z += manualWind * 0.35;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${MANUAL_FRAGMENT_CHUNK}`)
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight = mix(outgoingLight, outgoingLight * uEraTint, uEraTintStrength);
         #include <opaque_fragment>`,
      );
    state.shader = shader;
  };

  material.customProgramCacheKey = () => `manual-era-shader:${windStrength}:${tint}:${tintStrength}`;
  material.needsUpdate = true;
  return material;
}

export function updateManualShader(material, elapsedTime) {
  const state = material?.userData?.manualShader;
  if (!state) return;
  state.time = elapsedTime;
  if (state.shader) state.shader.uniforms.uEraTime.value = elapsedTime;
}
