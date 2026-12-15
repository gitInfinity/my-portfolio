import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { createNotion, createRepoLookup, formatRange, sync } from './sync-career-wiki.mjs';

const text = (value) => [{ plain_text: value }];
const title = (value) => ({ type: 'title', title: text(value) });
const rich = (value) => ({ type: 'rich_text', rich_text: value ? text(value) : [] });
const select = (name) => ({ type: 'select', select: name ? { name } : null });
const multi = (...names) => ({ type: 'multi_select', multi_select: names.map((name) => ({ name })) });
const date = (start, end = null) => ({ type: 'date', date: start ? { start, end } : null });
const relation = (count) => ({ type: 'relation', relation: Array.from({ length: count }, (_, id) => ({ id: String(id) })) });
const block = (type, value, label) => ({
  type, [type]: { rich_text: [...(label ? [{ plain_text: label, annotations: { bold: true } }] : []), ...text(value)] },
});

const EDITED = '2026-01-01T00:00:00.000Z';
const page = (id, properties) => ({ id, last_edited_time: EDITED, properties });

const job = (id, company, dates, summary = '') => page(id, {
  Name: title(company), Company: rich(company), Position: rich('Engineer'), Location: rich(''), Dates: dates, Summary: rich(summary),
});
const skill = (name, area, onCv, uses) => page(name, {
  Skill: title(name), Area: select(area), 'On CV': { type: 'checkbox', checkbox: onCv }, Experience: relation(uses), Projects: relation(0),
});
const milestone = (name, type, dates) => page(name, {
  Name: title(name), Type: select(type), Organisation: rich('Org, City'), Dates: dates, Notes: rich('PRIVATE NOTE'),
});
const project = (name, type, url) => page(name, {
  Name: title(name), Type: select(type), Repository: { type: 'url', url }, 'Tech Stack': multi('Python'), 'Last commit': date('2026-01-01'),
});

function wiki() {
  return {
    '437b3f15-53f8-8108-ae0c-000bcff194f7': [
      job('old', 'Old & Co', date('2025-06-01', '2025-09-30')),
      job('new', 'New Co', date('2026-02-01')),
      job('bare', 'Bare Co', date('2024-01-05', '2024-02-01'), 'Only a summary.'),
      job('undated', 'Undated Co', date(null)),
    ],
    '437b3f15-53f8-8112-acbb-000bd9642e08': [
      project('Shown', 'Own project', 'https://github.com/gitInfinity/Shown'),
      project('Fresh', 'Own project', 'https://github.com/gitInfinity/Fresh'),
      project('Hidden', 'Own project', 'https://github.com/gitInfinity/Hidden'),
      project('Secret', 'Own project', 'https://github.com/gitInfinity/Secret'),
      project('Class', 'Course', 'https://github.com/gitInfinity/Class'),
    ],
    '437b3f15-53f8-8159-bd53-000b6a27ebc6': [
      skill('SQL', 'Databases', true, 1), skill('Flutter', 'Mobile', false, 1),
      skill('Agents', 'AI Engineering', true, 1), skill('RAG', 'AI Engineering', true, 3),
    ],
    '437b3f15-53f8-819d-b01c-000b4800f2fc': [
      milestone('BS, Org', 'Education', date('2022-01-01', '2026-08-31')), milestone('Prize', 'Award', date('2026-11-15')),
    ],
  };
}

const blocks = {
  old: [
    block('paragraph', 'PRIVATE INTRO'), block('heading_2', 'What I did'), block('bulleted_list_item', ' Used <b> & more', 'API:'),
    block('heading_2', 'Still to add'), block('bulleted_list_item', 'PRIVATE TODO'),
  ],
  Shown: [block('heading_2', 'How it works'), block('numbered_list_item', 'One.'), block('numbered_list_item', 'Two.')],
};

const HTML = ['experience', 'education', 'awards']
  .map((name) => `  <!-- wiki:${name}:start -->\n  stale\n  <!-- wiki:${name}:end -->`).join('\n');

