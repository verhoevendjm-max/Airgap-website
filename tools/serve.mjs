// Minimal static file server for local tests and Lighthouse CI.
// No dependencies; serves a directory (default: repository root) on 127.0.0.1 only.
// Usage: node tools/serve.mjs [dir]   e.g. node tools/serve.mjs web/out
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.');
const port = Number(process.env.PORT ?? 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.ico': 'image/x-icon',
};
const blocked = /^\/(node_modules|\.git|\.github|tests|tools|test-results|playwright-report)(\/|$)/;

// Apply the "/*" block of a Netlify _headers file, if the served directory has one.
const globalHeaders = {};
try {
  const lines = (await readFile(join(root, '_headers'), 'utf8')).split('\n');
  let inGlobal = false;
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) inGlobal = line.trim() === '/*';
    else if (inGlobal) {
      const i = line.indexOf(':');
      const name = line.slice(0, i).trim();
      // HSTS and upgrade-insecure-requests make no sense on plain-http localhost.
      if (name === 'Strict-Transport-Security') continue;
      globalHeaders[name] = line
        .slice(i + 1)
        .trim()
        .replace('; upgrade-insecure-requests', '');
    }
  }
} catch {
  /* no _headers file */
}

createServer(async (req, res) => {
  for (const [k, v] of Object.entries(globalHeaders)) res.setHeader(k, v);
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (blocked.test(path)) throw Object.assign(new Error('blocked'), { code: 'ENOENT' });
    let file = normalize(join(root, path));
    if (!file.startsWith(root)) throw Object.assign(new Error('traversal'), { code: 'ENOENT' });
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    // Like Netlify: serve the site's own 404.html when there is one.
    const page = await readFile(join(root, '404.html')).catch(() => null);
    res.writeHead(404, { 'content-type': page ? types['.html'] : 'text/plain; charset=utf-8' });
    res.end(page ?? 'Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Serving ${root} on http://127.0.0.1:${port}`));
