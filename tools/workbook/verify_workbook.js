#!/usr/bin/env node
// Verifies the publishable workbook: local links, legacy-URL redirects and the GitHub Pages boundary.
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

// 2. Legacy root-level module URLs must be small relative redirects to modules/.
const modulePages = fs.readdirSync(path.join(workbook, 'modules')).filter(n => /^m\d\d-.+\.html$/.test(n));
const rootRedirects = fs.readdirSync(workbook).filter(n => /^m\d\d-.+\.html$/.test(n));
for (const name of modulePages) {
  const file = path.join(workbook, name);
  if (!fs.existsSync(file)) { fail(`missing redirect for legacy URL /${name}`); continue; }
  const text = fs.readFileSync(file, 'utf8');
  const target = `modules/${name}`;
  if (!text.includes(`<script>location.replace("${target}" + location.search + location.hash);</script>`)) fail(`redirect script wrong in ${name}`);
  if (!text.includes(`<noscript><meta http-equiv="refresh" content="0; url=${target}"></noscript>`)) fail(`redirect noscript fallback wrong in ${name}`);
  if (text.length > 2048 || /<main\b/i.test(text)) fail(`${name} is not a lightweight redirect (module content duplicated?)`);
  if (/["'(]\s*(?:https?:)?\/\//.test(text) || /(?:url=|replace\(")\//.test(text)) fail(`${name} uses a non-relative target`);
}
for (const name of rootRedirects) if (!modulePages.includes(name)) fail(`stale redirect without module: ${name}`);

// 3. Pages boundary: only the workbook folder is published; no trainer-only material may live in it.
const forbiddenName = /answer|solution|instructor|trainer|\.xlsx$|\.zip$|\.env|\.pem$|\.key$/i;
for (const file of files) {
  const name = path.basename(file);
  if (forbiddenName.test(name) || name.startsWith('.')) fail(`trainer-only or hidden file inside the Pages artifact: ${rel(file)}`);
}
for (const file of htmlFiles) {
  if (/ANSWER_KEY|wayground|\.\.\/tools\//i.test(fs.readFileSync(file, 'utf8'))) fail(`public page references trainer-only material: ${rel(file)}`);
}
const workflow = fs.readFileSync(path.join(repo, '.github', 'workflows', 'pages.yml'), 'utf8');
if (!/^\s*path:\s*workbook\s*$/m.test(workflow)) fail('Pages workflow does not publish only the workbook folder');
if (!fs.existsSync(path.join(repo, 'tools', 'wayground', 'ANSWER_KEY.md'))) fail('tools/wayground/ANSWER_KEY.md is missing');

console.log(`workbook files (Pages artifact): ${files.length}; html pages: ${htmlFiles.length}; local references: ${references}`);
console.log(`modules: ${modulePages.length}; legacy redirects: ${rootRedirects.length}`);
if (failures.length) { failures.forEach(f => console.error('FAIL ' + f)); process.exit(1); }
console.log('OK: links, redirects and Pages boundary verified');
