/**
 * Copies public career facts from the Notion Career Wiki into this site.
 *
 * The wiki is private, so only the fields named in the mappers below are ever
 * published. The Internship Journal is never queried, and free-form notes
 * (Milestone "Notes", page text outside the named headings) are left out.
 *
 * Needs NOTION_TOKEN. GITHUB_TOKEN is optional and only raises API limits.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NOTION_VERSION = '2025-09-03';
const GITHUB_USER = 'gitInfinity';

const SOURCES = {
  experience: '437b3f15-53f8-8108-ae0c-000bcff194f7',
  projects: '437b3f15-53f8-8112-acbb-000bd9642e08',
  skills: '437b3f15-53f8-8159-bd53-000b6a27ebc6',
  milestones: '437b3f15-53f8-819d-b01c-000b4800f2fc',
};

const AREA_ORDER = ['AI Engineering', 'Backend Engineering', 'Databases', 'Tools & Integrations'];
const AWARD_TYPES = ['Award', 'Certification', 'Talk'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const BRIEFCASE_ICON = '<span class="line-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 9h18M5 6h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><path d="M10 12h4"/></svg></span>';
const CALENDAR_ICON = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 2v4m12-4v4M3 9h18M5 4h14a2 2 0 0 1 2 2v15H3V6a2 2 0 0 1 2-2Z"/></svg>';

/* ---------- Notion and GitHub ---------- */

export function createNotion(token, fetchImpl = fetch) {
  async function request(endpoint, options = {}, attempt = 0) {
    const response = await fetchImpl(`https://api.notion.com/v1/${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': NOTION_VERSION,
        'Content-Type': 'application/json',
      },
    });
    if ((response.status === 429 || response.status >= 500) && attempt < 4) {
      const wait = Number(response.headers.get('retry-after')) || 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
      return request(endpoint, options, attempt + 1);
    }
    if (!response.ok) throw new Error(`Notion ${endpoint}: ${response.status} ${await response.text()}`);
    return response.json();
  }

  async function all(fetchPage) {
    const results = [];
    let cursor;
    do {
      const page = await fetchPage(cursor);
      results.push(...page.results);
      cursor = page.has_more ? page.next_cursor : null;
    } while (cursor);
    return results;
  }

  return {
    query: (id) => all((cursor) => request(`data_sources/${id}/query`, {
      method: 'POST',
      body: JSON.stringify({ page_size: 100, ...(cursor && { start_cursor: cursor }) }),
    })),
    blocks: (id) => all((cursor) => request(
      `blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${encodeURIComponent(cursor)}` : ''}`,
    )),
  };
}

/** Returns the repository's current public name, or null if it is not public. */
export function createRepoLookup(token, fetchImpl = fetch) {
  return async (url) => {
    const match = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/i.exec(url || '');
    if (!match || match[1].toLowerCase() !== GITHUB_USER.toLowerCase()) return null;
    const response = await fetchImpl(`https://api.github.com/repos/${match[1]}/${match[2]}`, {
      headers: { Accept: 'application/vnd.github+json', ...(token && { Authorization: `Bearer ${token}` }) },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`GitHub lookup for ${match[2]}: ${response.status}`);
    const repo = await response.json();
    return repo.private ? null : repo.name;
  };
}

/* ---------- Reading Notion values ---------- */

const plain = (richText = []) => richText.map((part) => part.plain_text).join('').trim();

function prop(page, name) {
  const property = page.properties[name];
  if (!property) throw new Error(`The wiki no longer has a "${name}" property. Update scripts/sync-career-wiki.mjs.`);
  const value = property[property.type];
  switch (property.type) {
    case 'title':
    case 'rich_text': return plain(value);
    case 'select': return value?.name || '';
    case 'multi_select': return value.map((option) => option.name);
    default: return value;
  }
}

/** Rich text of each list item under the named heading, up to the next heading. */
export function listUnder(blocks, heading) {
  const items = [];
  let inside = false;
  for (const block of blocks) {
    const content = block[block.type];
    if (block.type.startsWith('heading_')) {
      inside = plain(content.rich_text).toLowerCase() === heading.toLowerCase();
    } else if (inside && /^(bulleted|numbered)_list_item$/.test(block.type)) {
      if (plain(content.rich_text)) items.push(content.rich_text);
    }
  }
  return items;
}

function formatDate(value, yearOnly) {
  const [year, month] = value.split('-');
  return yearOnly || !month ? year : `${MONTHS[Number(month) - 1]} ${year}`;
}

/** The wiki records a year-only start as 1 January, so show just the year. */
export function formatRange(dates, { openEnded = false } = {}) {
  const start = formatDate(dates.start, /-01-01$/.test(dates.start));
  if (dates.end) return `${start} &mdash; ${formatDate(dates.end)}`;
  return openEnded ? `${start} &mdash; Present` : start;
}

const newestFirst = (a, b) => b.dates.start.localeCompare(a.dates.start);

/* ---------- Mapping wiki entries to public content ---------- */

async function readExperience(pages, notion, warn) {
  const jobs = [];
  for (const page of pages) {
    const job = {
      company: prop(page, 'Company'),
      position: prop(page, 'Position'),
      location: prop(page, 'Location'),
      dates: prop(page, 'Dates'),
    };
    if (!job.company || !job.position || !job.dates?.start) {
      warn(`Skipped the job "${prop(page, 'Name')}": it needs a company, position and start date.`);
      continue;
    }
    const highlights = listUnder(await notion.blocks(page.id), 'What I did');
    const summary = prop(page, 'Summary');
    job.highlights = highlights.length ? highlights : [summary].filter(Boolean).map((text) => [{ plain_text: text }]);
    jobs.push(job);
  }
  return jobs.sort(newestFirst);
}

function readSkills(pages) {
  const areas = new Map();
  for (const page of pages) {
    if (!prop(page, 'On CV')) continue;
    const area = prop(page, 'Area') || 'Other';
    const uses = prop(page, 'Experience').length + prop(page, 'Projects').length;
    areas.set(area, [...(areas.get(area) || []), { name: prop(page, 'Skill'), uses }]);
  }
  const rank = (area) => (AREA_ORDER.includes(area) ? AREA_ORDER.indexOf(area) : AREA_ORDER.length);
  return [...areas]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([area, skills]) => ({
      area,
      skills: skills.sort((a, b) => b.uses - a.uses || a.name.localeCompare(b.name)).map(({ name }) => name),
    }));
}

