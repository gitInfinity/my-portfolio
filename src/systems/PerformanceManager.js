export const QUALITY_TIERS = Object.freeze({ HIGH: 'high', MEDIUM: 'medium', LOW: 'low' });

const TIER_ORDER = [QUALITY_TIERS.HIGH, QUALITY_TIERS.MEDIUM, QUALITY_TIERS.LOW];
const SETTINGS = Object.freeze({
  [QUALITY_TIERS.HIGH]: Object.freeze({
    starCount: 8000,
    pixelRatioCap: 2,
    diskComplexity: 4,
    bloom: Object.freeze({ enabled: true, strength: 1.05, radius: 0.32, threshold: 0.88 }),
    lensing: Object.freeze({ enabled: true, distortion: 0.42 }),
  }),
  [QUALITY_TIERS.MEDIUM]: Object.freeze({
    starCount: 4000,
    pixelRatioCap: 1.5,
    diskComplexity: 2,
    bloom: Object.freeze({ enabled: true, strength: 0.68, radius: 0.22, threshold: 0.92 }),
    lensing: Object.freeze({ enabled: true, distortion: 0.22 }),
  }),
  [QUALITY_TIERS.LOW]: Object.freeze({
    starCount: 1200,
    pixelRatioCap: 0.75,
    diskComplexity: 1,
    bloom: Object.freeze({ enabled: false, strength: 0, radius: 0, threshold: 1 }),
    lensing: Object.freeze({ enabled: false, distortion: 0 }),
  }),
});

export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true })
      || canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!context) return false;
    const extension = context.getExtension('WEBGL_lose_context');
    extension?.loseContext();
    return true;
  } catch (_) {
    return false;
  }
}

export function detectQualityTier() {
  const nav = navigator;
  const ua = nav.userAgent || '';
  const isIPadOS = nav.platform === 'MacIntel' && nav.maxTouchPoints > 1;
  const isTablet = isIPadOS || /iPad|Tablet/i.test(ua);
  const isMobile = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches;

  if (isMobile || (coarsePointer && !isTablet)) return QUALITY_TIERS.LOW;
  if (isTablet) return QUALITY_TIERS.MEDIUM;

  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory;
  if (cores <= 2 || (Number.isFinite(memory) && memory <= 2)) return QUALITY_TIERS.LOW;
  if (cores <= 4 || (Number.isFinite(memory) && memory <= 4)) return QUALITY_TIERS.MEDIUM;

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const debugInfo = gl?.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)).toLowerCase()
      : '';
    if (/swiftshader|software|llvmpipe|intel.*(?:hd|uhd)\s*[0-5]/i.test(renderer)) {
      return QUALITY_TIERS.MEDIUM;
    }
  } catch (_) {
    return QUALITY_TIERS.MEDIUM;
  }
  return QUALITY_TIERS.HIGH;
}

