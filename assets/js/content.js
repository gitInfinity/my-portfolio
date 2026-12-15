/* Semantic content, service integrations, and accessible project dialogs. */
'use strict';

const GITHUB_USER = 'gitInfinity';
const projectCache = new Map();

const SKILL_ICONS = {
  'AI Engineering': ['M12 3v3m0 12v3M3 12h3m12 0h3', 'M8.5 8.5a5 5 0 1 0 7 0', 'M9 12h.01M15 12h.01'],
  'Backend Engineering': ['M4 4h16v6H4zM4 14h16v6H4z', 'M8 7h.01M8 17h.01'],
  Databases: ['M4 5c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Z', 'M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5', 'M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7'],
  'Tools & Integrations': ['M6 3v12', 'M6 7h7a3 3 0 0 1 3 3v11', 'M3 3h6v4H3z', 'M13 17h6v4h-6z'],
};
const DEFAULT_SKILL_ICON = ['M12 3v18M3 12h18'];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function lineIcon(paths) {
  const wrapper = element('span', 'line-icon');
  wrapper.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  paths.forEach((value) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', value);
    svg.append(path);
  });
  wrapper.append(svg);
  return wrapper;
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
    const groups = await fetchJSON('./skills.json');
    container.replaceChildren();
    groups.forEach(({ area, skills }) => {
      const card = element('article', 'skill-card');
      const header = element('div', 'skill-card__header');
      header.append(lineIcon(SKILL_ICONS[area] || DEFAULT_SKILL_ICON), element('h3', '', area));
      const tags = element('div', 'skill-tags');
      skills.forEach((name) => tags.append(element('span', 'skill-tag', name)));
      card.append(header, tags);
      container.append(card);
    });
  } catch (error) {
    console.warn('[content] Skills unavailable:', error);
    const message = element('p', 'loading-state', 'Skills are temporarily unavailable. They are also listed on the résumé.');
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

function makeProjectCard(project, index) {
  const article = element('article', 'project-card');
  const meta = element('div', 'project-card__meta');
  meta.append(
    element('span', 'project-card__index', String(index + 1).padStart(2, '0')),
    element('span', 'project-card__language', project.language || 'Public repository'),
  );
  const title = element('h3', '', project.name || 'Untitled repository');
  const description = element('p', 'project-card__description', project.description || 'No repository description provided.');
  const tags = element('div', 'tech-tags');
  if (project.language) tags.append(element('span', 'tech-tag', project.language));

  const actions = element('div', 'project-card__actions');
  const details = element('button', 'btn btn--secondary project-detail-btn', 'View details');
  details.type = 'button';
  details.dataset.project = project.name || '';
  details.setAttribute('aria-haspopup', 'dialog');
  actions.append(details);

  if (project.name?.toLowerCase() === 'medlineai') {
    const demo = element('button', 'btn btn--secondary project-view-btn', 'Watch demo');
    demo.type = 'button';
    demo.dataset.video = 'assets/videos/2026-07-28%2021-29-46.mkv';
    demo.dataset.project = project.name;
    demo.setAttribute('aria-haspopup', 'dialog');
    actions.append(demo);
  }

  const repoUrl = validExternalUrl(project.html_url);
  if (repoUrl) {
    const repository = element('a', 'btn btn--primary', 'Repository ↗');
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
  group.setAttribute('aria-label', 'Selected projects');

  const grid = element('div', 'projects-grid projects-grid--premium');
  projects.forEach((project, index) => grid.append(makeProjectCard(project, index)));
  group.append(grid);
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

/** Career wiki facts win over the hand-written details when both exist. */
async function projectDetail(name) {
  const [local, wiki] = await Promise.allSettled([
    import('../data/projects.js'),
    fetchJSON('./assets/data/wiki-projects.json'),
  ]);
  [local, wiki].forEach(({ reason }) => { if (reason) console.warn('[content] Extended project detail unavailable:', reason); });
  const detail = local.value?.PROJECT_DETAILS?.[name] || {};
  const fromWiki = wiki.value?.[name];
  if (!fromWiki) return detail;
  return {
    ...detail,
    architectureSummary: fromWiki.architectureSummary || detail.architectureSummary,
    technologies: fromWiki.technologies.length ? fromWiki.technologies : detail.technologies,
    verified: true,
  };
}

function initProjectDialog() {
  const panel = document.getElementById('project-detail-panel');
  const closeButton = document.getElementById('detail-close');
  if (!panel) return;
  const fields = {
    name: document.getElementById('detail-project-name'),
    architecture: document.getElementById('detail-architecture-summary'),
    architectureSection: document.getElementById('detail-architecture-section'),
    technologies: document.getElementById('detail-technologies'),
    technologiesSection: document.getElementById('detail-technologies-section'),
    repo: document.getElementById('detail-repo-link'),
  };
  const dialog = createDialogController(panel, closeButton);

  function setSection(section, visible) { if (section) section.hidden = !visible; }

  function populate({ name, repo, detail = {}, repository = {} }) {
    const verified = detail.verified === true;
    fields.name.textContent = name || repository.name || 'Project';

    const architecture = verified ? String(detail.architectureSummary || '') : '';
    fields.architecture.textContent = architecture;
    setSection(fields.architectureSection, Boolean(architecture));

    fields.technologies.replaceChildren();
    const technologies = verified && Array.isArray(detail.technologies)
      ? detail.technologies
      : [repository.language].filter(Boolean);
    technologies.forEach((technology) => fields.technologies.append(element('span', 'tech-tag', String(technology))));
    setSection(fields.technologiesSection, technologies.length > 0);

    const repoUrl = validExternalUrl(repository.html_url || repo || detail.repo);
    fields.repo.hidden = !repoUrl;
    if (repoUrl) fields.repo.href = repoUrl;
  }

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('.project-detail-btn');
    if (!button) return;
    const name = button.dataset.project;
    const repository = projectCache.get(name) || { name };
    const detail = await projectDetail(name);
    populate({ name, repository, detail });
    dialog.open(button);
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
    form.setAttribute('aria-busy', 'true');
    button.textContent = 'Sending…';
    status.textContent = 'Sending your message…';
    status.dataset.state = 'pending';
    try {
      if (!window.emailjs) throw new Error('Email service is unavailable');
      window.emailjs.init('HWsLF-MxP23TVwPoN');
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
      form.removeAttribute('aria-busy');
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
