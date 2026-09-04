// src/scene/Camera/CameraStates.js
// Camera state keyframe data per 05-camera.md §4.
// Each state defines: position, target, fov, movementIntensity, and a description.
// The camera rig interpolates between these based on scroll progress.

export const CameraState = {
  ARRIVAL:           'ARRIVAL',
  ORBIT:             'ORBIT',
  IDENTITY:          'IDENTITY',
  PROJECT_DISCOVERY: 'PROJECT_DISCOVERY',
  PROJECT_ENTRY:     'PROJECT_ENTRY',
  EXPERIENCE:        'EXPERIENCE',
  CONTACT:           'CONTACT',
};

export const CAMERA_STATE_ORDER = Object.freeze([
  CameraState.ARRIVAL,
  CameraState.ORBIT,
  CameraState.IDENTITY,
  CameraState.PROJECT_DISCOVERY,
  CameraState.PROJECT_ENTRY,
  CameraState.EXPERIENCE,
  CameraState.CONTACT,
]);

// Scroll progress (0–1) at which each state begins.
export const STATE_TRANSITIONS = Object.freeze({
  [CameraState.ARRIVAL]:           0.00,
  [CameraState.ORBIT]:             0.15,
  [CameraState.IDENTITY]:          0.30,
  [CameraState.PROJECT_DISCOVERY]: 0.45,
  [CameraState.PROJECT_ENTRY]:     0.65,
  [CameraState.EXPERIENCE]:        0.80,
  [CameraState.CONTACT]:           0.92,
});

export const SECTION_THRESHOLDS = Object.freeze(
  CAMERA_STATE_ORDER.map((state) => STATE_TRANSITIONS[state]),
);

// Keyframe data for each camera state.
// position: { x, y, z } world position
// target:   { x, y, z } look-at point in world space
// fov:      vertical field of view in degrees
// movementIntensity: 0 (static) – 1 (full parallax / orbit influence)
export const CAMERA_STATES = {
  [CameraState.ARRIVAL]: {
    position:            { x: 3.2, y: 5.4, z: 5.4 },
    target:              { x: -1.2, y: -0.2, z: 0 },
    fov:                 48,
    movementIntensity:   0.05,
    description: 'Distant establishing shot — black hole feels enormous, large negative space.',
  },

  [CameraState.ORBIT]: {
    position:            { x: 5.8, y: 3.8, z: 8.2 },
    target:              { x: -0.8, y: 0, z: 0 },
    fov:                 54,
    movementIntensity:   0.15,
    description: 'Slow drift around the black hole — reveals disk, creates spatial context.',
  },

  [CameraState.IDENTITY]: {
    position:            { x: -3,  y: 1,   z: 7  },
    target:              { x: 0,   y: 0.5, z: 0  },
    fov:                 55,
    movementIntensity:   0.08,
    description: 'Stable, readable — environment recedes, typography takes focus.',
  },

  [CameraState.PROJECT_DISCOVERY]: {
    position:            { x: 4,   y: 2,   z: 9  },
    target:              { x: 1,   y: 0,   z: 0  },
    fov:                 56,
    movementIntensity:   0.20,
    description: 'Projects emerge spatially — camera begins revealing BH→project relationships.',
  },

  [CameraState.PROJECT_ENTRY]: {
    position:            { x: 1.5, y: 0.5, z: 4  },
    target:              { x: 2,   y: 0.5, z: 0  },
    fov:                 50,
    movementIntensity:   0.30,
    description: 'Selected project dominates — surrounding environment de-emphasizes.',
  },

  [CameraState.EXPERIENCE]: {
    position:            { x: -2,  y: 1.5, z: 7  },
    target:              { x: 0,   y: 0,   z: 0  },
    fov:                 58,
    movementIntensity:   0.10,
    description: 'Calm pullback — readable, camera settles, environment visible.',
  },

  [CameraState.CONTACT]: {
    position:            { x: 0,   y: 0.5, z: 6  },
    target:              { x: 0,   y: 0,   z: 0  },
    fov:                 60,
    movementIntensity:   0.05,
    description: 'Journey concludes — environment calm, UI is primary layer.',
  },
};