export class PerformanceManager {
  constructor(options = {}) {
    this._tier = TIER_ORDER.includes(options.tier) ? options.tier : detectQualityTier();
    this._adaptive = options.adaptive !== false;
    this._sampleDuration = 0;
    this._sampleFrames = 0;
    this._slowSampleCount = 0;
    this._listeners = new Set();
    this._renderer = null;
    this._diagnostics = {
      tier: this._tier,
      fps: null,
      frameTimeMs: null,
      frames: 0,
      drawCalls: null,
      triangles: null,
      geometries: null,
      textures: null,
      sampledAt: null,
    };
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  get tier() { return this._tier; }
  get settings() { return SETTINGS[this._tier]; }
  get starCount() { return this.settings.starCount; }
  get pixelRatioCap() { return this.settings.pixelRatioCap; }
  get diskComplexity() { return this.settings.diskComplexity; }
  get bloomEnabled() { return this.settings.bloom.enabled; }
  get bloomStrength() { return this.settings.bloom.strength; }
  get bloomRadius() { return this.settings.bloom.radius; }
  get bloomThreshold() { return this.settings.bloom.threshold; }
  get lensingEnabled() { return this.settings.lensing.enabled; }
  get lensingDistortion() { return this.settings.lensing.distortion; }
  get useComposer() { return this.bloomEnabled || this.lensingEnabled; }

  attachRenderer(renderer) {
    this._renderer = renderer || null;
    try {
      const gl = this._renderer?.getContext?.();
      const debugInfo = gl?.getExtension('WEBGL_debug_renderer_info');
      const rendererName = debugInfo
        ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)).toLowerCase()
        : '';
      if (/swiftshader|software|llvmpipe/i.test(rendererName)) {
        this._tier = QUALITY_TIERS.LOW;
        this._diagnostics.tier = this._tier;
      }
    } catch (_) {
      // Renderer diagnostics are optional; heuristic tier remains valid.
    }
    this.applyRendererQuality();
    return this;
  }

  applyRendererQuality() {
    if (!this._renderer) return;
    this._renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.pixelRatioCap));
  }

  /** Call once per rendered frame. Accepts seconds, or milliseconds when > 1. */
  recordFrame(deltaTimeSeconds, renderer = this._renderer) {
    const rawDelta = Math.max(Number(deltaTimeSeconds) || 0, 0);
    const normalizedDelta = rawDelta > 1 ? rawDelta / 1000 : rawDelta;
    const deltaTime = Math.min(normalizedDelta, 0.25);
    if (deltaTime === 0 || document.hidden) return;
    this._sampleDuration += deltaTime;
    this._sampleFrames += 1;
    this._diagnostics.frames += 1;
    if (this._sampleDuration < 2) return;

    const fps = this._sampleFrames / this._sampleDuration;
    this._diagnostics = {
      ...this._diagnostics,
      tier: this._tier,
      fps: Math.round(fps * 10) / 10,
      frameTimeMs: Math.round((1000 / Math.max(fps, 0.1)) * 100) / 100,
      drawCalls: renderer?.info?.render?.calls ?? null,
      triangles: renderer?.info?.render?.triangles ?? null,
      geometries: renderer?.info?.memory?.geometries ?? null,
      textures: renderer?.info?.memory?.textures ?? null,
      sampledAt: new Date().toISOString(),
    };

    this._sampleDuration = 0;
    this._sampleFrames = 0;
    if (this._adaptive) this._evaluateSample(fps);
  }

  setTier(tier, reason = 'manual') {
    if (!TIER_ORDER.includes(tier) || tier === this._tier) return false;
    const previousTier = this._tier;
    this._tier = tier;
    this._diagnostics.tier = tier;
    this._slowSampleCount = 0;
    this.applyRendererQuality();

    const detail = {
      previousTier,
      tier,
      reason,
      settings: this.settings,
      diagnostics: this.getDiagnostics(),
    };
    this._listeners.forEach((listener) => listener(detail));
    window.dispatchEvent(new CustomEvent('quality-tier-change', { detail }));
    return true;
  }

  onQualityChange(listener) {
    if (typeof listener !== 'function') return () => {};
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  getDiagnostics() {
    return { ...this._diagnostics, settings: this.settings };
  }

  resetSamples() {
    this._sampleDuration = 0;
    this._sampleFrames = 0;
    this._slowSampleCount = 0;
  }

  dispose() {
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    this._listeners.clear();
    this._renderer = null;
  }

  toString() {
    return `PerformanceManager(tier=${this.tier}, stars=${this.starCount}, pixelRatio<=${this.pixelRatioCap}, bloom=${this.bloomEnabled}, lensing=${this.lensingEnabled})`;
  }

  _evaluateSample(fps) {
    const threshold = this._tier === QUALITY_TIERS.HIGH ? 45 : 28;
    if (this._tier === QUALITY_TIERS.LOW || fps >= threshold) {
      this._slowSampleCount = Math.max(0, this._slowSampleCount - 1);
      return;
    }
    this._slowSampleCount += 1;
    if (this._slowSampleCount < 3) return;
    const nextTier = TIER_ORDER[TIER_ORDER.indexOf(this._tier) + 1];
    this.setTier(nextTier, `sustained ${Math.round(fps)} FPS`);
  }

  _onVisibilityChange() {
    if (!document.hidden) this.resetSamples();
  }
}
