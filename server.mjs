import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.argv[2] || 'src');
const port = Number(process.env.PORT || 4173);
const media = { '.html':'text/html; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.pdf':'application/pdf' };

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    let filename = resolve(root, `.${decodeURIComponent(url.pathname)}`);
    if (filename !== root && !filename.startsWith(root + sep)) {
      response.writeHead(403).end();
      return;
    }
    const info = await stat(filename).catch(() => null);
    if (info?.isDirectory()) filename = resolve(filename, 'index.html');
    if (!info && !extname(filename)) filename = resolve(root, 'index.html');
    const body = await readFile(filename);
    response.writeHead(200, {
      'Content-Type': media[extname(filename)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    }).end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/ru`));
