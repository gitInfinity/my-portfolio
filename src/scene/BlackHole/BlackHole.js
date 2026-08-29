// src/scene/BlackHole/BlackHole.js
// Opaque event horizon plus a restrained, edge-only photon shell.

import * as THREE from 'three';

const QUALITY = Object.freeze({
  high: { segments: 64, photonOpacity: 0.72, shimmer: 1 },
  medium: { segments: 48, photonOpacity: 0.56, shimmer: 0.55 },
  low: { segments: 32, photonOpacity: 0.34, shimmer: 0 },
});

const PHOTON_VERTEX_SHADER = `
  varying vec3 vViewNormal;
  varying vec3 vViewDirection;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vViewNormal = normalize(normalMatrix * normal);
    vViewDirection = normalize(-viewPosition.xyz);
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const PHOTON_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uMotionScale;
  varying vec3 vViewNormal;
  varying vec3 vViewDirection;

  void main() {
    float facing = abs(dot(normalize(vViewNormal), normalize(vViewDirection)));

    // A narrow shell visible only at the projected limb. The opaque event
    // horizon depth-masks the rest, so this can never become a glowing sphere.
    float outerRim = 1.0 - smoothstep(0.02, 0.38, facing);
    float innerCut = smoothstep(0.0, 0.055, facing);
    float ring = outerRim * innerCut;

    float shimmer = 1.0 + 0.08 * uMotionScale
      * sin(uTime * 0.7 + vViewNormal.y * 9.0 + vViewNormal.x * 5.0);
    vec3 warmWhite = mix(
      vec3(1.0, 0.48, 0.12),
      vec3(1.0, 0.92, 0.72),
      smoothstep(0.0, 0.32, facing)
    );

    float alpha = ring * uOpacity * shimmer;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(warmWhite * alpha, alpha);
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

export class BlackHole extends THREE.Object3D {
  constructor({ radius = 1, quality = 'high', reducedMotion = detectReducedMotion() } = {}) {
    super();

    this.radius = radius;
    this.quality = normaliseTier(quality);
    this.reducedMotion = Boolean(reducedMotion);
    const settings = QUALITY[this.quality];

    const horizonGeometry = new THREE.SphereGeometry(
      radius,
      settings.segments,
      Math.max(24, Math.floor(settings.segments * 0.75)),
    );
    const horizonMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
      depthTest: true,
      depthWrite: true,
      toneMapped: false,
    });

    this.horizon = new THREE.Mesh(horizonGeometry, horizonMaterial);
    this.horizon.name = 'event-horizon';
    this.horizon.renderOrder = 4;
    this.add(this.horizon);

    const photonGeometry = new THREE.SphereGeometry(
      radius * 1.055,
      settings.segments,
      Math.max(24, Math.floor(settings.segments * 0.75)),
    );
    const photonMaterial = new THREE.ShaderMaterial({
      vertexShader: PHOTON_VERTEX_SHADER,
      fragmentShader: PHOTON_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: settings.photonOpacity },
        uMotionScale: { value: this.reducedMotion ? 0 : settings.shimmer },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
      side: THREE.BackSide,
      toneMapped: false,
    });

    this.photonRing = new THREE.Mesh(photonGeometry, photonMaterial);
    this.photonRing.name = 'photon-ring';
    this.photonRing.renderOrder = 3;
    this.add(this.photonRing);

    // Backward-compatible alias for code that previously addressed `mesh`.
    this.mesh = this.horizon;
  }

  update(deltaTime = 1 / 60) {
    const dt = Math.min(Math.max(Number(deltaTime) || 0, 0), 0.1);
    const speed = this.reducedMotion ? 0.08 : 1;
    this.photonRing.material.uniforms.uTime.value += dt * speed;
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    const settings = QUALITY[this.quality];
    this.photonRing.material.uniforms.uMotionScale.value = this.reducedMotion
      ? 0
      : settings.shimmer;
  }

  /** Update runtime-cost/brightness controls without rebuilding geometry. */
  setQuality(tier) {
    this.quality = normaliseTier(tier);
    const settings = QUALITY[this.quality];
    this.photonRing.material.uniforms.uOpacity.value = settings.photonOpacity;
    this.photonRing.material.uniforms.uMotionScale.value = this.reducedMotion
      ? 0
      : settings.shimmer;
  }

  dispose() {
    this.horizon.geometry.dispose();
    this.horizon.material.dispose();
    this.photonRing.geometry.dispose();
    this.photonRing.material.dispose();
  }
}
