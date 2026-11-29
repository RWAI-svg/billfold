import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const NAMES = ['home', 'home-card-info', 'home-transactions', 'home-send-money', 'home-payment'];
const screens = NAMES.map((name) => {
  const raw = readFileSync(new URL(`../src/screens/${name}.json`, import.meta.url), 'utf8');
  return { name, raw, data: JSON.parse(raw) };
});
const textLayers = screens.flatMap(({ name, data }) =>
  data.layers.filter((layer) => layer.k === 't').map((layer) => ({
    screen: name,
    width: data.w,
    layer,
    text: layer.r.map((run) => run.s).join(''),
  })));

test('uses no violet', () => {
  for (const { name, raw } of screens) {
    for (const color of ['#4a27f3', '#444bb1', '#6648ff', '#7472de']) {
      assert.ok(!raw.toLowerCase().includes(color), `${name} still uses ${color}`);
    }
  }
});

test('the cards beside the main card have their new colors', () => {
  const home = screens[0].raw.toLowerCase();
  for (const color of ['#2cb488', '#209d92', '#ff6767', '#ff8585']) assert.ok(!home.includes(color), color);
  for (const color of ['#f59e0b', '#d97706', '#334155', '#475569']) assert.ok(home.includes(color), color);
});

test('shows the new sample data', () => {
  const all = textLayers.map((item) => item.text).join('\n');
  const wanted = [
    'ALEX MORGAN', '08/29', '4821', '$12,680', 'ORBIT',
    'Pixel Studio', '- $48', 'Tunebox Family', '+ $120', 'Reelhouse', '- $12', 'Zipride', '- $27',
    '$38,910', '$742', '+ $615',
    'Maya Chen', 'Jonas Weber', 'Priya Nair', 'Partner', 'Elena Rossi', 'Ruth Okafor', 'Tomas Lind',
    'Brightline Electric', '12 Harbor Lane, Westport', 'Clearwell Water Co.', '48 Mill Road, Ashford',
    'Northlink Internet', '7 Cedar Street, Linden', 'Loop Mobile', '3 Station Square, Elmton',
  ];
  for (const value of wanted) assert.ok(all.includes(value), `missing: ${value}`);

  const old = /atiqur|dribb?le|spotify|netflix|\buber\b|visa|leslee|sun jun|sebastian|carmen|daisy|diego|creative electric|pyhton|link3|18,240|1289/i;
  for (const { screen, text } of textLayers) assert.doesNotMatch(text, old, screen);
});

test('text fits its place', () => {
  for (const { screen, width, layer, text } of textLayers) {
    const size = layer.r[0].sz;
    if (layer.ml === 1) {
      assert.ok(text.length * size * 0.55 <= layer.tw, `${screen}: "${text}" is cut off`);
    } else if (layer.al === 'left' && !layer.cb) {
      assert.ok(layer.tx + text.length * size * 0.62 <= width, `${screen}: "${text}" leaves the screen`);
    }
  }
});
