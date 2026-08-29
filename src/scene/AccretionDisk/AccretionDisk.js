// src/scene/AccretionDisk/AccretionDisk.js
// A broad, turbulent accretion flow with radial temperature and depth variation.

import * as THREE from 'three';

const MAX_FBM_OCTAVES = 4;
const QUALITY = Object.freeze({
  high: { octaves: 4, segments: 144, motion: 1, opacity: 0.92 },
  medium: { octaves: 2, segments: 104, motion: 0.7, opacity: 0.82 },
  low: { octaves: 1, segments: 72, motion: 0.35, opacity: 0.84 },
});

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uMotionScale;
  varying vec2 vPolarUv;
  varying vec3 vObjectPosition;

  void main() {
    vPolarUv = uv;
    float angle = uv.x * 6.28318530718;
    float radial = uv.y;
    float flow = uTime * uMotionScale;

    // Several low-frequency waves give the sheet physical thickness without
    // rotating it like a rigid logo. The edges taper to a calmer silhouette.
    float edgeTaper = sin(radial * 3.14159265359);
    float warp = sin(angle * 3.0 - flow * 0.34 + radial * 8.0) * 0.045;
    warp += sin(angle * 7.0 + flow * 0.21 - radial * 13.0) * 0.018;
    warp *= edgeTaper;

    vec3 displaced = position;
    displaced.z += warp;
    vObjectPosition = displaced;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform int uFbmOctaves;
  uniform float uMotionScale;
  uniform float uOpacity;
  varying vec2 vPolarUv;
  varying vec3 vObjectPosition;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float valueNoise(vec2 p) {
    vec2 cell = floor(p);
    vec2 local = fract(p);
    vec2 blend = local * local * (3.0 - 2.0 * local);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x),
      blend.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int octave = 0; octave < ${MAX_FBM_OCTAVES}; octave++) {
      if (octave < uFbmOctaves) {
        value += amplitude * valueNoise(p);
      }
      p = p * 2.03 + vec2(17.17, 9.31);
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    float radial = clamp(vPolarUv.y, 0.0, 1.0);
    float angle = vPolarUv.x * 6.28318530718;
    float differentialSpeed = mix(1.15, 0.24, pow(radial, 0.72));
    float flow = uTime * uMotionScale * differentialSpeed;

    // Circular coordinates keep procedural detail continuous across the UV seam.
    vec2 orbit = vec2(cos(angle - flow), sin(angle - flow));
    vec2 orbitCounter = vec2(cos(angle * 2.0 + flow * 0.37), sin(angle * 2.0 + flow * 0.37));
    float broadClouds = fbm(orbit * mix(2.2, 5.4, radial) + radial * 7.0);
    float fineFilaments = fbm(orbitCounter * 4.8 + orbit * 2.1 + radial * 15.0);

    // Wide overlapping lanes read as turbulent gas, not a geometrically perfect ring.
    float spiralA = sin(radial * 44.0 - angle * 6.0 + broadClouds * 7.0 - flow * 1.1);
    float spiralB = sin(radial * 91.0 + angle * 11.0 - fineFilaments * 8.0 + flow * 0.45);
    float lanes = 0.48 + 0.31 * spiralA + 0.17 * spiralB;
    float clumps = smoothstep(0.2, 0.88, broadClouds * 0.74 + fineFilaments * 0.46);

    float innerFade = smoothstep(0.0, 0.07, radial);
    float outerFade = 1.0 - smoothstep(0.66, 1.0, radial);
    float density = innerFade * outerFade;
    density *= mix(0.22, 1.0, clumps) * clamp(lanes, 0.12, 1.0);

    // Break up the outer boundary so the silhouette never reads as a perfect torus.
    float raggedEdge = smoothstep(0.42 + broadClouds * 0.2, 0.98, radial);
    density *= mix(1.0, 0.16 + fineFilaments * 0.5, raggedEdge);

    // Temperature falls rapidly with radius. Sparse hot filaments survive farther out.
    vec3 whiteHot = vec3(1.42, 1.18, 0.76);
    vec3 amber = vec3(1.05, 0.34, 0.055);
    vec3 ember = vec3(0.34, 0.045, 0.012);
    vec3 temperature = mix(whiteHot, amber, smoothstep(0.02, 0.42, radial));
    temperature = mix(temperature, ember, smoothstep(0.42, 1.0, radial));
    temperature += vec3(0.3, 0.11, 0.015) * fineFilaments * (1.0 - radial);

    // Slight near/far asymmetry adds a depth cue while remaining restrained.
    float depthBias = 0.84 + 0.16 * smoothstep(-0.12, 0.12, vObjectPosition.y);
    density *= depthBias;

    float alpha = density * uOpacity;
    if (alpha < 0.012) discard;
    gl_FragColor = vec4(temperature * density, alpha);
  }
