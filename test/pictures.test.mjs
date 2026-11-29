import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const file = (relative) => new URL(`../${relative}`, import.meta.url);
const NAMES = ['home', 'home-card-info', 'home-transactions', 'home-send-money', 'home-payment'];
const screens = Object.fromEntries(
  NAMES.map((name) => [name, JSON.parse(readFileSync(file(`src/screens/${name}.json`), 'utf8'))]));
const shapes = (name) => screens[name].layers.flatMap((layer) => layer.svg ?? []);
const used = new Set(NAMES.flatMap((name) => shapes(name).filter((e) => e.src).map((e) => e.src)));
const stored = readdirSync(file('assets/images'));
const listed = new Map(
  [...readFileSync(file('src/sketch/assets.js'), 'utf8')
    .matchAll(/"([^"]+)":\s*require\('\.\.\/\.\.\/assets\/images\/([^']+)'\)/g)]
    .map((match) => [match[1], match[2]]));

test('every picture exists and is listed', () => {
  assert.ok(used.size > 0);
  for (const src of used) {
    assert.equal(listed.get(src), src, `${src} is not listed in assets.js`);
    assert.ok(stored.includes(src), `${src} is not in assets/images`);
  }
});

test('no unused or converter-named pictures', () => {
  for (const name of stored) {
    assert.doesNotMatch(name, /^[0-9a-f]{40}\./, name);
    assert.ok(used.has(name), `${name} is not used`);
  }
  assert.deepEqual([...listed.keys()].sort(), [...stored].sort());
});

test('brand marks are replaced', () => {
  const brand = ['#fd3c72', '#ef5350', '#d32f2f', '#f44336', '#00d95f', '#404040'];
  for (const [name, own] of [
    ['home', ['#f59e0b', '#0ea5e9', '#e11d48', '#374151']],
    ['home-transactions', ['#f59e0b', '#0ea5e9']],
  ]) {
    const fills = shapes(name).map((e) => e.f).filter((f) => typeof f === 'string');
    for (const color of brand) assert.ok(!fills.includes(color), `${name} still has ${color}`);
    for (const color of own) {
      // each company has a tinted circle and a mark in the same color
      assert.ok(fills.filter((f) => f === color).length >= 2, `${name} lacks the ${color} mark`);
    }
  }
});
