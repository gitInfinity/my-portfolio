// src/scene/StarField/StarField.js
// Deterministic, calm star shells with a restrained brightness hierarchy.

import * as THREE from 'three';

const QUALITY = Object.freeze({
  high: { count: 8000, intensity: 1, nearLayer: true },
  medium: { count: 4000, intensity: 0.88, nearLayer: true },
  low: { count: 2000, intensity: 1, nearLayer: false },
});

const STAR_VERTEX_SHADER = `
  uniform float uPixelRatio;
  uniform float uPointScale;
  attribute float aSize;
  attribute float aBrightness;
  attribute float aTemperature;
  varying float vBrightness;
  varying float vTemperature;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    float perspective = 240.0 / max(12.0, -viewPosition.z);
    gl_PointSize = clamp(aSize * uPointScale * uPixelRatio * perspective, 0.7, 5.5);
    gl_Position = projectionMatrix * viewPosition;
    vBrightness = aBrightness;
    vTemperature = aTemperature;
  }
`;

const STAR_FRAGMENT_SHADER = `
  uniform float uIntensity;
  varying float vBrightness;
  varying float vTemperature;

  void main() {
    vec2 point = gl_PointCoord - vec2(0.5);
    float radius = length(point) * 2.0;
    if (radius > 1.0) discard;

    float core = 1.0 - smoothstep(0.0, 0.32, radius);
    float halo = 1.0 - smoothstep(0.08, 1.0, radius);
    float alpha = (core * 0.72 + halo * 0.28) * vBrightness * uIntensity;
    vec3 cool = vec3(0.78, 0.88, 1.0);
    vec3 warm = vec3(1.0, 0.89, 0.72);
    vec3 color = mix(cool, warm, vTemperature);
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

function normaliseTier(tier) {
  return QUALITY[tier] ? tier : 'high';
}

function detectReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function randomDirection(random) {
  const longitude = random() * Math.PI * 2;
  const z = random() * 2 - 1;
  const planar = Math.sqrt(Math.max(0, 1 - z * z));
  return [planar * Math.cos(longitude), planar * Math.sin(longitude), z];
}

export class StarField extends THREE.Object3D {
  constructor({
    starCount,
    radius = 80,
    quality = 'high',
    reducedMotion = detectReducedMotion(),
    pixelRatio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    seed = 0x51a7f13d,
  } = {}) {
    super();

    this.quality = normaliseTier(quality);
    this.reducedMotion = Boolean(reducedMotion);
    this.pixelRatio = Math.min(Math.max(pixelRatio, 0.75), 2);
    // Do not shadow THREE.Object3D.layers (used internally for camera culling).
    this.starLayers = [];

    const total = Math.max(0, Math.floor(starCount ?? QUALITY[this.quality].count));
    const farCount = Math.floor(total * 0.66);
    const midCount = Math.floor(total * 0.27);
    const nearCount = total - farCount - midCount;
    const layerDefinitions = [
      { name: 'far', count: farCount, minRadius: 0.68, maxRadius: 1, size: 0.62, opacity: 0.43 },
      { name: 'mid', count: midCount, minRadius: 0.38, maxRadius: 0.68, size: 0.82, opacity: 0.62 },
      { name: 'near', count: nearCount, minRadius: 0.16, maxRadius: 0.38, size: 1.05, opacity: 0.78 },
    ];

    layerDefinitions.forEach((definition, layerIndex) => {
      const random = makeRng((seed + layerIndex * 0x9e3779b9) >>> 0);
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(definition.count * 3);
      const sizes = new Float32Array(definition.count);
      const brightness = new Float32Array(definition.count);
      const temperature = new Float32Array(definition.count);

      for (let index = 0; index < definition.count; index++) {
        const direction = randomDirection(random);
        const shellMix = Math.pow(random(), 0.72);
        const distance = radius * THREE.MathUtils.lerp(
          definition.minRadius,
          definition.maxRadius,
          shellMix,
        );

        // Sparse broad clustering avoids uniformly distributed particle noise.
        const cluster = 0.9 + 0.1 * Math.sin(direction[0] * 8.0 + direction[1] * 5.0);
        positions[index * 3] = direction[0] * distance * cluster;
        positions[index * 3 + 1] = direction[1] * distance;
        positions[index * 3 + 2] = direction[2] * distance * cluster;

        const rareBrightStar = random() > 0.982;
        sizes[index] = definition.size * (0.72 + random() * 0.34) * (rareBrightStar ? 1.7 : 1);
        brightness[index] = rareBrightStar
          ? 0.78 + random() * 0.22
          : 0.22 + Math.pow(random(), 2.4) * 0.5;
        temperature[index] = 0.28 + random() * 0.44;
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
      geometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1));
      geometry.setAttribute('aTemperature', new THREE.BufferAttribute(temperature, 1));
      geometry.computeBoundingSphere();

      const material = new THREE.ShaderMaterial({
        vertexShader: STAR_VERTEX_SHADER,
        fragmentShader: STAR_FRAGMENT_SHADER,
        uniforms: {
          uPixelRatio: { value: this.pixelRatio },
          uPointScale: { value: 1 },
          uIntensity: { value: definition.opacity * QUALITY[this.quality].intensity },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: true,
        toneMapped: false,
      });

      const points = new THREE.Points(geometry, material);
      points.name = `${definition.name}-stars`;
      points.userData.layerIndex = layerIndex;
      points.userData.baseOpacity = definition.opacity;
      points.frustumCulled = false;
      this.starLayers.push(points);
      this.add(points);
    });

    this.setQuality(this.quality);
  }

  /** Stars intentionally remain still; camera motion supplies parallax. */
  update() {}

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
  }

  setPixelRatio(pixelRatio) {
    this.pixelRatio = Math.min(Math.max(Number(pixelRatio) || 1, 0.75), 2);
    this.starLayers.forEach((layer) => {
      layer.material.uniforms.uPixelRatio.value = this.pixelRatio;
    });
  }

  /** Runtime quality changes reduce near-field clutter and shader intensity. */
  setQuality(tier) {
    this.quality = normaliseTier(tier);
    const settings = QUALITY[this.quality];
    this.starLayers.forEach((layer, index) => {
      layer.visible = index !== 2 || settings.nearLayer;
      layer.material.uniforms.uIntensity.value = layer.userData.baseOpacity * settings.intensity;
      layer.material.uniforms.uPointScale.value = this.quality === 'low' ? 1.6 : 1;
    });
  }

  dispose() {
    this.starLayers.forEach((layer) => {
      layer.geometry.dispose();
      layer.material.dispose();
    });
    this.starLayers.length = 0;
  }
}
