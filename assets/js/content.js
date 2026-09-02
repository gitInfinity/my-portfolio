/* Semantic content, service integrations, and accessible project dialogs. */
'use strict';

const GITHUB_USER = 'gitInfinity';
const projectCache = new Map();

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function validExternalUrl(value) {
  try {
    const url = new URL(value, window.location.href);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

async function loadSkills() {
  const container = document.getElementById('skillsContainer');
  if (!container) return;
  try {
    const skills = await fetchJSON('./skills.json');
    container.replaceChildren();
    skills.forEach((skill, index) => {
      const item = element('div', 'skill-item');
      const image = element('img');
      image.src = String(skill.icon || '');
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => image.remove(), { once: true });
      item.append(image, element('span', '', String(skill.name || 'Skill')), element('small', '', String(index + 1).padStart(2, '0')));
      container.append(item);
    });
  } catch (error) {
    console.warn('[content] Skills unavailable:', error);
    const message = element('p', 'loading-state', 'Capability manifest unavailable. Skills are listed on the résumé.');
    container.replaceChildren(message);
  } finally {
    container.setAttribute('aria-busy', 'false');
  }
}

async function premiumProjectNames() {
  try {
    const data = await fetchJSON('./projects.json');
    if (Array.isArray(data)) return data.map(String);
    if (Array.isArray(data?.premium)) return data.premium.map(String);
  } catch (error) {
    console.warn('[content] Premium project list unavailable:', error);
  }
  return [];
}

async function loadRepositories() {
  const premiumNames = await premiumProjectNames();
  const fallbackProject = (name) => ({
    name,
    description: 'Repository information is temporarily unavailable.',
    language: null,
    html_url: `https://github.com/${GITHUB_USER}/${encodeURIComponent(name)}`,
    homepage: null,
  });

  try {
    const repos = await fetchJSON(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=30`);
    const publicRepos = repos.filter((repo) => !repo.fork);
    return premiumNames.map((name) => (
      publicRepos.find((repo) => repo.name?.toLowerCase() === name.toLowerCase()) || fallbackProject(name)
    ));
  } catch (error) {
    console.warn('[content] GitHub API unavailable:', error);
    return premiumNames.map(fallbackProject);
  }
}

function makeProjectCard(project) {
  const article = element('article', 'project-card');
  const meta = element('div', 'project-card__meta');
  meta.append(element('span', 'project-card__language', project.language || 'Repository'));
  const title = element('h4', '', project.name || 'Untitled repository');
  const description = element('p', 'project-card__description', project.description || 'No repository description provided.');
  const tags = element('div', 'tech-tags');
  if (project.language) tags.append(element('span', 'tech-tag', project.language));

  const actions = element('div', 'project-card__actions');
  const details = element('button', 'btn project-detail-btn', 'Inspect project');
  details.type = 'button';
  details.dataset.project = project.name || '';
  details.setAttribute('aria-haspopup', 'dialog');
  actions.append(details);

  if (project.name?.toLowerCase() === 'medlineai') {
    const demo = element('button', 'btn project-view-btn', 'Watch demo');
    demo.type = 'button';
    demo.dataset.video = 'assets/videos/2026-07-28%2021-29-46.mkv';
    demo.dataset.project = project.name;
    demo.setAttribute('aria-haspopup', 'dialog');
    actions.append(demo);
  }

  const repoUrl = validExternalUrl(project.html_url);
  if (repoUrl) {
    const repository = element('a', 'btn', 'Repository ↗');
    repository.href = repoUrl;
    repository.target = '_blank';
    repository.rel = 'noopener noreferrer';
    repository.setAttribute('aria-label', `${project.name} repository (opens in a new tab)`);
    actions.append(repository);
  }

  article.append(meta, title, description, tags, actions);
  return article;
}

function makeProjectGroup(projects) {
  const group = element('section', 'project-group');
  const headingId = 'project-group-premium';
  group.setAttribute('aria-labelledby', headingId);

  const header = element('header', 'project-group__header');
  const heading = element('h3', '', 'Premium projects');
  heading.id = headingId;
  const description = element('p', '', 'Complete end-to-end systems.');
  header.append(heading, description);

  const grid = element('div', 'projects-grid projects-grid--premium');
  projects.forEach((project) => grid.append(makeProjectCard(project)));
  group.append(header, grid);
  return group;
}

async function loadProjects() {
  const container = document.getElementById('work-container');
  if (!container) return;
  try {
    const projects = await loadRepositories();
    container.replaceChildren();
    projectCache.clear();
    projects.forEach((project) => {
      projectCache.set(project.name, project);
    });
    if (projects.length) container.append(makeProjectGroup(projects));
    if (!projects.length) container.append(element('p', 'loading-state', 'No public repositories were returned. Use the GitHub link below to continue.'));
  } finally {
    container.setAttribute('aria-busy', 'false');
  }
}

function focusableElements(container) {
  return [...container.querySelectorAll('a[href], button:not([disabled]), video[controls], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter((node) => !node.hidden && node.getClientRects().length);
}

function createDialogController(layer, closeButton, { onClose } = {}) {
  if (!layer) return null;
  let returnFocus = null;

  function onKeydown(event) {
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const focusables = focusableElements(layer);
    if (!focusables.length) { event.preventDefault(); layer.querySelector('[tabindex="-1"]')?.focus(); return; }
    const first = focusables[0];
    const last = focusables.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function open(trigger) {
    returnFocus = trigger instanceof HTMLElement ? trigger : document.activeElement;
    document.querySelectorAll('.dialog-layer:not([hidden])').forEach((other) => { if (other !== layer) other.hidden = true; });
    layer.hidden = false;
    document.body.classList.add('dialog-open');
    document.addEventListener('keydown', onKeydown);
    requestAnimationFrame(() => (closeButton || layer.querySelector('[tabindex="-1"]'))?.focus());
  }

  function close({ restoreFocus = true } = {}) {
    if (layer.hidden) return;
    layer.hidden = true;
    document.body.classList.remove('dialog-open');
    document.removeEventListener('keydown', onKeydown);
    onClose?.();
    if (restoreFocus && returnFocus?.isConnected) returnFocus.focus();
  }

  closeButton?.addEventListener('click', () => close());
  layer.addEventListener('pointerdown', (event) => { if (event.target === layer) close(); });
  return { open, close };
}

function initVideoDialog() {
  const layer = document.getElementById('project-modal');
  const video = document.getElementById('project-modal-video');
  const title = document.getElementById('project-modal-title');
  const closeButton = document.getElementById('project-modal-close');
  if (!layer || !video) return;
  const dialog = createDialogController(layer, closeButton, {
    onClose: () => {
      video.pause();
      video.querySelectorAll('source').forEach((source) => { source.removeAttribute('src'); });
      video.load();
    },
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('.project-view-btn');
    if (!button) return;
    const source = String(button.dataset.video || '');
    const isMkv = source.toLowerCase().includes('.mkv');
    video.querySelectorAll('source').forEach((node) => {
      const matches = (isMkv && node.type === 'video/x-matroska') || (!isMkv && node.type === 'video/mp4');
      if (matches) node.src = source;
    });
    video.load();
    title.textContent = `${button.dataset.project || 'Project'} — demo`;
    dialog.open(button);
  });
}

function initProjectDialog() {
  const panel = document.getElementById('project-detail-panel');
  const closeButton = document.getElementById('detail-close');
  if (!panel) return;
  const fields = {
    name: document.getElementById('detail-project-name'),
    language: document.getElementById('detail-project-lang'),
    description: document.getElementById('detail-description'),
    architecture: document.getElementById('detail-architecture-list'),
    architectureSection: document.getElementById('detail-architecture-section'),
    problem: document.getElementById('detail-problem'),
    problemSection: document.getElementById('detail-problem-section'),
    solution: document.getElementById('detail-solution'),
    solutionSection: document.getElementById('detail-solution-section'),
    technologies: document.getElementById('detail-technologies'),
    technologiesSection: document.getElementById('detail-technologies-section'),
    results: document.getElementById('detail-results'),
    resultsSection: document.getElementById('detail-results-section'),
    repo: document.getElementById('detail-repo-link'),
    demo: document.getElementById('detail-demo-link'),
  };
  let notifySceneOnClose = false;
  const dialog = createDialogController(panel, closeButton, {
    onClose: () => {
      if (notifySceneOnClose) window.dispatchEvent(new CustomEvent('project-deselected', { detail: { source: 'dom' } }));
      notifySceneOnClose = false;
    },
  });

  function setSection(section, visible) { if (section) section.hidden = !visible; }

  function populate({ name, repo, detail = {}, repository = {} }) {
    const verified = detail.verified === true;
    fields.name.textContent = name || repository.name || 'Project';
    fields.language.textContent = repository.language || (verified ? detail.language : '') || 'Public repository';
    fields.description.textContent = repository.description || detail.description || 'Open the repository for the current project documentation.';

    fields.architecture.replaceChildren();
    const architecture = verified && Array.isArray(detail.architecture) ? detail.architecture : [];
    architecture.forEach((step) => fields.architecture.append(element('li', '', String(step))));
    setSection(fields.architectureSection, architecture.length > 0);

    const problem = verified ? String(detail.problem || '') : '';
    const solution = verified ? String(detail.solution || '') : '';
    fields.problem.textContent = problem;
    fields.solution.textContent = solution;
    setSection(fields.problemSection, Boolean(problem));
    setSection(fields.solutionSection, Boolean(solution));

    fields.technologies.replaceChildren();
    const technologies = repository.language ? [repository.language] : (verified && Array.isArray(detail.technologies) ? detail.technologies : []);
    technologies.forEach((technology) => fields.technologies.append(element('span', 'tech-tag', String(technology))));
    setSection(fields.technologiesSection, technologies.length > 0);

    // Metrics remain hidden unless data explicitly declares that it was verified.
    fields.results.replaceChildren();
    const results = detail.resultsVerified === true ? (Array.isArray(detail.results) ? detail.results : [detail.results]).filter(Boolean) : [];
    results.forEach((result) => fields.results.append(element('p', '', String(result))));
    setSection(fields.resultsSection, results.length > 0);

    const repoUrl = validExternalUrl(repository.html_url || repo || detail.repo);
    fields.repo.hidden = !repoUrl;
    if (repoUrl) fields.repo.href = repoUrl;
    const demoUrl = verified ? validExternalUrl(detail.demo) : '';
    fields.demo.hidden = !demoUrl;
    if (demoUrl) fields.demo.href = demoUrl;
  }

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('.project-detail-btn');
    if (!button) return;
    const name = button.dataset.project;
    const repository = projectCache.get(name) || { name };
    let detail = {};
    try { detail = (await import('../data/projects.js')).PROJECT_DETAILS?.[name] || {}; }
    catch (error) { console.warn('[content] Extended project detail unavailable:', error); }
    populate({ name, repository, detail });
    notifySceneOnClose = true;
    dialog.open(button);
    window.dispatchEvent(new CustomEvent('project-selected', { detail: { name, repo: repository.html_url, source: 'dom' } }));
  });

  window.addEventListener('project-selected', (event) => {
    if (event.detail?.source === 'dom') return;
    const name = event.detail?.name;
    populate({ ...event.detail, repository: projectCache.get(name) || {} });
    notifySceneOnClose = true;
    dialog.open(document.activeElement);
  });
  window.addEventListener('project-deselected', (event) => {
    if (event.detail?.source === 'dom') return;
    notifySceneOnClose = false;
    dialog.close();
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('contact-status');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = 'Sending your message…';
    status.dataset.state = 'pending';
    try {
      if (!window.emailjs) throw new Error('Email service is unavailable');
      window.emailjs.init('user_TTDmetQLYgWCLzHTDgqxm');
      await window.emailjs.sendForm('contact_service', 'template_contact', form);
      form.reset();
      status.textContent = 'Message sent. Thank you — I’ll get back to you soon.';
      status.dataset.state = 'success';
    } catch (error) {
      console.error('[content] Email send failed:', error);
      status.textContent = 'The message could not be sent. Please email me directly instead.';
      status.dataset.state = 'error';
    } finally {
      button.disabled = false;
      button.innerHTML = original;
    }
  });
}

function initPageTitle() {
  document.addEventListener('visibilitychange', () => {
    const favicon = document.getElementById('favicon');
    const visible = document.visibilityState === 'visible';
    document.title = visible ? 'Muhammad Rouhan | AI Systems Engineer' : 'Muhammad Rouhan — Portfolio';
    favicon?.setAttribute('href', visible ? 'assets/images/favicon.png' : 'assets/images/favhand.png');
  });
}

async function initContent() {
  initVideoDialog();
  initProjectDialog();
  initContactForm();
  initPageTitle();
  await Promise.allSettled([loadSkills(), loadProjects()]);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initContent, { once: true });
else initContent();
