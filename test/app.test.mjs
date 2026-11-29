import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { frameSize } from '../src/sketch/frame.js';
import { tapAction } from '../src/sketch/nav.js';

const file = (relative) => new URL(`../${relative}`, import.meta.url);
const json = (relative) => JSON.parse(readFileSync(file(relative), 'utf8'));

test('the app is named Billfold', () => {
  const { expo } = json('app.json');
  assert.equal(expo.name, 'Billfold');
  assert.equal(expo.slug, 'billfold');
  assert.equal(expo.scheme, 'billfold');
  assert.equal(expo.android.adaptiveIcon.backgroundColor, '#0F766E');
  assert.equal(expo.web.output, 'single');
  assert.equal(json('package.json').name, 'billfold');
  const lock = json('package-lock.json');
  assert.equal(lock.name, 'billfold');
  assert.equal(lock.packages[''].name, 'billfold');
});

test('the app has its icon and favicon', () => {
  const { expo } = json('app.json');
  assert.equal(expo.icon, './assets/icon.png');
  assert.equal(expo.web.favicon, './assets/favicon.png');
  assert.ok(existsSync(file('assets/icon.png')));
  assert.ok(existsSync(file('assets/favicon.png')));
});

test('a desktop browser shows a phone frame', () => {
  assert.deepEqual(frameSize({ width: 1280, height: 900 }, true), { width: 375, height: 812, framed: true });
  assert.deepEqual(frameSize({ width: 1280, height: 600 }, true), { width: 375, height: 568, framed: true });
  assert.deepEqual(frameSize({ width: 1280, height: 500 }, true), { width: 375, height: 480, framed: true });
  assert.deepEqual(frameSize({ width: 501, height: 900 }, true), { width: 375, height: 812, framed: true });
});

test('the frame never reaches past a very short window', () => {
  // the page itself cannot scroll, so anything outside the window would be unreachable
  assert.deepEqual(frameSize({ width: 1280, height: 400 }, true), { width: 375, height: 400, framed: true });
  assert.deepEqual(frameSize({ width: 844, height: 390 }, true), { width: 375, height: 390, framed: true });
  for (let height = 200; height <= 1000; height += 1) {
    assert.ok(frameSize({ width: 1280, height }, true).height <= height, `window ${height} high`);
  }
});

test('building turns off usage reporting', async () => {
  const { buildCommand } = await import('../scripts/build.mjs');
  assert.equal(json('package.json').scripts.build, 'node scripts/build.mjs');
  const { args, env } = buildCommand({ PATH: 'kept' });
  assert.equal(env.EXPO_NO_TELEMETRY, '1');
  assert.equal(env.PATH, 'kept');
  assert.deepEqual(args.slice(1), ['export', '--platform', 'web']);
  assert.ok(existsSync(args[0]), args[0]);
});

test('a phone or a native app uses the whole screen', () => {
  assert.deepEqual(frameSize({ width: 390, height: 844 }, true), { width: 390, height: 844, framed: false });
  assert.deepEqual(frameSize({ width: 500, height: 844 }, true), { width: 500, height: 844, framed: false });
  assert.deepEqual(frameSize({ width: 1280, height: 900 }, false), { width: 1280, height: 900, framed: false });
});

test('the back arrow goes home when there is no history', () => {
  assert.deepEqual(tapAction({ to: 'back' }, true), { type: 'back' });
  assert.deepEqual(tapAction({ to: 'back' }, false), { type: 'replace', to: '/home' });
});

test('other taps open their screen', () => {
  assert.deepEqual(tapAction({ to: 'home-payment' }, false), { type: 'push', to: '/home-payment' });
  assert.deepEqual(tapAction({ to: 'home', replace: true }, true), { type: 'replace', to: '/home' });
});
