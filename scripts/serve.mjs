import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withRange } from '../cloudflare/range.mjs';
import { renderBlog, renderHomes } from './blog.mjs';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8' };
const port = 4321;
createServer(async (request, response) => {
  try {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const url = new URL(request.url, `http://127.0.0.1:${port}`);
    if (/^\/(?:en|(?:en\/)?blog(?:\/[a-z0-9-]+)?)$/.test(url.pathname)) {
      response.writeHead(307, { Location: `${url.pathname}/` }).end();
      return;
    }
    const path = resolve(root, `.${decodeURIComponent(url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname)}`);
    if (!path.startsWith(root.endsWith(sep) ? root : root + sep)) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    // El blog y su sección de la portada se arman en cada pedido, con borradores, para ver los cambios al recargar.
    const file = url.pathname.endsWith('/') ? `${url.pathname}index.html` : url.pathname;
    const render = /^\/(?:en\/)?blog\//.test(file) ? renderBlog : /^\/(?:en\/)?index\.html$/.test(file) ? renderHomes : undefined;
    const body = render ? (await render({ drafts: true })).get(file) : await readFile(path);
    if (body === undefined) throw Object.assign(new Error('No existe'), { code: 'ENOENT' });
    const headers = { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' };
    if (extname(path) === '.mp4') {
      const result = await withRange(new Request(url, { method: request.method, headers: request.headers.range ? { Range: request.headers.range } : {} }), new Response(body, { headers }));
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(request.method === 'HEAD' ? undefined : Buffer.from(await result.arrayBuffer()));
      return;
    }
    response.writeHead(200, headers);
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error(error);
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end(error.message);
      return;
    }
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Página no encontrada');
  }
}).listen(port, '127.0.0.1', () => console.log(`Portfolio disponible en http://127.0.0.1:${port}/`));
