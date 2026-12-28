const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');

for (const file of ['site.js', 'tests/browser.cjs', 'tests/build.cjs']) {
  execFileSync(process.execPath, ['--check', file]);
}
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('site.css', 'utf8');
const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length);
assert.equal(css.split('{').length, css.split('}').length);
const active = /id="media" hidden/.test(html)
  ? html.replace(/<template[\s\S]*?<\/template>/g, '') : html;
const files = new Set(['index.html', 'legacy/index.html']);
for (const [, link] of active.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
  if (link.startsWith('#')) assert(ids.includes(link.slice(1)), link);
  else if (!link.startsWith('https://')) files.add(link);
}
for (const [, url] of css.matchAll(/url\(([^)]+)\)/g)) files.add(url);
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'cinex-web-'));
let size = 0;
for (const file of files) {
  assert(!file.includes('..') && !path.isAbsolute(file));
  size += fs.statSync(file).size;
  fs.cpSync(file, path.join(out, file));
}
console.log(files.size, 'files,', size, 'bytes built in', out);
