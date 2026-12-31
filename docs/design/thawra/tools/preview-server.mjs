// Zero-dependency static preview for the ثورة الصفحات prototypes.
// Usage: node docs/design/thawra/tools/preview-server.mjs [port] [host]
// Serves docs/design/thawra at http://127.0.0.1:4173/<page-dir>/ so the owner can
// watch the prototypes live. Read-only: only GET/HEAD, no directory listing beyond index.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const port = Number(process.argv[2] || 4173);
const host = process.argv[3] || '127.0.0.1';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};

const server = http.createServer((req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end('method not allowed'); return; }
    const url = new URL(req.url, `http://${host}:${port}`);
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/' || rel === '') { res.writeHead(302, { Location: '/index.html' }); res.end(); return; }
    // resolve inside root only
    const target = path.normalize(path.join(root, rel));
    if (!target.startsWith(root + path.sep) && target !== root) { res.writeHead(403); res.end('forbidden'); return; }
    let file = target;
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      // tiny index of pages when the root is requested without a file
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 — not found: ' + rel);
      return;
    }
    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const stat = fs.statSync(file);
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(file).pipe(res);
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('500 — ' + String(error && error.message || error));
  }
});

server.listen(port, host, () => {
  console.log(`thawra preview: http://${host}:${port}/`);
  for (const dir of fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && /^\d\d_/.test(d.name)).map((d) => d.name).sort()) {
    console.log(`  http://${host}:${port}/${dir}/`);
  }
});
