import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const SKIPPED = new Set(['.git', '.expo', '.superpowers', 'node_modules', 'dist']);
const TEXT = /\.(js|jsx|mjs|json|md|txt)$|^(LICENSE|NOTICE|\.gitignore)$/i;

function walk(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (SKIPPED.has(entry.name)) return [];
    const full = path.join(folder, entry.name);
    return entry.isDirectory() ? walk(full) : [path.relative(root, full).replaceAll('\\', '/')];
  });
}

const files = walk(root);
const read = (name) => readFileSync(path.join(root, name), 'utf8');

test('nothing from the earlier owner is left', () => {
  for (const name of files) {
    assert.doesNotMatch(name, /showcase|sketch2rn|_manifest/i, name);
    if (!TEXT.test(path.basename(name)) || name === 'LICENSE' || name === 'test/traces.test.mjs') continue;
    let text = read(name);
    assert.doesNotMatch(text, /suresh|meesala|freeappsource|sketch2rn/i, name);
    // the designer's own links carry the old title
    if (name === 'README.md' || name === 'NOTICE') text = text.replace(/https?:\/\/[^\s)>]+/g, '');
    assert.doesNotMatch(text, /mobile.wallet.concept/i, name);
  }
});

test('no borrowed brands are left in the app', () => {
  for (const name of files.filter((file) => /^(src|assets)\//.test(file))) {
    const brand = /visa|netflix|spotify|\buber\b|dribb|walmart|amazon/i;
    assert.doesNotMatch(name, brand, name);
    if (TEXT.test(path.basename(name))) assert.doesNotMatch(read(name), brand, name);
  }
});

test('the license and the design credit stay', () => {
  assert.match(read('LICENSE'), /Copyright \(c\) 2026 Suresh Kumar Meesala/);
  for (const name of ['NOTICE', 'README.md']) {
    assert.match(read(name), /Atiqur Rahaman/, name);
    assert.match(read(name), /sketchappsources\.com/, name);
  }
  assert.match(read('README.md'), /commercial use/);
});
