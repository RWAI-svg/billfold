import assert from 'node:assert/strict';
import fs, { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { syncBuiltinESMExports } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createStaticServer } from '../scripts/serve.mjs';

let server;
let folder;
let port;

before(async () => {
  folder = mkdtempSync(path.join(tmpdir(), 'serve-'));
  const root = path.join(folder, 'site');
  mkdirSync(root);
  writeFileSync(path.join(root, 'index.html'), '<title>index</title>');
  writeFileSync(path.join(root, 'a.js'), 'let a;');
  writeFileSync(path.join(folder, 'secret.txt'), 'outside the site');
  server = createStaticServer(root);
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  port = server.address().port;
});

after(() => {
  server?.closeAllConnections();
  server?.close();
  rmSync(folder, { recursive: true, force: true });
});

// Sends the path as written; fetch() would tidy it up first.
function get(rawPath) {
  return new Promise((done, fail) => {
    // A request that is never answered must fail the test, not hang it.
    request({ host: '127.0.0.1', port, path: rawPath, timeout: 3000 }, (response) => {
      let body = '';
      response.on('data', (chunk) => (body += chunk));
      response.on('end', () => done({ status: response.statusCode, type: response.headers['content-type'], body }));
    })
      .on('timeout', function () { this.destroy(new Error(`no answer for ${rawPath}`)); })
      .on('error', fail)
      .end();
  });
}

test('serves a file with its content type', async () => {
  const reply = await get('/a.js');
  assert.equal(reply.status, 200);
  assert.match(reply.type, /javascript/);
  assert.equal(reply.body, 'let a;');
});

test('serves the app for a screen address, so a reload works', async () => {
  for (const address of ['/', '/home-payment', '/home-payment?x=1']) {
    const reply = await get(address);
    assert.equal(reply.status, 200, address);
    assert.match(reply.type, /text\/html/, address);
    assert.equal(reply.body, '<title>index</title>', address);
  }
});

test('answers 404 for a missing file', async () => {
  assert.equal((await get('/missing.png')).status, 404);
});

test('never reads outside the folder', async () => {
  for (const address of ['/..%2fsecret.txt', '/..%5csecret.txt', '/../secret.txt', '/%2e%2e/secret.txt']) {
    const reply = await get(address);
    assert.doesNotMatch(reply.body, /outside the site/, address);
    assert.ok([403, 404].includes(reply.status), `${address} gave ${reply.status}`);
  }
});

test('keeps running when a file cannot be read', async (t) => {
  // The file is there when the server looks, and gone when it opens it (a rebuild, a lock).
  const open = fs.createReadStream;
  const broken = t.mock.method(fs, 'createReadStream', () => open(path.join(folder, 'gone')));
  syncBuiltinESMExports();
  try {
    assert.equal((await get('/a.js')).status, 500);
  } finally {
    broken.mock.restore();
    syncBuiltinESMExports();
  }
  assert.equal((await get('/a.js')).status, 200);
});

test('survives a malformed address', async () => {
  assert.equal((await get('/%E0%A4%A')).status, 400);
  assert.equal((await get('/a.js')).status, 200);
});
