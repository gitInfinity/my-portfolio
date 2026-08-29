import * as THREE from 'three';
import { ProjectNode } from './ProjectNode.js';

export const PROJECT_STATES = Object.freeze({
  HIDDEN: 'hidden',
  DISCOVERY: 'discovery',
  ENTRY: 'entry',
});

const GITHUB_REPOS_URL = 'https://api.github.com/users/gitInfinity/repos?sort=updated&per_page=20';
const PROJECT_SECTIONS = new Set(['PROJECT_DISCOVERY', 'PROJECT_ENTRY']);

export class ProjectField extends THREE.Group {
  constructor(scene, options = {}) {
    super();
    if (!scene) throw new Error('[ProjectField] scene is required');

    this._scene = scene;
    this._nodes = [];
    this._hitTargets = [];
    this._nodeByMesh = new WeakMap();
    this._raycaster = new THREE.Raycaster();
    this._pointer = new THREE.Vector2(2, 2);
    this._pointerActive = false;
    this._selected = null;
    this._hovered = null;
    this._state = PROJECT_STATES.HIDDEN;
    this._sectionActive = false;
    this._raycastAccumulator = 0;
    this._detailMap = {};
    this._loaded = false;
    this._loadPromise = null;
    this._pendingSelection = null;
    this._maxNodes = Number.isFinite(options.maxNodes) ? Math.max(1, options.maxNodes) : 10;
    this._motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._coarsePointerQuery = window.matchMedia('(pointer: coarse)');
    this._reducedMotion = this._motionQuery.matches;
    this._abortController = new AbortController();

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onDocumentClick = this._onDocumentClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onSectionChange = this._onSectionChange.bind(this);
    this._onMotionPreference = this._onMotionPreference.bind(this);
    this._onSelectionRequest = this._onSelectionRequest.bind(this);

    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    document.addEventListener('click', this._onDocumentClick);
    document.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('section-change', this._onSectionChange);
    window.addEventListener('project-select-request', this._onSelectionRequest);
    if (this._motionQuery.addEventListener) {
      this._motionQuery.addEventListener('change', this._onMotionPreference);
    } else {
      this._motionQuery.addListener(this._onMotionPreference);
    }

    this.visible = false;
    window.dispatchEvent(new CustomEvent('section-state-request'));
  }

  async load() {
    if (this._loaded) return this._nodes;
    if (this._loadPromise) return this._loadPromise;
    this._loadPromise = this._loadProjects();
    return this._loadPromise;
  }

