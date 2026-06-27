import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('./dist/', import.meta.url);
const rootPath = fileURLToPath(root);
const port = Number(process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4'
};

createServer(async (request, response) => {
  try {
    const url = new URL(request.url || '/', `http://${request.headers.host}`);
    const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
    const safePath = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
    const fileUrl = new URL(`.${safePath}`, root);
    const body = await readFile(fileUrl);
    response.writeHead(200, { 'Content-Type': types[extname(fileUrl.pathname)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    const body = await readFile(join(rootPath, 'index.html'));
    response.writeHead(200, { 'Content-Type': types['.html'] });
    response.end(body);
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Birthday site running at http://127.0.0.1:${port}/`);
});
