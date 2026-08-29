/* Keyboard-accessible navigation, section state, HUD, and native scrolling. */
'use strict';

let initialized = false;

function initNav() {
  if (initialized) return;
  initialized = true;

  const menu = document.getElementById('menu');
  const navigation = document.getElementById('primary-navigation');
  const links = [...document.querySelectorAll('.navbar a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const hud = document.getElementById('hud-section');
  const scrollTop = document.getElementById('scroll-top');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sectionNames = {
    home: 'ARRIVAL', about: 'IDENTITY', skills: 'CAPABILITIES', education: 'FOUNDATION',
    work: 'PROJECT DISCOVERY', experience: 'EXPERIENCE', contact: 'OPEN CHANNEL',
  };

  function menuIsOpen() { return menu?.getAttribute('aria-expanded') === 'true'; }
  function closeMenu({ restoreFocus = false } = {}) {
    if (!menu || !navigation) return;
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('nav-toggle');
    document.body.classList.remove('nav-open');
    if (restoreFocus) menu.focus();
  }
  function openMenu() {
    if (!menu || !navigation) return;
    menu.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-label', 'Close navigation');
    navigation.classList.add('nav-toggle');
    document.body.classList.add('nav-open');
    navigation.querySelector('a')?.focus();
  }

  menu?.addEventListener('click', () => menuIsOpen() ? closeMenu() : openMenu());
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuIsOpen()) closeMenu({ restoreFocus: true });
  });
  document.addEventListener('pointerdown', (event) => {
    if (menuIsOpen() && !navigation.contains(event.target) && !menu.contains(event.target)) closeMenu();
  });

  function activateSection(id) {
    if (!id) return;
    links.forEach((link) => {
      const active = link.hash === `#${id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (hud && sectionNames[id]) hud.textContent = `// ${sectionNames[id]}`;
  }

  links.forEach((link) => link.addEventListener('click', (event) => {
    const target = document.querySelector(link.hash);
    if (!target) return;
    event.preventDefault();
    closeMenu();
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', link.hash);
  }));

  document.querySelectorAll('a[href^="#"]:not(.navbar a)').forEach((link) => link.addEventListener('click', (event) => {
    const target = document.querySelector(link.hash);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }));

  if ('IntersectionObserver' in window) {
    const visibility = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => visibility.set(entry.target.id, entry.intersectionRatio));
      const current = [...visibility].sort((a, b) => b[1] - a[1])[0];
      if (current?.[1] > 0) activateSection(current[0]);
    }, { rootMargin: '-25% 0px -55%', threshold: [0, .1, .25, .5, .75] });
    sections.forEach((section) => observer.observe(section));
  } else {
    const update = () => {
      const current = sections.reduce((best, section) => Math.abs(section.getBoundingClientRect().top - window.innerHeight * .3) < Math.abs(best.getBoundingClientRect().top - window.innerHeight * .3) ? section : best, sections[0]);
      activateSection(current?.id);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  window.addEventListener('section-change', (event) => activateSection(event.detail?.section || event.detail?.id));
  window.addEventListener('scroll', () => scrollTop?.classList.toggle('active', window.scrollY > window.innerHeight * .65), { passive: true });
  window.addEventListener('resize', () => { if (window.innerWidth > 767 && menuIsOpen()) closeMenu(); }, { passive: true });
  activateSection(location.hash.slice(1) || 'home');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNav, { once: true });
else initNav();

export { initNav };