function readMilestones(pages, types, warn) {
  return pages
    .filter((page) => types.includes(prop(page, 'Type')))
    .map((page) => ({ name: prop(page, 'Name'), organisation: prop(page, 'Organisation'), dates: prop(page, 'Dates') }))
    .filter((milestone) => {
      if (milestone.name && milestone.dates?.start) return true;
      warn(`Skipped the milestone "${milestone.name}": it needs a name and date.`);
      return false;
    })
    .sort(newestFirst);
}

async function readProjects(pages, notion, publicRepoName) {
  const projects = {};
  const ordered = pages
    .filter((page) => prop(page, 'Type') === 'Own project')
    .sort((a, b) => (prop(b, 'Last commit')?.start || '').localeCompare(prop(a, 'Last commit')?.start || ''));
  for (const page of ordered) {
    const name = await publicRepoName(prop(page, 'Repository'));
    if (!name) continue;
    projects[name] = {
      architectureSummary: listUnder(await notion.blocks(page.id), 'How it works').map(plain).join(' '),
      technologies: prop(page, 'Tech Stack'),
    };
  }
  return projects;
}

/* ---------- Rendering ---------- */

const escapeHtml = (value) => value
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const renderRichText = (parts) => parts
  .map(({ plain_text: text, annotations }) => (annotations?.bold ? `<strong>${escapeHtml(text)}</strong>` : escapeHtml(text)))
  .join('').trim();

function renderJob(job) {
  const location = job.location ? `<p>${escapeHtml(job.location)}</p>` : '';
  const highlights = job.highlights.length ? `
            <ul class="experience-highlights">
${job.highlights.map((item) => `              <li>${renderRichText(item)}</li>`).join('\n')}
            </ul>` : '';
  return `          <article class="experience-card">
            <div class="experience-card__top">
              <div class="experience-card__identity">
                ${BRIEFCASE_ICON}
                <div><h3>${escapeHtml(job.position)}</h3><p>${escapeHtml(job.company)}</p></div>
              </div>
              <div class="experience-card__meta"><p>${CALENDAR_ICON}${formatRange(job.dates, { openEnded: true })}</p>${location}</div>
            </div>${highlights}
          </article>`;
}

/** Wiki titles often repeat the organisation, so show it only once. */
function milestoneText({ name, organisation }) {
  const comma = name.lastIndexOf(', ');
  if (comma > 0 && organisation.startsWith(name.slice(comma + 2))) return { title: name.slice(0, comma), detail: organisation };
  return { title: name, detail: name.includes(organisation) ? '' : organisation };
}