`;

function detectReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function tierFromOctaves(octaves) {
  if (octaves <= 1) return 'low';
  if (octaves <= 2) return 'medium';
  return 'high';
}

function normaliseTier(tier) {
  return QUALITY[tier] ? tier : 'high';
}

function buildAnnulus(innerRadius, outerRadius, radialSegments, angularSegments) {
  const geometry = new THREE.BufferGeometry();
  const verticesPerRow = angularSegments + 1;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let row = 0; row <= radialSegments; row++) {
    const radial = row / radialSegments;
    const radius = THREE.MathUtils.lerp(innerRadius, outerRadius, radial);
    for (let column = 0; column <= angularSegments; column++) {
      const angular = column / angularSegments;
      const theta = angular * Math.PI * 2;
      positions.push(Math.cos(theta) * radius, Math.sin(theta) * radius, 0);
      uvs.push(angular, radial);
    }
  }

  for (let row = 0; row < radialSegments; row++) {
    for (let column = 0; column < angularSegments; column++) {
      const current = row * verticesPerRow + column;
      const nextRow = current + verticesPerRow;
      indices.push(current, nextRow, current + 1, current + 1, nextRow, nextRow + 1);
    }
  }

  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();
  return geometry;
}

export class AccretionDisk extends THREE.Object3D {
  constructor({
    fbmOctaves = 4,
    quality = tierFromOctaves(fbmOctaves),
    reducedMotion = detectReducedMotion(),
    innerRadius = 1.03,
    outerRadius = 4.35,
  } = {}) {
    super();

    this.quality = normaliseTier(quality);
    this.reducedMotion = Boolean(reducedMotion);
    const settings = QUALITY[this.quality];
    const octaves = THREE.MathUtils.clamp(Math.round(fbmOctaves), 1, MAX_FBM_OCTAVES);
    const radialSegments = Math.max(32, Math.floor(settings.segments * 0.52));
    const geometry = buildAnnulus(innerRadius, outerRadius, radialSegments, settings.segments);

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uFbmOctaves: { value: octaves },
        uMotionScale: { value: this.reducedMotion ? 0.06 : settings.motion },
        uOpacity: { value: settings.opacity },
      },
      transparent: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
      toneMapped: true,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = 'accretion-flow';
    this.mesh.renderOrder = 2;
    this.add(this.mesh);
  }

  update(deltaTime = 1 / 60) {
    const dt = Math.min(Math.max(Number(deltaTime) || 0, 0), 0.1);
    this.mesh.material.uniforms.uTime.value += dt;
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    const settings = QUALITY[this.quality];
    this.mesh.material.uniforms.uMotionScale.value = this.reducedMotion
      ? 0.06
      : settings.motion;
  }

  /** Runtime tier changes avoid rebuilding buffers; octave/animation cost still adapts. */
  setQuality(tier) {
    this.quality = normaliseTier(tier);
    const settings = QUALITY[this.quality];
    this.mesh.material.uniforms.uFbmOctaves.value = settings.octaves;
    this.mesh.material.uniforms.uMotionScale.value = this.reducedMotion
      ? 0.06
      : settings.motion;
    this.mesh.material.uniforms.uOpacity.value = settings.opacity;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
