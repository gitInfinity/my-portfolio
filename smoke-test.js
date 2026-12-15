const path = require('node:path');
const { chromium } = require('playwright');

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:8000';
const projectConfig = require(path.join(__dirname, 'projects.json'));
const expectedProjects = projectConfig.premium || [];
const expectedSkillGroups = require(path.join(__dirname, 'skills.json'));
const expectedSkills = expectedSkillGroups.flatMap(group => group.skills);

function watchPage(page, errors) {
  page.on('console', message => {
    const value = message.text();
    if (message.type() === 'error' && !value.startsWith('Failed to load resource:')) errors.push(value);
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => {
    const expectedVideoAbort = request.url().toLowerCase().endsWith('.mkv')
      && request.failure().errorText === 'net::ERR_ABORTED';
    if (request.url().startsWith(baseUrl) && !expectedVideoAbort) {
      errors.push(`LOCAL REQUEST FAILED: ${request.url()} — ${request.failure().errorText}`);
    }
  });
}

async function loadPortfolio(page) {
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => document.querySelectorAll('#skillsContainer .skill-tag').length > 0);
  await page.waitForFunction(() => document.querySelectorAll('#work-container .project-card').length > 0);
}

(async () => {
  const failures = [];
  let browser;

  try {
    browser = await chromium.launch({ args: ['--no-sandbox'] });

    const desktopErrors = [];
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    watchPage(desktop, desktopErrors);
    await loadPortfolio(desktop);

    const desktopState = await desktop.evaluate(() => {
      const skillTag = document.querySelector('.skill-tag');
      const experienceTag = document.querySelector('.experience-tags span');
      const mainElements = [...document.querySelectorAll('main *')];
      return {
        heading: document.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim(),
        skills: document.querySelectorAll('.skill-tag').length,
        skillGroups: document.querySelectorAll('.skill-card').length,
        projects: document.querySelectorAll('.project-card').length,
        projectOrder: [...document.querySelectorAll('.project-card h3')].map(node => node.textContent.trim()),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        bodyBackground: getComputedStyle(document.body).backgroundColor,
        skillTagBackground: skillTag ? getComputedStyle(skillTag).backgroundColor : '',
        experienceTagBackground: experienceTag ? getComputedStyle(experienceTag).backgroundColor : '',
        experienceTagBorder: experienceTag ? getComputedStyle(experienceTag).borderTopWidth : '',
        visibleBackgroundImage: mainElements.some(node => getComputedStyle(node).backgroundImage !== 'none'),
        hirePulseAnimation: getComputedStyle(document.querySelector('.hire-badge .status-dot')).animationName,
      missingInternalLinks: [...document.querySelectorAll('a')]
        .map(node => node.getAttribute('href'))
        .filter(href => href?.startsWith('#') && !document.querySelector(href)),
      portraitLoaded: Boolean(document.querySelector('.portrait-circle img')?.naturalWidth),
      landmarks: {
        main: document.querySelectorAll('main').length,
        footer: document.querySelectorAll('footer').length,
        navigation: document.querySelectorAll('nav').length,
      },
      };
    });

    const detailButton = desktop.locator('.project-detail-btn').first();
    await detailButton.click();
    await desktop.locator('#project-detail-panel').waitFor({ state: 'visible' });
    const dialogOpened = await desktop.locator('#project-detail-panel').isVisible();
    const detailState = await desktop.evaluate(() => ({
      architecture: document.getElementById('detail-architecture-summary')?.textContent.trim(),
      technologies: document.querySelectorAll('#detail-technologies .tech-tag').length,
    }));
    await desktop.keyboard.press('Escape');
    await desktop.locator('#project-detail-panel').waitFor({ state: 'hidden' });
    const dialogClosed = await desktop.locator('#project-detail-panel').isHidden();
    const focusReturned = await detailButton.evaluate(node => document.activeElement === node);

    const videoButton = desktop.locator('.project-view-btn');
    await videoButton.click();
    await desktop.locator('#project-modal').waitFor({ state: 'visible' });
    const videoOpened = await desktop.locator('#project-modal').isVisible();
    await desktop.keyboard.press('Escape');
    const videoClosed = await desktop.locator('#project-modal').isHidden();
    const videoFocusReturned = await videoButton.evaluate(node => document.activeElement === node);
    const formInvalid = await desktop.locator('#contact-form').evaluate(form => !form.checkValidity());

    const mobileErrors = [];
    const mobile = await browser.newPage({ viewport: { width: 320, height: 800 }, isMobile: true });
    watchPage(mobile, mobileErrors);
    await loadPortfolio(mobile);
    const mobileState = await mobile.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      menuVisible: getComputedStyle(document.getElementById('menu')).display !== 'none',
      portraitWidth: document.querySelector('.portrait-circle')?.getBoundingClientRect().width,
    }));
    await mobile.locator('#menu').click();
    const menuExpanded = await mobile.locator('#menu').getAttribute('aria-expanded');
    const mobileNavVisible = await mobile.locator('#primary-navigation').isVisible();
    await mobile.locator('.navbar a[href="#skills"]').click();
    const menuClosed = await mobile.locator('#menu').getAttribute('aria-expanded');

    const reducedContext = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    });
    const reduced = await reducedContext.newPage();
    await loadPortfolio(reduced);
    const reducedState = await reduced.evaluate(() => ({
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      transition: getComputedStyle(document.querySelector('.btn')).transitionDuration,
      hirePulseAnimation: getComputedStyle(document.querySelector('.hire-badge .status-dot')).animationName,
    }));
    await reducedContext.close();

    const notFoundErrors = [];
    const notFound = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    watchPage(notFound, notFoundErrors);
    await notFound.goto(`${baseUrl}/404.html`, { waitUntil: 'load', timeout: 30000 });
    const notFoundState = await notFound.evaluate(() => ({
      heading: document.querySelector('h1')?.textContent.trim(),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      background: getComputedStyle(document.body).backgroundColor,
    }));

    const allErrors = [...desktopErrors, ...mobileErrors, ...notFoundErrors];
    console.log('Desktop:', desktopState);
    console.log('Project details:', { opened: dialogOpened, escaped: dialogClosed, focusReturned, ...detailState });
    console.log('Video dialog:', { opened: videoOpened, escaped: videoClosed, focusReturned: videoFocusReturned });
    console.log('Mobile:', { ...mobileState, menuExpanded, mobileNavVisible, menuClosed });
    console.log('Reduced motion:', reducedState);
    console.log('404:', notFoundState);
    console.log('Errors:', allErrors.length ? allErrors.join('\n  ') : 'none');

    if (desktopState.skills !== expectedSkills.length || desktopState.skillGroups !== expectedSkillGroups.length) failures.push('skills data or grouping');
    if (desktopState.projects !== expectedProjects.length) failures.push('unexpected project count');
    if (desktopState.projectOrder.join('|') !== expectedProjects.join('|')) failures.push('project priority order');
    if (desktopState.overflow > 1 || mobileState.overflow > 1 || notFoundState.overflow > 1) failures.push('horizontal overflow');
    if (desktopState.bodyBackground !== 'rgb(255, 255, 255)') failures.push('light page background');
    if (desktopState.skillTagBackground !== 'rgb(240, 240, 241)') failures.push('filled skill tag treatment');
    if (desktopState.experienceTagBackground && (desktopState.experienceTagBackground !== 'rgb(255, 255, 255)' || desktopState.experienceTagBorder !== '1px')) failures.push('outlined experience tag treatment');
    if (desktopState.visibleBackgroundImage) failures.push('gradient or background image present');
    if (!desktopState.hirePulseAnimation.includes('hire-status-core')) failures.push('availability pulse');
    if (desktopState.missingInternalLinks.length) failures.push('broken internal link');
    if (!desktopState.portraitLoaded) failures.push('portrait image');
    if (desktopState.landmarks.main !== 1 || desktopState.landmarks.footer !== 1 || desktopState.landmarks.navigation < 2) failures.push('semantic landmarks');
    if (!dialogOpened || !dialogClosed || !focusReturned) failures.push('project dialog keyboard flow');
    if (!detailState.architecture || detailState.technologies === 0) failures.push('verified project detail');
    if (!videoOpened || !videoClosed || !videoFocusReturned) failures.push('video dialog keyboard flow');
    if (!formInvalid) failures.push('contact form required validation');
    if (!mobileState.menuVisible || menuExpanded !== 'true' || !mobileNavVisible || menuClosed !== 'false') failures.push('mobile navigation');
    if (!mobileState.portraitWidth || mobileState.portraitWidth > 320) failures.push('mobile portrait sizing');
    if (reducedState.scrollBehavior !== 'auto') failures.push('reduced-motion scrolling');
    if (reducedState.hirePulseAnimation !== 'none') failures.push('reduced-motion availability pulse');
    if (!notFoundState.heading || notFoundState.background !== 'rgb(255, 255, 255)') failures.push('not-found page');
    if (allErrors.length) failures.push('browser errors');
  } catch (error) {
    failures.push(error.stack || error.message);
  } finally {
    await browser?.close();
  }

  if (failures.length) {
    console.error(`QA failures:\n- ${failures.join('\n- ')}`);
    process.exitCode = 1;
  } else {
    console.log('Portfolio QA passed.');
  }
})();
