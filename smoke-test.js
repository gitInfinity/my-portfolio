const path = require('node:path');
const { chromium } = require('playwright');

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:8000';
const projectConfig = require(path.join(__dirname, 'projects.json'));
const expectedProjects = projectConfig.premium || [];

function watchPage(page, errors) {
  page.on('console', message => {
    const value = message.text();
    if (message.type() === 'error' && !value.startsWith('Failed to load resource:')) errors.push(value);
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => {
    if (request.url().startsWith(baseUrl)) errors.push(`LOCAL REQUEST FAILED: ${request.url()} — ${request.failure().errorText}`);
  });
}

async function loadPortfolio(page) {
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => document.querySelectorAll('#skillsContainer .skill-item').length > 0);
  await page.waitForFunction(() => document.querySelectorAll('#work-container .project-card').length > 0);
}

(async () => {
  const failures = [];
  let browser;

  try {
    browser = await chromium.launch({ args: ['--no-sandbox'] });
    const errors = [];
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    watchPage(page, errors);
    await loadPortfolio(page);

    const state = await page.evaluate(() => ({
      title: document.title,
      heading: document.querySelector('h1')?.textContent.trim(),
      skills: document.querySelectorAll('#skillsContainer .skill-item').length,
      projects: document.querySelectorAll('#work-container .project-card').length,
      projectOrder: [...document.querySelectorAll('#work-container .project-card h4')].map(node => node.textContent.trim()),
      main: Boolean(document.querySelector('main')),
    }));

    const detailButton = page.locator('.project-detail-btn').first();
    await detailButton.click();
    await page.locator('#project-detail-panel').waitFor({ state: 'visible' });
    const dialogOpened = await page.locator('#project-detail-panel').isVisible();
    await page.keyboard.press('Escape');
    const dialogClosed = await page.locator('#project-detail-panel').isHidden();

    console.log('Portfolio:', state);
    console.log('Project dialog:', { opened: dialogOpened, escaped: dialogClosed });
    console.log('Errors:', errors.length ? errors.join('\n  ') : 'none');

    if (!state.main || !state.heading || state.skills === 0 || state.projects === 0) failures.push('semantic or dynamic content');
    if (state.projects !== expectedProjects.length) failures.push('unexpected project count');
    if (state.projectOrder.join('|') !== expectedProjects.join('|')) failures.push('project priority order');
    if (!dialogOpened || !dialogClosed) failures.push('project dialog keyboard flow');
    if (errors.length) failures.push('browser errors');
  } catch (error) {
    failures.push(error.stack || error.message);
  } finally {
    await browser?.close();
  }

  if (failures.length) {
    console.error(`QA failures:\n- ${failures.join('\n- ')}`);
    process.exitCode = 1;
  } else {
    console.log('Baseline QA passed.');
  }
})();
