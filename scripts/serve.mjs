// Serves the web build on this computer only.
// Screen addresses such as /home-payment get index.html, so a reload works.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PORT = 8082;

const TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
};

const isFile = (file) => {
  try {
    return statSync(file).isFile();
  } catch {
    return false;
  }
};

export function createStaticServer(root) {
  const base = path.resolve(root);
  return createServer((request, response) => {
    const answer = (status, text) => {
      response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end(text);
    };

    let address;
    try {
      address = decodeURIComponent(request.url.split('?')[0]);
    } catch {
      return answer(400, 'Bad request');
    }
    if (address.includes('\0')) return answer(400, 'Bad request');

    let file = path.join(base, address);
    if (file !== base && !file.startsWith(base + path.sep)) return answer(403, 'Forbidden');
    if (!isFile(file)) {
      if (path.extname(address)) return answer(404, 'Not found');
      file = path.join(base, 'index.html');
      if (!isFile(file)) return answer(404, 'Not built yet: run "npm run build"');
    }

    // The file can still vanish or be locked, for instance during a rebuild.
    const stream = createReadStream(file);
    stream.once('error', () => {
      if (response.headersSent) response.destroy();
      else answer(500, 'Could not read the file');
    });
    stream.once('open', () => {
      response.writeHead(200, {
        'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      // also closes the file if the browser leaves early
      pipeline(stream, response, () => {});
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = fileURLToPath(new URL('../dist', import.meta.url));
  createStaticServer(root).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
}
