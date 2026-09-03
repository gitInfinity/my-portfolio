// src/scene/BlackHole/BlackHole.js
// Opaque event horizon plus a restrained, edge-only photon shell.

import * as THREE from 'three';

const QUALITY = Object.freeze({
  high: { segments: 64, photonOpacity: 1, lensingOpacity: 0.46, shimmer: 1 },
  medium: { segments: 48, photonOpacity: 0.78, lensingOpacity: 0.3, shimmer: 0.55 },
  low: { segments: 32, photonOpacity: 0.56, lensingOpacity: 0.16, shimmer: 0 },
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
    float ring = 1.0 - smoothstep(0.015, 0.105, facing);

    float shimmer = 1.0 + 0.08 * uMotionScale
      * sin(uTime * 0.7 + vViewNormal.y * 9.0 + vViewNormal.x * 5.0);
    vec3 photonWhite = mix(
      vec3(1.48, 1.62, 1.9),
      vec3(1.42, 1.04, 0.62),
      smoothstep(0.0, 0.105, facing)
    );

    float alpha = ring * uOpacity * shimmer;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(photonWhite * (1.25 + ring * 0.65), alpha);
  }
`;

const LENSING_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uMotionScale;
  varying vec3 vViewNormal;
  varying vec3 vViewDirection;

  void main() {
    vec3 viewNormal = normalize(vViewNormal);
    float facing = abs(dot(viewNormal, normalize(vViewDirection)));
    float limb = 1.0 - smoothstep(0.025, 0.22, facing);
    float vertical = abs(viewNormal.y);
    float topAndBottom = smoothstep(0.22, 0.48, vertical)
      * (1.0 - smoothstep(0.94, 1.0, vertical));
    float horizontalFade = 1.0 - smoothstep(0.78, 0.98, abs(viewNormal.x));
    float arc = limb * topAndBottom * horizontalFade;

    float shimmer = 1.0 + 0.06 * uMotionScale
      * sin(uTime * 0.42 + viewNormal.x * 8.0 - viewNormal.y * 5.0);
    float brightSide = smoothstep(-0.72, 0.72, viewNormal.x);
    vec3 diskLight = mix(
      vec3(0.58, 0.095, 0.012),
      vec3(1.2, 0.72, 0.3),
      brightSide
    );

    float alpha = arc * uOpacity * shimmer;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(diskLight * mix(0.72, 1.2, brightSide), alpha);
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
      radius * 1.045,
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
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    this.photonRing = new THREE.Mesh(photonGeometry, photonMaterial);
    this.photonRing.name = 'photon-ring';
    this.photonRing.renderOrder = 3;
    this.photonRing.visible = false;
    this.add(this.photonRing);

    const lensingGeometry = new THREE.SphereGeometry(
      radius * 1.14,
      settings.segments,
      Math.max(24, Math.floor(settings.segments * 0.75)),
    );
    const lensingMaterial = new THREE.ShaderMaterial({
      vertexShader: PHOTON_VERTEX_SHADER,
      fragmentShader: LENSING_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: settings.lensingOpacity },
        uMotionScale: { value: this.reducedMotion ? 0 : settings.shimmer },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    this.lensingArcs = new THREE.Mesh(lensingGeometry, lensingMaterial);
    this.lensingArcs.name = 'lensed-disk-arcs';
    this.lensingArcs.renderOrder = 2.5;
    this.add(this.lensingArcs);

    // Backward-compatible alias for code that previously addressed `mesh`.
    this.mesh = this.horizon;
  }

  update(deltaTime = 1 / 60) {
    const dt = Math.min(Math.max(Number(deltaTime) || 0, 0), 0.1);
    const speed = this.reducedMotion ? 0.08 : 1;
    this.photonRing.material.uniforms.uTime.value += dt * speed;
    this.lensingArcs.material.uniforms.uTime.value += dt * speed;
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    const settings = QUALITY[this.quality];
    this.photonRing.material.uniforms.uMotionScale.value = this.reducedMotion
      ? 0
      : settings.shimmer;
    this.lensingArcs.material.uniforms.uMotionScale.value = this.reducedMotion
      ? 0
      : settings.shimmer;
  }

  /** Update runtime-cost/brightness controls without rebuilding geometry. */
  setQuality(tier) {
    this.quality = normaliseTier(tier);
    const settings = QUALITY[this.quality];
    this.photonRing.material.uniforms.uOpacity.value = settings.photonOpacity;
    this.lensingArcs.material.uniforms.uOpacity.value = settings.lensingOpacity;
    this.photonRing.material.uniforms.uMotionScale.value = this.reducedMotion
      ? 0
      : settings.shimmer;
    this.lensingArcs.material.uniforms.uMotionScale.value = this.reducedMotion
      ? 0
      : settings.shimmer;
  }

  dispose() {
    this.horizon.geometry.dispose();
    this.horizon.material.dispose();
    this.photonRing.geometry.dispose();
    this.photonRing.material.dispose();
    this.lensingArcs.geometry.dispose();
    this.lensingArcs.material.dispose();
  }
}
