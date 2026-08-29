import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { BlackHole } from './scene/BlackHole/BlackHole.js';
import { StarField } from './scene/StarField/StarField.js';
import { AccretionDisk } from './scene/AccretionDisk/AccretionDisk.js';
import { CameraRig } from './scene/Camera/CameraRig.js';
import { ScrollController } from './systems/ScrollController.js';
import { ProjectField } from './scene/Projects/ProjectField.js';
import { PerformanceManager } from './systems/PerformanceManager.js';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function markWebGLFallback(error) {
  document.documentElement.classList.remove('webgl-pending', 'webgl-ready');
  document.documentElement.classList.add('no-webgl');
  const canvas = document.getElementById('scene-canvas');
  if (canvas) canvas.hidden = true;
  const status = document.getElementById('scene-status');
  if (status) status.textContent = '// STATIC MODE';
  window.dispatchEvent(new CustomEvent('webgl-unavailable', { detail: { error } }));
  console.warn('[scene] WebGL unavailable; semantic portfolio remains active.', error || '');
}

function supportsWebGL() {
  try {
    const probe = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (probe.getContext('webgl2') || probe.getContext('webgl'))
    );
  } catch (_) {
    return false;
  }
}

function createLensingPass(performanceManager) {
  return new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uBlackHole: { value: new THREE.Vector2(0.5, 0.5) },
      uAspect: { value: window.innerWidth / Math.max(1, window.innerHeight) },
      uDistortion: { value: performanceManager.lensingDistortion },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform vec2 uBlackHole;
      uniform float uAspect;
      uniform float uDistortion;
      varying vec2 vUv;

      void main() {
        vec2 aspect = vec2(uAspect, 1.0);
        vec2 delta = (vUv - uBlackHole) * aspect;
        float radius = max(length(delta), 0.0001);
        vec2 direction = delta / radius;

        float influence = smoothstep(0.34, 0.055, radius);
        float horizon = smoothstep(0.065, 0.12, radius);
        float bend = uDistortion * influence * horizon * 0.055;
        vec2 sampleUv = vUv + (direction / aspect) * bend;

        vec4 sceneColor = texture2D(tDiffuse, clamp(sampleUv, 0.001, 0.999));
        gl_FragColor = vec4(sceneColor.rgb, 1.0);
      }
    `,
  });
}

function createDebugOverlay(performanceManager, renderer) {
  if (!new URLSearchParams(window.location.search).has('debug')) return null;
  const element = document.createElement('output');
  element.id = 'performance-debug';
  element.setAttribute('aria-live', 'off');
  Object.assign(element.style, {
    position: 'fixed', right: '1rem', bottom: '1rem', zIndex: '9999',
    padding: '.75rem', color: '#fff', background: 'rgba(0,0,0,.82)',
    border: '1px solid #2a2a2a', font: '12px/1.5 monospace', pointerEvents: 'none',
  });
  document.body.appendChild(element);

  let frames = 0;
  let elapsed = 0;
  return {
    update(dt) {
      frames += 1;
      elapsed += dt;
      if (elapsed < 0.5) return;
      const fps = frames / elapsed;
      element.textContent = [
        `TIER ${performanceManager.tier.toUpperCase()}`,
        `${fps.toFixed(1)} FPS / ${(1000 / Math.max(fps, 0.1)).toFixed(1)} MS`,
        `${renderer.info.render.calls} DRAWS`,
      ].join('\n');
      frames = 0;
      elapsed = 0;
    },
    dispose() { element.remove(); },
  };
}

export function init() {
  const canvas = document.getElementById('scene-canvas');
  if (!canvas || !supportsWebGL()) {
    markWebGLFallback(!canvas ? '#scene-canvas not found' : 'WebGL context unavailable');
    return null;
  }

  let renderer;
  try {
    const perf = new PerformanceManager();
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: perf.tier !== 'low',
      powerPreference: perf.tier === 'high' ? 'high-performance' : 'default',
    });
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    const renderPixelRatio = Math.min(window.devicePixelRatio || 1, perf.pixelRatioCap);
    renderer.setPixelRatio(renderPixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    perf.attachRenderer(renderer);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      1000,
    );
    scene.userData.camera = camera;

    const cameraRig = new CameraRig(camera, scene);
    const scrollController = new ScrollController();
    const projectField = new ProjectField(scene, { reducedMotion: reducedMotionQuery.matches });
    scene.add(projectField);

    const blackHole = new BlackHole({
      quality: perf.tier,
      reducedMotion: reducedMotionQuery.matches,
    });
    const accretionDisk = new AccretionDisk({
      fbmOctaves: perf.diskComplexity,
      reducedMotion: reducedMotionQuery.matches,
    });
    const starField = new StarField({
      starCount: perf.starCount,
      radius: 80,
      quality: perf.tier,
      reducedMotion: reducedMotionQuery.matches,
      pixelRatio: renderPixelRatio,
    });
    scene.add(blackHole, accretionDisk, starField);

    scene.add(new THREE.HemisphereLight(0x556677, 0x050505, 0.35));
    const nodeLight = new THREE.PointLight(0xffb46a, 2.5, 18, 2);
    nodeLight.position.set(0, 1.5, 2.5);
    scene.add(nodeLight);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    let bloomPass = null;
    if (perf.bloomEnabled) {
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        perf.bloomStrength,
        perf.bloomRadius,
        perf.bloomThreshold,
      );
      composer.addPass(bloomPass);
    }
    const lensPass = perf.lensingEnabled ? createLensingPass(perf) : null;
    if (lensPass) composer.addPass(lensPass);

    const debug = createDebugOverlay(perf, renderer);
    const projectedBlackHole = new THREE.Vector3();
    let animationFrame = 0;
    let lastTime = performance.now();
    let disposed = false;

    const onMotionPreference = event => {
      blackHole.setReducedMotion(event.matches);
      accretionDisk.setReducedMotion(event.matches);
      starField.setReducedMotion(event.matches);
      cameraRig.setReducedMotion?.(event.matches);
      scrollController.setReducedMotion?.(event.matches);
      projectField.setReducedMotion?.(event.matches);
    };
    const onKeydown = event => {
      if (event.key === 'Escape') projectField.deselect();
    };

    window.addEventListener('keydown', onKeydown);
    reducedMotionQuery.addEventListener?.('change', onMotionPreference);

    const removeQualityListener = perf.onQualityChange(({ tier, settings }) => {
      blackHole.setQuality(tier);
      accretionDisk.setQuality(tier);
      starField.setQuality(tier);
      starField.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.pixelRatioCap));
      if (bloomPass) bloomPass.enabled = settings.bloom.enabled;
      if (lensPass) {
        lensPass.enabled = settings.lensing.enabled;
        lensPass.uniforms.uDistortion.value = settings.lensing.distortion;
      }
    });

    projectField.load().catch(error => console.warn('[scene] Project nodes unavailable:', error));

    function animate(now) {
      if (disposed) return;
      animationFrame = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      scrollController.update(dt);
      cameraRig.setScrollProgress(scrollController.getScrollProgress());
      cameraRig.update(dt);
      blackHole.update(dt);
      accretionDisk.update(dt);
      starField.update?.(dt);
      projectField.update(dt);

      if (lensPass) {
        projectedBlackHole.copy(blackHole.position).project(camera);
        lensPass.uniforms.uBlackHole.value.set(
          (projectedBlackHole.x + 1) * 0.5,
          (projectedBlackHole.y + 1) * 0.5,
        );
      }

      if (perf.useComposer) composer.render();
      else renderer.render(scene, camera);
      perf.recordFrame(dt);
      debug?.update(dt);
    }

    animationFrame = requestAnimationFrame(animate);

    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const width = window.innerWidth;
        const height = Math.max(1, window.innerHeight);
        renderer.setSize(width, height, false);
        const nextPixelRatio = Math.min(window.devicePixelRatio || 1, perf.pixelRatioCap);
        renderer.setPixelRatio(nextPixelRatio);
        starField.setPixelRatio(nextPixelRatio);
        composer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        if (lensPass) lensPass.uniforms.uAspect.value = width / height;
      }, 100);
    };
    window.addEventListener('resize', onResize, { passive: true });

    function dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(animationFrame);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeydown);
      reducedMotionQuery.removeEventListener?.('change', onMotionPreference);
      removeQualityListener();
      cameraRig.dispose();
      scrollController.dispose();
      projectField.dispose();
      blackHole.dispose?.();
      accretionDisk.dispose?.();
      starField.dispose?.();
      composer.dispose?.();
      renderer.dispose();
      perf.dispose();
      debug?.dispose();
    }

    window.addEventListener('pagehide', dispose, { once: true });
    document.documentElement.classList.remove('webgl-pending', 'no-webgl');
    document.documentElement.classList.add('webgl-ready');
    window.dispatchEvent(new CustomEvent('webgl-ready', { detail: { tier: perf.tier } }));
    console.info(`[scene] Ready (${perf.tier} quality)`);
    return { renderer, scene, camera, dispose, performanceManager: perf };
  } catch (error) {
    renderer?.dispose();
    markWebGLFallback(error);
    return null;
  }
}