async function run(t, data = wiki(), options = {}) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'wiki-sync-'));
  t.after(() => rm(root, { recursive: true }));
  await mkdir(path.join(root, 'assets/data'), { recursive: true });
  await writeFile(path.join(root, 'index.html'), HTML);
  await writeFile(path.join(root, 'skills.json'), '[]\n');
  await writeFile(path.join(root, 'projects.json'), JSON.stringify({ premium: ['Shown', 'Manual'], hidden: ['Hidden'] }));
  const warnings = [];
  const go = () => sync({
    root,
    notion: { query: async (id) => data[id], blocks: async (id) => blocks[id] || [] },
    publicRepoName: async (url) => (url.endsWith('Secret') ? null : url.split('/').at(-1)),
    warn: (message) => warnings.push(message),
    ...options,
  });
  const read = (file) => readFile(path.join(root, file), 'utf8');
  return { go, read, warnings };
}

test('renders jobs newest first, escapes text and publishes only named fields', async (t) => {
  const { go, read, warnings } = await run(t);
  await go();
  const html = await read('index.html');
  assert.ok(html.indexOf('New Co') < html.indexOf('Old &amp; Co'));
  assert.match(html, /Feb 2026 &mdash; Present/);
  assert.match(html, /Jun 2025 &mdash; Sep 2025/);
  assert.match(html, /<li><strong>API:<\/strong> Used &lt;b&gt; &amp; more<\/li>/);
  assert.match(html, /Only a summary\./);
  assert.match(html, /<h4>BS<\/h4>\s*<p>Org, City<\/p>/);
  assert.match(html, /Prize[\s\S]*Nov 2026/);
  assert.doesNotMatch(html, /PRIVATE|stale|Undated/);
  assert.match(warnings.join(), /Undated Co/);
});

test('keeps CV skills only, grouped by area and ordered by use', async (t) => {
  const { go, read } = await run(t);
  await go();
  assert.deepEqual(JSON.parse(await read('skills.json')), [
    { area: 'AI Engineering', skills: ['RAG', 'Agents'] }, { area: 'Databases', skills: ['SQL'] },
  ]);
});

test('adds new public projects without showing hidden, private or course ones', async (t) => {
  const { go, read } = await run(t);
  await go();
  assert.deepEqual(JSON.parse(await read('projects.json')).premium, ['Shown', 'Manual', 'Fresh']);
  const details = JSON.parse(await read('assets/data/wiki-projects.json'));
  assert.equal(details.Shown.architectureSummary, 'One. Two.');
  assert.ok(!details.Secret && !details.Class);
});

test('a second run changes nothing', async (t) => {
  const { go } = await run(t);
  assert.equal((await go()).length, 4);
  assert.deepEqual(await go(), []);
});

test('waits while the wiki is still being edited', async (t) => {
  const { go, read } = await run(t, wiki(), { settleMinutes: 5, now: Date.parse(EDITED) + 60_000 });
  assert.equal(await go(), null);
  assert.equal(await read('index.html'), HTML);
});

test('refuses to wipe the site when a database comes back empty', async (t) => {
  const { go, read } = await run(t, { ...wiki(), '437b3f15-53f8-8159-bd53-000b6a27ebc6': [] });
  await assert.rejects(go(), /returned no skills/);
  assert.equal(await read('index.html'), HTML);
});

test('follows Notion pagination', async () => {
  const bodies = [];
  const notion = createNotion('token', async (url, { body }) => {
    bodies.push(JSON.parse(body));
    return Response.json(bodies.length === 1
      ? { results: [1], has_more: true, next_cursor: 'next' }
      : { results: [2], has_more: false, next_cursor: null });
  });
  assert.deepEqual(await notion.query('id'), [1, 2]);
  assert.equal(bodies[1].start_cursor, 'next');
});

test('only resolves public repositories belonging to the site owner', async () => {
  const lookup = (status, body) => createRepoLookup('', async () => Response.json(body, { status }));
  assert.equal(await lookup(200, { name: 'New', private: false })('https://github.com/gitInfinity/Old'), 'New');
  assert.equal(await lookup(200, { name: 'New', private: true })('https://github.com/gitInfinity/New'), null);
  assert.equal(await lookup(404, {})('https://github.com/gitInfinity/Gone'), null);
  assert.equal(await lookup(200, { name: 'X', private: false })('https://github.com/someone/X'), null);
  await assert.rejects(lookup(403, {})('https://github.com/gitInfinity/Busy'), /403/);
});

test('shows a 1 January start as a year', () => {
  assert.equal(formatRange({ start: '2022-01-01', end: '2026-08-31' }), '2022 &mdash; Aug 2026');
});