function renderMilestone(milestone, indent, openEnded) {
  const { title, detail } = milestoneText(milestone);
  return `<article class="education-card">
  <div>
    <h4>${escapeHtml(title)}</h4>${detail ? `
    <p>${escapeHtml(detail)}</p>` : ''}
  </div>
  <p class="education-card__date">${formatRange(milestone.dates, { openEnded })}</p>
</article>`.replace(/^/gm, indent);
}

function renderAwards(awards) {
  if (!awards.length) return '';
  return `        <div class="education-block" aria-labelledby="awards-heading">
          <div class="subsection-heading">
            <h3 id="awards-heading">Awards &amp; Milestones</h3>
          </div>
          <div class="education-list">
${awards.map((award) => renderMilestone(award, '            ', false)).join('\n')}
          </div>
        </div>`;
}

export function replaceRegion(html, name, content) {
  const start = `<!-- wiki:${name}:start -->`;
  const end = `<!-- wiki:${name}:end -->`;
  const from = html.indexOf(start);
  const to = html.indexOf(end);
  if (from < 0 || to < from) throw new Error(`index.html is missing the ${start} and ${end} markers.`);
  const indent = html.slice(html.lastIndexOf('\n', to) + 1, to);
  return `${html.slice(0, from + start.length)}\n${content ? `${content}\n` : ''}${indent}${html.slice(to)}`;
}

/* ---------- Sync ---------- */

async function writeIfChanged(root, file, update) {
  const target = path.join(root, file);
  const original = await readFile(target, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });
  const current = original.replace(/\r\n/g, '\n');
  const next = update(current);
  if (next === current) return false;
  await writeFile(target, original.includes('\r\n') ? next.replace(/\n/g, '\r\n') : next);
  return true;
}

const toJson = (value) => `${JSON.stringify(value, null, 2)}\n`;

/** Returns the changed files, or null when the wiki was edited too recently. */
export async function sync({
  notion, publicRepoName, root = ROOT, settleMinutes = 0, now = Date.now(), warn = console.warn,
}) {
  const [experiencePages, projectPages, skillPages, milestonePages] = await Promise.all(
    [SOURCES.experience, SOURCES.projects, SOURCES.skills, SOURCES.milestones].map((id) => notion.query(id)),
  );

  const lastEdit = Math.max(...[...experiencePages, ...projectPages, ...skillPages, ...milestonePages]
    .map((page) => Date.parse(page.last_edited_time)));
  if (now - lastEdit < settleMinutes * 60_000) return null;

  const jobs = await readExperience(experiencePages, notion, warn);
  const skills = readSkills(skillPages);
  const education = readMilestones(milestonePages, ['Education'], warn);
  const awards = readMilestones(milestonePages, AWARD_TYPES, warn);
  const projects = await readProjects(projectPages, notion, publicRepoName);

  // An empty section almost always means lost access, not a deleted career.
  for (const [label, items] of Object.entries({ jobs, skills, education })) {
    if (!items.length) throw new Error(`The wiki returned no ${label}, so the site was left unchanged.`);
  }

  const updates = {
    'index.html': (html) => [
      ['experience', jobs.map(renderJob).join('\n')],
      ['education', education.map((item) => renderMilestone(item, '            ', true)).join('\n')],
      ['awards', renderAwards(awards)],
    ].reduce((result, [name, content]) => replaceRegion(result, name, content), html),
    'skills.json': () => toJson(skills),
    'assets/data/wiki-projects.json': () => toJson(projects),
    'projects.json': (text) => {
      const config = JSON.parse(text);
      const known = new Set([...config.premium, ...(config.hidden || [])].map((name) => name.toLowerCase()));
      const added = Object.keys(projects).filter((name) => !known.has(name.toLowerCase()));
      return toJson({ ...config, premium: [...config.premium, ...added] });
    },
  };

  const changed = [];
  for (const [file, update] of Object.entries(updates)) {
    if (await writeIfChanged(root, file, update)) changed.push(file);
  }
  return changed;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { NOTION_TOKEN, GITHUB_TOKEN, SETTLE_MINUTES } = process.env;
  if (!NOTION_TOKEN) {
    console.error('Set NOTION_TOKEN to a Notion integration token that can read the Career Wiki.');
    process.exit(1);
  }
  const changed = await sync({
    notion: createNotion(NOTION_TOKEN),
    publicRepoName: createRepoLookup(GITHUB_TOKEN),
    settleMinutes: Number(SETTLE_MINUTES) || 0,
    warn: (message) => console.warn(process.env.GITHUB_ACTIONS ? `::warning::${message}` : message),
  });
  if (!changed) console.log('The wiki was edited moments ago. Waiting for the next run.');
  else console.log(changed.length ? `Updated ${changed.join(', ')}` : 'The site already matches the wiki.');
}
