import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.txt':'text/plain; charset=utf-8', '.sql':'text/plain; charset=utf-8', '.ts':'text/plain; charset=utf-8', '.tsx':'text/plain; charset=utf-8', '.json':'application/json' };
createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith('/')) path += 'index.html';
    const target = resolve(root, `.${path}`);
    const relative = target.slice(root.length).split(/[\\/]/);
    if (!target.startsWith(root) || relative.some(s => s.startsWith('.') || s === 'node_modules') || path.includes('node_modules')) {
      res.writeHead(403); res.end('Forbidden'); return;
    }
    const data = await readFile(target);
    res.writeHead(200, { 'Content-Type': types[extname(target)] || 'text/plain; charset=utf-8' });
    res.end(data);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(4173, '127.0.0.1', () => console.log('Docs preview: http://127.0.0.1:4173'));
