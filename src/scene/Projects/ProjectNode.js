import * as THREE from 'three';

const NODE_STYLES = Object.freeze({
  inactive: { color: 0x252525, ring: 0x4a4a4a, opacity: 0.52, label: 0.58, scale: 1 },
  hovered: { color: 0xbdbdbd, ring: 0xf5f5f5, opacity: 0.9, label: 0.92, scale: 1.08 },
  selected: { color: 0xffffff, ring: 0xffffff, opacity: 1, label: 1, scale: 1.16 },
});

export class ProjectNode extends THREE.Group {
  constructor(projectData, worldPosition, options = {}) {
    super();
    this._name = projectData.name || 'PROJECT';
    this._repo = projectData.repo || null;
    this._detail = projectData.detail || null;
    this._state = 'inactive';
    this._targetScale = 1;
    this._reducedMotion = Boolean(options.reducedMotion);

    this._material = new THREE.MeshBasicMaterial({ color: NODE_STYLES.inactive.color });
    this._mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), this._material);
    this._mesh.userData.projectName = this._name;
    this._mesh.userData.projectRepo = this._repo;
    this._mesh.userData.isProjectNode = true;
    this.add(this._mesh);

    this._ringMaterial = new THREE.MeshBasicMaterial({
      color: NODE_STYLES.inactive.ring,
      transparent: true,
      opacity: NODE_STYLES.inactive.opacity,
      depthWrite: false,
    });
    this._ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.012, 6, 32),
      this._ringMaterial,
    );
    this._ring.rotation.x = Math.PI / 4;
    this.add(this._ring);

    this._labelSprite = this._makeLabel(this._name);
    this.add(this._labelSprite);
    this.position.set(worldPosition.x, worldPosition.y, worldPosition.z);
    this.userData.projectName = this._name;
    this.userData.isProjectNode = true;
  }

  setInactive() {
    this._setState('inactive');
  }

  setHovered() {
    if (this._state !== 'selected') this._setState('hovered');
  }

  setSelected() {
    this._setState('selected');
  }

  setReducedMotion(enabled) {
    this._reducedMotion = Boolean(enabled);
  }

  getState() { return this._state; }
  getProjectName() { return this._name; }
  getProjectRepo() { return this._repo; }
  getProjectDetail() { return this._detail; }
  getRaycastTarget() { return this._mesh; }

  getWorldPositionData() {
    const position = this.getWorldPosition(new THREE.Vector3());
    return { x: position.x, y: position.y, z: position.z };
  }

  update(deltaTime = 1 / 60) {
    const dt = Math.min(Math.max(deltaTime, 0), 0.1);
    const factor = this._reducedMotion ? 1 : 1 - Math.exp(-12 * dt);
    const scale = THREE.MathUtils.lerp(this.scale.x, this._targetScale, factor);
    this.scale.setScalar(scale);

    if (!this._reducedMotion) {
      this._ring.rotation.z += dt * (this._state === 'selected' ? 0.35 : 0.12);
    }
  }

  dispose() {
    this._mesh.geometry.dispose();
    this._material.dispose();
    this._ring.geometry.dispose();
    this._ringMaterial.dispose();
    if (this._labelSprite.material.map) this._labelSprite.material.map.dispose();
    this._labelSprite.material.dispose();
    this.clear();
  }

  _setState(state) {
    if (this._state === state) return;
    this._state = state;
    const style = NODE_STYLES[state];
    this._material.color.setHex(style.color);
    this._ringMaterial.color.setHex(style.ring);
    this._ringMaterial.opacity = style.opacity;
    this._labelSprite.material.opacity = style.label;
    this._targetScale = style.scale;
  }

  _makeLabel(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 96;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.font = '500 18px "JetBrains Mono", "Courier New", monospace';
    context.fillStyle = 'rgba(245, 245, 245, 0.72)';
    context.fillText('PROJECT', 18, 32);
    context.font = '600 27px "Inter", Arial, sans-serif';
    context.fillStyle = 'rgba(255, 255, 255, 0.96)';
    context.fillText(text.slice(0, 22), 18, 70);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      opacity: NODE_STYLES.inactive.label,
      depthTest: false,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(2.1, 0.525, 1);
    sprite.position.set(0, 0.46, 0);
    return sprite;
  }
}
