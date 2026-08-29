import * as THREE from 'three';
import {
  CAMERA_STATE_ORDER,
  CameraState,
  STATE_TRANSITIONS,
  CAMERA_STATES,
} from './CameraStates.js';

const CURSOR_INFLUENCE = 0.06;
const POSITION_DAMPING = 4.25;
const FOV_DAMPING = 5.5;
const MOBILE_MOTION_SCALE = 0.55;
const REDUCED_MOTION_SCALE = 0.08;

function clamp01(value) {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

function dampFactor(rate, deltaTime) {
  return 1 - Math.exp(-rate * Math.min(Math.max(deltaTime, 0), 0.1));
}

export class CameraRig {
  constructor(camera, scene) {
    if (!camera || !scene) throw new Error('[CameraRig] camera and scene are required');

    this.camera = camera;
    this.scene = scene;
    this._scrollProgress = 0;
    this._currState = CameraState.ARRIVAL;
    this._nextState = CameraState.ARRIVAL;
    this._stateBlend = 0;
    this._projectFocus = null;

    this._cursor = new THREE.Vector2();
    this._cursorTarget = new THREE.Vector2();
    this._pos = new THREE.Vector3();
    this._target = new THREE.Vector3();
    this._desiredPos = new THREE.Vector3();
    this._desiredTarget = new THREE.Vector3();
    this._projectPosition = new THREE.Vector3();
    this._desiredFov = 60;
    this._fov = 60;
    this._envLayers = [];
    this._environmentScanned = false;

    this._motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._mobileQuery = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    this._reducedMotion = this._motionQuery.matches;
    this._mobile = this._mobileQuery.matches;

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onMotionPreference = this._onMotionPreference.bind(this);
    this._onMobilePreference = this._onMobilePreference.bind(this);
    this._onProjectSelected = this._onProjectSelected.bind(this);
    this._onProjectDeselected = this._onProjectDeselected.bind(this);

    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('project-selected', this._onProjectSelected);
    window.addEventListener('project-deselected', this._onProjectDeselected);
    this._addMediaListener(this._motionQuery, this._onMotionPreference);
    this._addMediaListener(this._mobileQuery, this._onMobilePreference);

    const arrival = CAMERA_STATES[CameraState.ARRIVAL];
    this._pos.set(arrival.position.x, arrival.position.y, arrival.position.z);
    this._target.set(arrival.target.x, arrival.target.y, arrival.target.z);
    this._fov = arrival.fov;
    this._applyToThreeCamera(true);
  }

  update(deltaTime = 1 / 60) {
    this._updateStateFromScroll();
    this._updateCursorDamping(deltaTime);
    this._collectEnvironmentLayers();
    this._interpolateCamera(deltaTime);
    this._applyToThreeCamera();
  }

  setScrollProgress(progress) {
    this._scrollProgress = clamp01(progress);
  }

  /** Focuses a selected node without coupling project selection to page scroll. */
  setProjectFocus(worldPosition, options = {}) {
    if (!worldPosition) return;
    this._projectPosition.set(
      Number(worldPosition.x) || 0,
      Number(worldPosition.y) || 0,
      Number(worldPosition.z) || 0,
    );
    this._projectFocus = {
      fov: Number.isFinite(options.fov) ? options.fov : CAMERA_STATES[CameraState.PROJECT_ENTRY].fov,
    };
  }

  clearProjectFocus() {
    this._projectFocus = null;
  }

  getCurrentState() {
    return this._projectFocus ? CameraState.PROJECT_ENTRY : this._currState;
  }

  setReducedMotion(enabled) {
    this._reducedMotion = Boolean(enabled);
    if (this._reducedMotion) {
      this._cursor.set(0, 0);
      this._cursorTarget.set(0, 0);
    }
  }

  dispose() {
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('project-selected', this._onProjectSelected);
    window.removeEventListener('project-deselected', this._onProjectDeselected);
    this._removeMediaListener(this._motionQuery, this._onMotionPreference);
    this._removeMediaListener(this._mobileQuery, this._onMobilePreference);
    this._envLayers.length = 0;
  }

  _addMediaListener(query, listener) {
    if (query.addEventListener) query.addEventListener('change', listener);
    else query.addListener(listener);
  }

  _removeMediaListener(query, listener) {
    if (query.removeEventListener) query.removeEventListener('change', listener);
    else query.removeListener(listener);
  }

  _onMotionPreference(event) {
    this.setReducedMotion(event.matches);
  }

  _onMobilePreference(event) {
    this._mobile = event.matches;
  }

  _onProjectSelected(event) {
    const position = event.detail?.worldPosition;
    if (position) this.setProjectFocus(position);
  }

  _onProjectDeselected() {
    this.clearProjectFocus();
  }

  _updateStateFromScroll() {
    const progress = this._scrollProgress;
    let activeIndex = 0;

    for (let index = CAMERA_STATE_ORDER.length - 1; index >= 0; index -= 1) {
      if (progress >= STATE_TRANSITIONS[CAMERA_STATE_ORDER[index]]) {
        activeIndex = index;
        break;
      }
    }

    this._currState = CAMERA_STATE_ORDER[activeIndex];
    this._nextState = CAMERA_STATE_ORDER[Math.min(activeIndex + 1, CAMERA_STATE_ORDER.length - 1)];
    const start = STATE_TRANSITIONS[this._currState];
    const end = STATE_TRANSITIONS[this._nextState];
    this._stateBlend = end > start ? clamp01((progress - start) / (end - start)) : 0;
  }

  _onPointerMove(event) {
    if (this._reducedMotion || this._mobile) return;
    this._cursorTarget.set(
      (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
      (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1,
    );
  }

  _updateCursorDamping(deltaTime) {
    if (this._reducedMotion || this._mobile) this._cursorTarget.set(0, 0);
    this._cursor.lerp(this._cursorTarget, dampFactor(7, deltaTime));
  }

  _collectEnvironmentLayers() {
    if (this._environmentScanned) return;
    this._environmentScanned = true;
    this.scene.traverse((object) => {
      if (object.isPoints && typeof object.userData.layerIndex === 'number') {
        this._envLayers.push(object);
      }
    });
  }

  _interpolateCamera(deltaTime) {
    if (this._projectFocus && !this._reducedMotion) this._setProjectEntryPose();
    else this._setScrollPose();

    if (this._reducedMotion) {
      const stable = CAMERA_STATES[CameraState.ARRIVAL];
      this._desiredPos.set(
        THREE.MathUtils.lerp(stable.position.x, this._desiredPos.x, REDUCED_MOTION_SCALE),
        THREE.MathUtils.lerp(stable.position.y, this._desiredPos.y, REDUCED_MOTION_SCALE),
        THREE.MathUtils.lerp(stable.position.z, this._desiredPos.z, REDUCED_MOTION_SCALE),
      );
      this._desiredTarget.set(
        THREE.MathUtils.lerp(stable.target.x, this._desiredTarget.x, REDUCED_MOTION_SCALE),
        THREE.MathUtils.lerp(stable.target.y, this._desiredTarget.y, REDUCED_MOTION_SCALE),
        THREE.MathUtils.lerp(stable.target.z, this._desiredTarget.z, REDUCED_MOTION_SCALE),
      );
      this._desiredFov = THREE.MathUtils.lerp(stable.fov, this._desiredFov, REDUCED_MOTION_SCALE);
    }

    const movementScale = this._reducedMotion
      ? REDUCED_MOTION_SCALE
      : (this._mobile ? MOBILE_MOTION_SCALE : 1);
    const movementIntensity = this._getMovementIntensity() * movementScale;
    this._desiredPos.x += this._cursor.x * CURSOR_INFLUENCE * movementIntensity;
    this._desiredPos.y -= this._cursor.y * CURSOR_INFLUENCE * movementIntensity;

    const positionRate = this._reducedMotion ? 14 : POSITION_DAMPING;
    const positionFactor = dampFactor(positionRate, deltaTime);
    this._pos.lerp(this._desiredPos, positionFactor);
    this._target.lerp(this._desiredTarget, positionFactor);
    this._fov = THREE.MathUtils.lerp(this._fov, this._desiredFov, dampFactor(FOV_DAMPING, deltaTime));
  }

  _setScrollPose() {
    const current = CAMERA_STATES[this._currState];
    const next = CAMERA_STATES[this._nextState];
    const blend = THREE.MathUtils.smootherstep(this._stateBlend, 0, 1);

    this._desiredPos.set(
      THREE.MathUtils.lerp(current.position.x, next.position.x, blend),
      THREE.MathUtils.lerp(current.position.y, next.position.y, blend),
      THREE.MathUtils.lerp(current.position.z, next.position.z, blend),
    );
    this._desiredTarget.set(
      THREE.MathUtils.lerp(current.target.x, next.target.x, blend),
      THREE.MathUtils.lerp(current.target.y, next.target.y, blend),
      THREE.MathUtils.lerp(current.target.z, next.target.z, blend),
    );
    this._desiredFov = THREE.MathUtils.lerp(current.fov, next.fov, blend);
  }

  _setProjectEntryPose() {
    this._desiredTarget.copy(this._projectPosition);
    this._desiredPos.copy(this._projectPosition);
    this._desiredPos.x += this._projectPosition.x >= 0 ? -1.5 : 1.5;
    this._desiredPos.y += 0.65;
    this._desiredPos.z += 3.4;
    this._desiredFov = this._projectFocus.fov;
  }

  _getMovementIntensity() {
    if (this._projectFocus) return CAMERA_STATES[CameraState.PROJECT_ENTRY].movementIntensity;
    return THREE.MathUtils.lerp(
      CAMERA_STATES[this._currState].movementIntensity,
      CAMERA_STATES[this._nextState].movementIntensity,
      this._stateBlend,
    );
  }

  _applyToThreeCamera(forceProjectionUpdate = false) {
    this.camera.position.copy(this._pos);
    this.camera.lookAt(this._target);
    if (forceProjectionUpdate || Math.abs(this.camera.fov - this._fov) > 0.01) {
      this.camera.fov = this._fov;
      this.camera.updateProjectionMatrix();
    }
  }
}
