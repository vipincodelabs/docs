// Run after npm ci in both apps and npm run build in frontend.
// This checks real production app requests locally. It does not replace a Docker build test.
import { spawn } from 'node:child_process';
import { cpSync, existsSync } from 'node:fs';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../examples/next-express/', import.meta.url));
const standalone = path.join(root, 'frontend/.next/standalone');
if (!existsSync(path.join(standalone, 'server.js'))) throw new Error('Build frontend first.');
cpSync(path.join(root, 'frontend/.next/static'), path.join(standalone, '.next/static'), { recursive: true });
cpSync(path.join(root, 'frontend/public'), path.join(standalone, 'public'), { recursive: true });

async function unusedPort() {
  const socket = net.createServer();
  await new Promise(resolve => socket.listen(0, '127.0.0.1', resolve));
  const port = socket.address().port;
  await new Promise(resolve => socket.close(resolve));
  return port;
}
const children = new Set();
function start(script, cwd, env) {
  const child = spawn(process.execPath, [script], { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  child.output = '';
  child.stdout.on('data', d => { child.output += d; });
  child.stderr.on('data', d => { child.output += d; });
  child.on('error', e => { child.output += e.message; });
  children.add(child);
  return child;
}
async function stop(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  await new Promise(resolve => { child.once('exit', resolve); child.kill(); });
  children.delete(child);
}
async function ready(url, child) {
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error(child.output);
    try { const r = await fetch(url, { signal: AbortSignal.timeout(1000) }); if (r.ok) return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error('Server did not become ready: ' + child.output);
}
try {
  const apiPort = await unusedPort();
  const webPort = await unusedPort();
  const api = `http://127.0.0.1:${apiPort}`;
  const web = `http://127.0.0.1:${webPort}`;
  let backend = start('src/server.js', path.join(root, 'backend'), { PORT: String(apiPort), APP_VERSION: 'verification-v1' });
  await ready(`${api}/health`, backend);
  const frontend = start('server.js', standalone, { PORT: String(webPort), HOSTNAME: '127.0.0.1', NODE_ENV: 'production', API_URL: api });
  await ready(`${web}/api/health`, frontend);
  const home = await fetch(web);
  assert.equal(home.status, 200);
  const page = await home.text();
  assert.match(page, /Two services/);
  const asset = page.match(/(?:src|href)="([^"\s]*\/_next\/static\/[^"\s]+)"/);
  assert.ok(asset, 'homepage should load a built asset');
  assert.equal((await fetch(new URL(asset[1].replaceAll('&amp;', '&'), web))).status, 200);
  let response = await fetch(`${web}/api/message`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).version, 'verification-v1');
  assert.equal((await fetch(`${api}/missing`)).status, 404);
  await stop(backend);
  response = await fetch(`${web}/api/message`);
  assert.equal(response.status, 502, 'backend outage should become a clear 502 response');
  assert.equal((await fetch(`${web}/api/health`)).status, 200, 'frontend liveness should remain independent');
  backend = start('src/server.js', path.join(root, 'backend'), { PORT: String(apiPort), APP_VERSION: 'verification-v2' });
  await ready(`${api}/health`, backend);
  response = await fetch(`${web}/api/message`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).version, 'verification-v2', 'frontend should fetch fresh backend data after recovery');
  console.log('Passed: production homepage and assets, both health routes, full-stack JSON, backend 404, outage 502, and recovery with fresh version.');
} finally {
  await Promise.all([...children].map(stop));
}
