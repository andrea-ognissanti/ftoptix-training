#!/usr/bin/env node
// Verifies the publishable workbook: local links and the GitHub Pages boundary.
// Usage: node tools/workbook/verify_workbook.js   (exit code 1 on any failure; no dependencies)
const fs = require('node:fs');
const path = require('node:path');

const repo = path.resolve(__dirname, '..', '..');
const workbook = path.join(repo, 'workbook');
const failures = [];
const fail = message => failures.push(message);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out); else out.push(full);
  }
  return out;
}
const rel = file => path.relative(workbook, file).split(path.sep).join('/');
const files = walk(workbook);
const htmlFiles = files.filter(f => f.endsWith('.html'));

// 1. Every local href/src/url() target (and #fragment) must exist.
const idCache = new Map();
const idsOf = file => {
  if (!idCache.has(file)) {
    const text = fs.readFileSync(file, 'utf8');
    idCache.set(file, new Set([...text.matchAll(/\b(?:id|name)\s*=\s*["']([^"']+)["']/g)].map(m => m[1])));
  }
  return idCache.get(file);
};
let references = 0;
for (const file of htmlFiles) {
  const text = fs.readFileSync(file, 'utf8');
  const found = [...text.matchAll(/\b(?:href|src)\s*=\s*["']([^"']*)["']/g), ...text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)];
  for (const [, ref] of found) {
    const value = ref.trim();
    if (!value || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) continue;
    references++;
    const [pathAndQuery, fragment] = value.split('#');
    const target = pathAndQuery ? path.resolve(path.dirname(file), decodeURIComponent(pathAndQuery.split('?')[0])) : file;
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) { fail(`broken link ${rel(file)} -> ${value}`); continue; }
    if (fragment && target.endsWith('.html') && !idsOf(target).has(fragment)) fail(`missing anchor ${rel(file)} -> ${value}`);
  }
}

// 2. Pages boundary: only the workbook folder is published; no trainer-only material may live in it.
const forbiddenName = /answer|solution|instructor|trainer|\.xlsx$|\.zip$|\.env|\.pem$|\.key$/i;
for (const file of files) {
  const name = path.basename(file);
  if (forbiddenName.test(name) || name.startsWith('.')) fail(`trainer-only or hidden file inside the Pages artifact: ${rel(file)}`);
}
for (const file of htmlFiles) {
  if (/ANSWER_KEY|wayground|data-slide=|class="note-card"|(?:\.\.\/)+(?:tools|trainer|course)\//i.test(fs.readFileSync(file, 'utf8'))) fail(`public page references trainer-only material: ${rel(file)}`);
}
const workflow = fs.readFileSync(path.join(repo, '.github', 'workflows', 'pages.yml'), 'utf8');
if (!/^\s*path:\s*workbook\s*$/m.test(workflow)) fail('Pages workflow does not publish only the workbook folder');
if (!fs.existsSync(path.join(repo, 'tools', 'wayground', 'ANSWER_KEY.md'))) fail('tools/wayground/ANSWER_KEY.md is missing');

// 3. Generated public search destinations and authored notes must remain separated.
const coveragePath = path.join(repo, 'course', 'coverage.json');
if (!fs.existsSync(coveragePath)) fail('course/coverage.json is missing; run build_course.py');
else {
  const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
  const chapterIds = new Set(coverage.topics.map(topic => topic.chapter));
  if (coverage.topics.length !== 305 || chapterIds.size !== 50) fail('course must cover exactly 50 chapters and 305 CSV topics');
  for (const topic of coverage.topics) {
    const file = path.join(workbook, 'chapters', topic.chapter + '.html');
    if (!fs.existsSync(file)) { fail(`missing public chapter ${topic.chapter}`); continue; }
    for (const slide of topic.slides) if (!idsOf(file).has(slide)) fail(`missing generated slide ${slide}`);
  }
  const dataFile = path.join(workbook, 'assets', 'course-data.js');
  if (fs.existsSync(path.join(workbook, 'assets', 'search-index.js'))) fail('obsolete slide-body search index is still published');
  if (!fs.existsSync(dataFile)) fail('public course data missing');
  else {
    const script = fs.readFileSync(dataFile, 'utf8');
    const chapters = JSON.parse(script.replace(/^window\.COURSE_DATA = /, '').replace(/;\s*$/, ''));
    const topics = chapters.flatMap(chapter => chapter.topics);
    if (chapters.length !== chapterIds.size || topics.length !== coverage.topics.length) fail('course data does not cover every chapter and topic');
    for (const topic of topics) {
      const [relative, anchor] = topic.href.split('#');
      const file = path.resolve(workbook, relative);
      if (!file.startsWith(workbook + path.sep) || !fs.existsSync(file) || !idsOf(file).has(anchor)) fail(`invalid search destination ${topic.href}`);
    }
  }
  const publicText = files.filter(file => /\.(?:html|js|css)$/.test(file)).map(file => fs.readFileSync(file, 'utf8')).join('\n');
  const textOnly = value => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const normalizedPublic = textOnly(publicText);
  for (const id of chapterIds) {
    const note = fs.readFileSync(path.join(repo, 'course', 'en', 'notes', id + '.html'), 'utf8');
    for (const [, paragraph] of note.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
      const text = textOnly(paragraph);
      if (text.length > 120 && normalizedPublic.includes(text)) fail(`private note paragraph appears in participant output: ${id}`);
    }
  }
}

console.log(`workbook files (Pages artifact): ${files.length}; html pages: ${htmlFiles.length}; local references: ${references}`);
if (failures.length) { failures.forEach(f => console.error('FAIL ' + f)); process.exit(1); }
console.log('OK: links and Pages boundary verified');
