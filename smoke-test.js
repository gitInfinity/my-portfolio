const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:8000';
const artifacts = path.join(__dirname, 'qa-artifacts');
const projectConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'projects.json'), 'utf8'));
const expectedPremiumProjects = projectConfig.premium || [];
fs.mkdirSync(artifacts, { recursive: true });

function watchPage(page, errors) {
  page.on('console', message => {
    const text = message.text();
    if (message.type() === 'error' && !text.startsWith('Failed to load resource:')) errors.push(text);
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => {
    if (request.url().startsWith(baseUrl)) {
      errors.push(`LOCAL REQUEST FAILED: ${request.url()} — ${request.failure().errorText}`);
    }
  });
}

async function loadPortfolio(page) {
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  try {
    await page.waitForFunction(() => {
      const root = document.documentElement;
      return root.classList.contains('webgl-ready') || root.classList.contains('no-webgl');
    }, null, { timeout: 15000 });
  } catch (error) {
    const runtime = await page.evaluate(() => ({
      rootClass: document.documentElement.className,
      sceneStatus: document.getElementById('scene-status')?.textContent,
      scripts: [...document.scripts].map((script) => script.src || script.type || 'inline'),
    }));
    throw new Error(`${error.message}\nRuntime state: ${JSON.stringify(runtime)}`);
  }
  await page.waitForFunction(() => document.querySelectorAll('#skillsContainer .skill-item').length > 0);
  await page.waitForFunction(() => document.querySelectorAll('#work-container .project-card').length > 0);
}

async function measureFrameCadence(page, durationMs = 1500) {
  return page.evaluate(duration => new Promise(resolve => {
    let frames = 0;
    const start = performance.now();
    function frame(now) {
      frames += 1;
      if (now - start >= duration) {
        const elapsed = now - start;
        resolve({ fps: frames / (elapsed / 1000), frameTimeMs: elapsed / frames });
        return;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }), durationMs);
}

(async () => {
  let browser;
  let fallbackBrowser;
  const failures = [];
  try {
    browser = await chromium.launch({ args: ['--no-sandbox'] });

    const desktopErrors = [];
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    watchPage(desktop, desktopErrors);
    await loadPortfolio(desktop);
    const desktopMetrics = await measureFrameCadence(desktop);
    const desktopState = await desktop.evaluate(() => ({
      title: document.title,
      webglReady: document.documentElement.classList.contains('webgl-ready'),
      skills: document.querySelectorAll('#skillsContainer .skill-item').length,
      projects: document.querySelectorAll('#work-container .project-card').length,
      projectOrder: [...document.querySelectorAll('#work-container .project-card h4')].map((heading) => heading.textContent.trim()),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    await desktop.screenshot({ path: path.join(artifacts, 'desktop-hero.png'), fullPage: false });
    await desktop.screenshot({ path: path.join(artifacts, 'desktop.png'), fullPage: true });

    const detailButton = desktop.locator('.project-detail-btn').first();
    await detailButton.click();
    const dialogOpened = await desktop.locator('#project-detail-panel').isVisible();
    await desktop.keyboard.press('Escape');
    const dialogClosed = await desktop.locator('#project-detail-panel').isHidden();
    await desktop.locator('#work').scrollIntoViewIfNeeded();
    await desktop.waitForTimeout(1200);
    await desktop.screenshot({ path: path.join(artifacts, 'desktop-work.png'), fullPage: false });

    const mobileErrors = [];
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    watchPage(mobile, mobileErrors);
    await loadPortfolio(mobile);
    const mobileState = await mobile.evaluate(() => ({
      webglReady: document.documentElement.classList.contains('webgl-ready'),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      menuVisible: getComputedStyle(document.getElementById('menu')).display !== 'none',
    }));
    await mobile.locator('#menu').click();
    const menuExpanded = await mobile.locator('#menu').getAttribute('aria-expanded');
    await mobile.screenshot({ path: path.join(artifacts, 'mobile-menu.png'), fullPage: false });
    await mobile.locator('#menu').click();
    await mobile.screenshot({ path: path.join(artifacts, 'mobile.png'), fullPage: true });

    const reducedErrors = [];
    const reducedContext = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    });
    const reduced = await reducedContext.newPage();
    watchPage(reduced, reducedErrors);
    await loadPortfolio(reduced);
    const reducedReady = await reduced.evaluate(() => document.documentElement.classList.contains('webgl-ready'));
    await reducedContext.close();

    fallbackBrowser = await chromium.launch({ args: ['--no-sandbox', '--disable-webgl'] });
    const fallbackPage = await fallbackBrowser.newPage({ viewport: { width: 1280, height: 800 } });
    await fallbackPage.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await fallbackPage.waitForFunction(() => document.documentElement.classList.contains('no-webgl'));
    const fallbackState = await fallbackPage.evaluate(() => ({
      fallback: document.documentElement.classList.contains('no-webgl'),
      mainVisible: Boolean(document.querySelector('main')) && getComputedStyle(document.querySelector('main')).display !== 'none',
      heading: document.querySelector('h1')?.textContent.trim(),
    }));
    await fallbackPage.screenshot({ path: path.join(artifacts, 'fallback.png'), fullPage: false });

    const allErrors = [...desktopErrors, ...mobileErrors, ...reducedErrors];
    console.log('Desktop:', desktopState);
    console.log('Frame cadence:', { fps: desktopMetrics.fps.toFixed(1), frameTimeMs: desktopMetrics.frameTimeMs.toFixed(2) });
    console.log('Project dialog:', { opened: dialogOpened, escaped: dialogClosed });
    console.log('Mobile:', { ...mobileState, menuExpanded });
    console.log('Reduced motion ready:', reducedReady);
    console.log('WebGL fallback:', fallbackState);
    console.log('Errors:', allErrors.length ? allErrors.join('\n  ') : 'none');

    if (!desktopState.webglReady || desktopState.skills !== 8 || desktopState.projects < 2) failures.push('desktop content/runtime');
    if (desktopState.projects !== expectedPremiumProjects.length) failures.push('non-premium project rendered');
    if (desktopState.projectOrder.join('|') !== expectedPremiumProjects.join('|')) failures.push('premium project order');
    if (desktopState.overflow > 1 || mobileState.overflow > 1) failures.push('horizontal overflow');
    if (desktopMetrics.fps < 30) failures.push('frame cadence below 30 FPS');
    if (!dialogOpened || !dialogClosed) failures.push('project dialog keyboard flow');
    if (!mobileState.webglReady || !mobileState.menuVisible || menuExpanded !== 'true') failures.push('mobile runtime/navigation');
    if (!reducedReady) failures.push('reduced-motion runtime');
    if (!fallbackState.fallback || !fallbackState.mainVisible || !fallbackState.heading) failures.push('WebGL fallback');
    if (allErrors.length) failures.push('browser errors');
  } catch (error) {
    failures.push(error.stack || error.message);
  } finally {
    await fallbackBrowser?.close();
    await browser?.close();
  }

  if (failures.length) {
    console.error('QA failures:\n- ' + failures.join('\n- '));
    process.exitCode = 1;
  } else {
    console.log(`QA passed. Screenshots: ${artifacts}`);
  }
})();
