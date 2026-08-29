import { CAMERA_STATE_ORDER, SECTION_THRESHOLDS } from '../scene/Camera/CameraStates.js';

const NORMAL_DAMPING = 7;
const REDUCED_MOTION_DAMPING = 24;

function clamp01(value) {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

export class ScrollController {
  constructor(options = {}) {
    this._rawProgress = 0;
    this._smoothProgress = 0;
    this._lastSectionIndex = -1;
    this._scrollRange = 0;
    this._eventTarget = options.eventTarget || window;
    this._motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._reducedMotion = this._motionQuery.matches;

    this._onScroll = this._onScroll.bind(this);
    this._onResize = this.refresh.bind(this);
    this._onMotionPreference = this._onMotionPreference.bind(this);
    this._onStateRequest = this._onStateRequest.bind(this);

    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onResize, { passive: true });
    this._eventTarget.addEventListener('section-state-request', this._onStateRequest);
    if (this._motionQuery.addEventListener) {
      this._motionQuery.addEventListener('change', this._onMotionPreference);
    } else {
      this._motionQuery.addListener(this._onMotionPreference);
    }

    this.refresh();
    this._smoothProgress = this._rawProgress;
    this._checkSectionChange(true);
  }

  getScrollProgress() {
    return this._smoothProgress;
  }

  getRawScrollProgress() {
    return this._rawProgress;
  }

  getCurrentSection() {
    return CAMERA_STATE_ORDER[Math.max(this._lastSectionIndex, 0)];
  }

  setReducedMotion(enabled) {
    this._reducedMotion = Boolean(enabled);
    if (this._reducedMotion) this._smoothProgress = this._rawProgress;
  }

  /** Recalculate after resize or asynchronous DOM content changes. */
  refresh() {
    const root = document.scrollingElement || document.documentElement;
    this._scrollRange = Math.max(0, root.scrollHeight - window.innerHeight);
    this._onScroll();
  }

  update(deltaTime = 1 / 60) {
    const dt = Math.min(Math.max(deltaTime, 0), 0.1);
    const damping = this._reducedMotion ? REDUCED_MOTION_DAMPING : NORMAL_DAMPING;
    const factor = 1 - Math.exp(-damping * dt);
    this._smoothProgress += (this._rawProgress - this._smoothProgress) * factor;

    if (Math.abs(this._rawProgress - this._smoothProgress) < 0.0001) {
      this._smoothProgress = this._rawProgress;
    }
    this._smoothProgress = clamp01(this._smoothProgress);
    this._checkSectionChange();
  }

  dispose() {
    window.removeEventListener('scroll', this._onScroll);
    window.removeEventListener('resize', this._onResize);
    this._eventTarget.removeEventListener('section-state-request', this._onStateRequest);
    if (this._motionQuery.removeEventListener) {
      this._motionQuery.removeEventListener('change', this._onMotionPreference);
    } else {
      this._motionQuery.removeListener(this._onMotionPreference);
    }
  }

  _onMotionPreference(event) {
    this.setReducedMotion(event.matches);
  }

  _onStateRequest() {
    this._checkSectionChange(true);
  }

  _onScroll() {
    const root = document.scrollingElement || document.documentElement;
    // Content may be injected after initialization; keep the range current cheaply.
    this._scrollRange = Math.max(0, root.scrollHeight - window.innerHeight);
    this._rawProgress = this._scrollRange > 0 ? clamp01(root.scrollTop / this._scrollRange) : 0;
  }

  _checkSectionChange(force = false) {
    const sectionIndex = this._getSectionIndex(this._smoothProgress);
    if (!force && sectionIndex === this._lastSectionIndex) return;

    this._lastSectionIndex = sectionIndex;
    const detail = {
      sectionIndex,
      sectionName: CAMERA_STATE_ORDER[sectionIndex],
      progress: this._smoothProgress,
      rawProgress: this._rawProgress,
    };
    this._eventTarget.dispatchEvent(new CustomEvent('section-change', { detail }));
  }

  _getSectionIndex(progress) {
    for (let index = SECTION_THRESHOLDS.length - 1; index >= 0; index -= 1) {
      if (progress >= SECTION_THRESHOLDS[index]) return index;
    }
    return 0;
  }
}