  async _loadProjects() {
    let projectDetails = {};
    try {
      // ProjectField lives three directories below the repository root.
      const module = await import('../../../assets/data/projects.js');
      projectDetails = module.PROJECT_DETAILS || {};
    } catch (error) {
      console.warn('[ProjectField] Local project metadata unavailable:', error);
    }
    this._detailMap = projectDetails;

    let githubProjects = [];
    try {
      const response = await fetch(GITHUB_REPOS_URL, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: this._abortController.signal,
      });
      if (response.ok) githubProjects = (await response.json()).filter((project) => !project.fork);
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.info('[ProjectField] Using local project list; GitHub metadata is unavailable.');
      }
    }

    const projects = this._mergeProjectData(projectDetails, githubProjects).slice(0, this._maxNodes);
    projects.forEach((project, index) => this._addProjectNode(project, index, projects.length));
    this._loaded = true;

    window.dispatchEvent(new CustomEvent('project-field-ready', {
      detail: { count: this._nodes.length, projects: this._nodes.map((node) => node.getProjectName()) },
    }));

    if (this._pendingSelection) {
      const pending = this._pendingSelection;
      this._pendingSelection = null;
      this.selectByName(pending);
    }
    return this._nodes;
  }

  selectByName(name) {
    if (!name) return false;
    if (!this._loaded) {
      this._pendingSelection = name;
      return false;
    }
    const normalizedName = String(name).toLowerCase();
    const node = this._nodes.find((candidate) => candidate.getProjectName().toLowerCase() === normalizedName);
    if (!node) return false;
    this.selectNode(node);
    return true;
  }

  selectNode(node) {
    if (!node || !this._nodes.includes(node)) return;
    if (this._selected && this._selected !== node) this._selected.setInactive();
    node.setSelected();
    this._selected = node;
    this._hovered = null;
    this._state = PROJECT_STATES.ENTRY;
    this.visible = true;

    const detail = this._buildEventDetail(node);
    window.dispatchEvent(new CustomEvent('project-selected', { detail }));
    window.dispatchEvent(new CustomEvent('project-selection-change', {
      detail: { selected: true, ...detail },
    }));
  }

  deselect() {
    if (!this._selected) return;
    const previousName = this._selected.getProjectName();
    this._selected.setInactive();
    this._selected = null;
    this._state = this._sectionActive ? PROJECT_STATES.DISCOVERY : PROJECT_STATES.HIDDEN;
    this.visible = this._sectionActive;
    window.dispatchEvent(new CustomEvent('project-deselected', { detail: { name: previousName } }));
    window.dispatchEvent(new CustomEvent('project-selection-change', {
      detail: { selected: false, name: previousName },
    }));
  }

  getSelectedDetail() {
    return this._selected ? this._selected.getProjectDetail() : null;
  }

  setReducedMotion(enabled) {
    this._reducedMotion = Boolean(enabled);
    this._nodes.forEach((node) => node.setReducedMotion(this._reducedMotion));
  }

  getNodes() {
    return [...this._nodes];
  }

  getNodeByName(name) {
    if (!name) return null;
    const normalizedName = String(name).toLowerCase();
    return this._nodes.find((node) => node.getProjectName().toLowerCase() === normalizedName) || null;
  }

  update(deltaTime = 1 / 60) {
    this._nodes.forEach((node) => node.update(deltaTime));
    if (this._state !== PROJECT_STATES.DISCOVERY || !this._pointerActive || this._coarsePointerQuery.matches) return;

    this._raycastAccumulator += Math.min(Math.max(deltaTime, 0), 0.1);
    if (this._raycastAccumulator < 1 / 24) return;
    this._raycastAccumulator = 0;

    const node = this._raycastNode();
    if (node === this._hovered) return;
    if (this._hovered && this._hovered !== this._selected) this._hovered.setInactive();
    this._hovered = node;
    if (this._hovered) this._hovered.setHovered();
  }

  dispose() {
    this._abortController.abort();
    window.removeEventListener('pointermove', this._onPointerMove);
    document.removeEventListener('click', this._onDocumentClick);
    document.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('section-change', this._onSectionChange);
    window.removeEventListener('project-select-request', this._onSelectionRequest);
    if (this._motionQuery.removeEventListener) {
      this._motionQuery.removeEventListener('change', this._onMotionPreference);
    } else {
      this._motionQuery.removeListener(this._onMotionPreference);
    }
    this._nodes.forEach((node) => node.dispose());
    this.clear();
    this._nodes.length = 0;
    this._hitTargets.length = 0;
    this._selected = null;
    this._hovered = null;
  }

  _mergeProjectData(details, githubProjects) {
    const githubByName = new Map(githubProjects.map((project) => [project.name.toLowerCase(), project]));
    const merged = [];

    Object.entries(details).forEach(([name, detail]) => {
      const github = githubByName.get(name.toLowerCase());
      const verifiedDetail = {
        ...detail,
        description: github?.description || detail.description,
        language: github?.language || detail.language || null,
      };
      merged.push({
        name,
        repo: github?.html_url || detail.repo || null,
        description: verifiedDetail.description || '',
        language: verifiedDetail.language,
        stars: github?.stargazers_count ?? null,
        detail: verifiedDetail,
      });
      githubByName.delete(name.toLowerCase());
    });

    githubProjects.forEach((project) => {
      if (!githubByName.has(project.name.toLowerCase())) return;
      merged.push({
        name: project.name,
        repo: project.html_url,
        description: project.description || 'Description not published.',
        language: project.language || null,
        stars: project.stargazers_count,
        detail: {
          name: project.name,
          description: project.description || 'Description not published.',
          language: project.language || null,
          problem: null,
          solution: null,
          architecture: [],
          technologies: project.language ? [project.language] : [],
          results: null,
          repo: project.html_url,
          demo: project.homepage || null,
        },
      });
      githubByName.delete(project.name.toLowerCase());
    });
    return merged;
  }

  _addProjectNode(project, index, total) {
    const node = new ProjectNode(project, this._getPositionForIndex(index, total), {
      reducedMotion: this._reducedMotion,
    });
    const mesh = node.getRaycastTarget();
    this._nodes.push(node);
    this._hitTargets.push(mesh);
    this._nodeByMesh.set(mesh, node);
    this.add(node);
  }

  _getPositionForIndex(index, total) {
    // Deterministic constellation: golden-angle spacing avoids a mechanical ring and
    // supports any project count without assigning meaning to a hard-coded coordinate.
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const angle = index * goldenAngle + 0.35;
    const normalized = total > 1 ? index / (total - 1) : 0.5;
    const radius = 3.65 + (index % 3) * 0.72;
    return {
      x: Math.cos(angle) * radius,
      y: (normalized - 0.5) * 2.4 + Math.sin(angle * 0.5) * 0.45,
      z: 0.65 + Math.sin(angle) * 1.65,
    };
  }

  _onPointerMove(event) {
    if (this._state !== PROJECT_STATES.DISCOVERY) return;
    this._pointerActive = true;
    this._setPointer(event.clientX, event.clientY);
  }

  _onDocumentClick(event) {
    const projectButton = event.target.closest?.('[data-project].project-detail-btn');
    if (projectButton) {
      this.selectByName(projectButton.dataset.project);
      return;
    }

    if (event.target.closest?.('#detail-close') || event.target.id === 'project-detail-panel') {
      this.deselect();
      return;
    }

    if (this._state !== PROJECT_STATES.DISCOVERY) return;
    if (event.target.closest?.('a, button, input, textarea, select, summary, [role="button"]')) return;
    this._setPointer(event.clientX, event.clientY);
    const node = this._raycastNode();
    if (node) this.selectNode(node);
  }

  _onKeyDown(event) {
    if (event.key === 'Escape') this.deselect();
  }

  _onSelectionRequest(event) {
    this.selectByName(event.detail?.name);
  }

  _onSectionChange(event) {
    const active = PROJECT_SECTIONS.has(event.detail?.sectionName);
    if (!active && this._selected) this.deselect();
    this._sectionActive = active;
    this._state = active
      ? (this._selected ? PROJECT_STATES.ENTRY : PROJECT_STATES.DISCOVERY)
      : PROJECT_STATES.HIDDEN;
    this.visible = active;
    if (!active) this._clearHover();
  }

  _onMotionPreference(event) {
    this.setReducedMotion(event.matches);
  }

  _setPointer(clientX, clientY) {
    this._pointer.set(
      (clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
      -(clientY / Math.max(window.innerHeight, 1)) * 2 + 1,
    );
  }

  _raycastNode() {
    const camera = this._scene.userData.camera || this._scene.__camera;
    if (!camera || this._hitTargets.length === 0) return null;
    this._raycaster.setFromCamera(this._pointer, camera);
    const hit = this._raycaster.intersectObjects(this._hitTargets, false)[0];
    return hit ? this._nodeByMesh.get(hit.object) || null : null;
  }

  _clearHover() {
    if (this._hovered && this._hovered !== this._selected) this._hovered.setInactive();
    this._hovered = null;
    this._pointerActive = false;
    this._pointer.set(2, 2);
  }

  _buildEventDetail(node) {
    return {
      name: node.getProjectName(),
      repo: node.getProjectRepo(),
      detail: node.getProjectDetail(),
      worldPosition: node.getWorldPositionData(),
      source: 'project-field',
    };
  }
}
