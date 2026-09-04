// src/scene/AccretionDisk/AccretionDisk.js
// A broad, turbulent accretion flow with radial temperature and depth variation.

import * as THREE from 'three';

const MAX_FBM_OCTAVES = 5;
const QUALITY = Object.freeze({
  high: { octaves: 5, segments: 144, motion: 1, opacity: 0.9 },
  medium: { octaves: 3, segments: 104, motion: 0.7, opacity: 0.82 },
  low: { octaves: 1, segments: 72, motion: 0.35, opacity: 0.84 },
});

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uMotionScale;
  varying vec2 vPolarUv;
  varying vec3 vObjectPosition;
  varying vec3 vViewDirection;
  varying vec3 vViewTangent;

  void main() {
    vPolarUv = uv;
    float angle = uv.x * 6.28318530718;
    float radial = uv.y;
    float flow = uTime * uMotionScale;

    // Uneven vertical displacement and radial jitter give the flow thickness
    // without rotating the entire disk like a rigid object.
    float edgeTaper = sin(radial * 3.14159265359);
    float warp = sin(angle * 3.0 - flow * 0.34 + radial * 8.0) * 0.068;
    warp += sin(angle * 7.0 + flow * 0.21 - radial * 13.0) * 0.032;
    warp += sin(angle * 13.0 - flow * 0.13 + radial * 21.0) * 0.014;
    warp *= edgeTaper;

    vec3 displaced = position;
    displaced.z += warp;
    displaced.xy *= 1.0 + edgeTaper * (
      sin(angle * 5.0 + radial * 17.0 - flow * 0.22) * 0.012
      + sin(angle * 11.0 - radial * 9.0 + flow * 0.15) * 0.006
    );
    vObjectPosition = displaced;
    vec4 viewPosition = modelViewMatrix * vec4(displaced, 1.0);
    vec3 orbitTangent = vec3(-sin(angle), cos(angle), 0.0);
    vViewDirection = normalize(-viewPosition.xyz);
    vViewTangent = normalize(normalMatrix * orbitTangent);
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform int uFbmOctaves;
  uniform float uMotionScale;
  uniform float uOpacity;
  varying vec2 vPolarUv;
  varying vec3 vObjectPosition;
  varying vec3 vViewDirection;
  varying vec3 vViewTangent;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float valueNoise(vec2 p) {
    vec2 cell = floor(p);
    vec2 local = fract(p);
    vec2 blend = local * local * local * (local * (local * 6.0 - 15.0) + 10.0);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x),
      blend.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 octaveRotation = mat2(0.8, -0.6, 0.6, 0.8);
    for (int octave = 0; octave < ${MAX_FBM_OCTAVES}; octave++) {
      if (octave < uFbmOctaves) {
        value += amplitude * valueNoise(p);
      }
      p = octaveRotation * p * 2.03 + vec2(17.17, 9.31);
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
    vec2 counterFlow = vec2(cos(angle * 2.0 + flow * 0.31), sin(angle * 2.0 + flow * 0.31));
    float broadClouds = fbm(orbit * mix(2.1, 5.2, radial) + counterFlow * 0.65 + radial * 6.0);
    vec2 domainWarp = orbit + counterFlow * (broadClouds - 0.5) * 0.9;
    float fineFilaments = fbm(domainWarp * 7.4 + orbit * 3.1 + radial * 19.0 - flow * 0.16);
    float ridgedFilaments = 1.0 - abs(fineFilaments * 2.0 - 1.0);

    // Strong domain warping prevents the radial oscillations from resolving as
    // evenly spaced concentric grooves. The two lanes use different pitch and width.
    float irregularRadial = radial
      + (broadClouds - 0.5) * 0.145
      + (fineFilaments - 0.5) * 0.045;
    float spiralA = 0.5 + 0.5 * sin(
      irregularRadial * (31.0 + broadClouds * 13.0)
      - angle * (4.0 + broadClouds * 2.4)
      - flow * 0.9
    );
    float spiralB = 0.5 + 0.5 * sin(
      irregularRadial * (57.0 + fineFilaments * 17.0)
      + angle * 7.0
      + flow * 0.38
    );
    float laneWidth = mix(0.38, 0.72, broadClouds);
    float laneA = smoothstep(1.0 - laneWidth, 0.96, spiralA);
    float laneB = smoothstep(0.66, 0.96, spiralB) * 0.58;
    float lanes = mix(0.14, 1.0, max(laneA, laneB));
    float clumps = smoothstep(0.28, 0.82, broadClouds * 0.62 + ridgedFilaments * 0.5);

    float innerFade = smoothstep(0.0, 0.035, radial);
    float outerBoundary = 0.72 + (broadClouds - 0.5) * 0.24 + (fineFilaments - 0.5) * 0.1;
    float outerFade = 1.0 - smoothstep(outerBoundary, outerBoundary + 0.2, radial);
    float density = innerFade * outerFade;
    density *= mix(0.16, 1.0, clumps) * lanes;

    // Sparse, high-frequency wisps break up both the body and outer silhouette.
    float wisps = smoothstep(0.42, 0.83, ridgedFilaments * 0.74 + broadClouds * 0.38);
    density *= mix(0.28, 1.0, wisps);
    float raggedEdge = smoothstep(0.48 + broadClouds * 0.18, 0.98, radial);
    density *= mix(1.0, 0.12 + fineFilaments * 0.58, raggedEdge);

    // The inner heat spreads into the body before cooling to a faint rust fringe.
    float hotBand = exp(-pow((radial - 0.075) / 0.16, 2.0));
    float heat = pow(1.0 - radial, 2.2);
    vec3 blueWhite = vec3(1.38, 1.5, 1.7);
    vec3 warmWhite = vec3(1.16, 1.0, 0.72);
    vec3 amber = vec3(1.04, 0.58, 0.14);
    vec3 ember = vec3(0.3, 0.075, 0.012);
    vec3 temperature = mix(ember, amber, smoothstep(0.0, 0.42, heat));
    temperature = mix(temperature, warmWhite, smoothstep(0.28, 0.76, heat));
    temperature = mix(temperature, blueWhite, hotBand * 0.9);
    temperature += vec3(0.2, 0.1, 0.018) * ridgedFilaments * (1.0 - radial);

    // Camera-relative tangential velocity supplies the recognizable Doppler split:
    // the approaching flow is brighter and cooler, the receding flow dimmer and redder.
    float towardCamera = clamp(dot(normalize(vViewTangent), normalize(vViewDirection)), -1.0, 1.0);
    float approaching = smoothstep(-0.68, 0.68, towardCamera);
    float doppler = mix(0.46, 1.62, approaching);
    temperature *= mix(vec3(1.0, 0.76, 0.5), vec3(1.02, 1.08, 1.2), approaching);

    float depthBias = 0.76 + 0.24 * smoothstep(-0.16, 0.16, vObjectPosition.y);
    density *= depthBias;

    float alpha = density * uOpacity * mix(0.72, 1.0, approaching);
    alpha *= smoothstep(0.003, 0.018, alpha);
    if (alpha < 0.001) discard;
    float hotEmission = hotBand * mix(0.9, 1.8, approaching);
    vec3 radiance = temperature * (mix(0.28, 0.82, density) + hotEmission) * doppler;
    gl_FragColor = vec4(radiance, alpha);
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
    const requestedOctaves = THREE.MathUtils.clamp(Math.round(fbmOctaves), 1, MAX_FBM_OCTAVES);
    const octaves = Math.max(requestedOctaves, settings.octaves);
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
