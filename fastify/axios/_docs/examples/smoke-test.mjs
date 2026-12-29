// End-to-end checks for the local teaching API. Uses a separate port and process.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import axios from 'axios';

const origin = 'http://localhost:3000';
const port = 4127;
const baseURL = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, ['server.cjs'], {
  cwd: new URL('./express-api/', import.meta.url),
  env: { ...process.env, PORT: String(port), JWT_SECRET: randomBytes(32).toString('hex'), DEMO_PASSWORD: 'local-test-password', NODE_ENV: 'development' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverErrors = '';
server.stderr.on('data', (chunk) => { serverErrors += chunk; });
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('API startup timed out: ' + serverErrors)), 10000);
    server.once('error', (error) => { clearTimeout(timer); reject(error); });
    server.once('exit', (code) => { clearTimeout(timer); reject(new Error('API exited: ' + code + ' ' + serverErrors)); });
    server.stdout.on('data', (chunk) => {
      if (String(chunk).includes('Practice API:')) { clearTimeout(timer); resolve(); }
    });
  });
  const http = axios.create({ baseURL, timeout: 4000, validateStatus: () => true });
  const credentials = { email: 'learner@example.com', password: 'local-test-password' };
  let checks = 0;
  const check = (condition, message) => { assert.ok(condition, message); checks++; };
  check((await http.get('/health')).data.ok, 'Health');
  check((await http.get('/products')).data.length === 2, 'Public products');
  check((await http.get('/products', { params: { q: 'NOTE' } })).data.length === 1, 'Query filtering');
  check((await http.get('/me')).status === 401, 'Unauthenticated account');
  check((await http.post('/auth/token/login', credentials)).status === 403, 'Missing origin rejected');
  check((await http.post('/auth/token/login', credentials, { headers: { Origin: 'https://hostile.example' } })).status === 403, 'Untrusted origin rejected');
  check((await http.post('/auth/token/login', { ...credentials, password: 'wrong' }, { headers: { Origin: origin } })).status === 401, 'Invalid password');
  const preflight = await http.options('/products', { headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization,content-type' } });
  check(preflight.status === 204 && preflight.headers['access-control-allow-origin'] === origin && preflight.headers['access-control-allow-credentials'] === 'true', 'Credentialed preflight');
  const login = await http.post('/auth/token/login', credentials, { headers: { Origin: origin } });
  check(typeof login.data.accessToken === 'string' && !login.headers['set-cookie'], 'JSON login does not set cookie');
  const auth = { Origin: origin, Authorization: 'Bearer ' + login.data.accessToken };
  check((await http.get('/me', { headers: auth })).data.user.id === 'user-1', 'Bearer account');
  check((await http.get('/me', { headers: { Authorization: 'Bearer invalid' } })).status === 401, 'Invalid JWT');
  const cookieLogin = await http.post('/auth/cookie/login', credentials, { headers: { Origin: origin } });
  const setCookie = cookieLogin.headers['set-cookie'][0];
  check(setCookie.includes('HttpOnly') && setCookie.includes('SameSite=Lax') && !setCookie.includes('Domain='), 'Cookie scope and flags');
  check(!cookieLogin.data.accessToken, 'Cookie login does not expose token');
  const cookie = setCookie.split(';')[0];
  check((await http.get('/me', { headers: { Cookie: cookie } })).status === 200, 'Cookie account');
  check((await http.post('/products', { name: 'Pencil', price: 15 }, { headers: { Origin: origin } })).status === 401, 'Write requires auth');
  check((await http.post('/products', { name: 'Bad', price: -1 }, { headers: auth })).status === 400, 'Product validation');
  const created = await http.post('/products', { name: 'Pencil', price: 15 }, { headers: auth });
  check(created.status === 201 && created.data.id, 'Create product');
  const productURL = '/products/' + created.data.id;
  check((await http.put(productURL, { name: 'Blue pencil', price: 25 }, { headers: auth })).data.name === 'Blue pencil', 'Replace product');
  check((await http.patch(productURL, { price: 30 }, { headers: auth })).data.price === 30, 'Patch product');
  check((await http.delete(productURL, { headers: auth })).status === 204, 'Delete product');
  check((await http.get(productURL)).status === 404, 'Deleted product missing');
  const logout = await http.post('/auth/logout', null, { headers: { Origin: origin, Cookie: cookie } });
  check(logout.status === 204 && logout.headers['set-cookie'][0].includes('Expires=Thu, 01 Jan 1970'), 'Logout expires cookie');
  check((await http.get('/me', { headers: auth })).status === 200, 'Lab logout does not revoke bearer JWT');
  const sampleOutput = await new Promise((resolve, reject) => {
    const sample = spawn(process.execPath, ['interceptors.mjs'], {
      cwd: new URL('.', import.meta.url),
      env: { ...process.env, API_URL: baseURL },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    let errors = '';
    const timer = setTimeout(() => {
      sample.kill();
      reject(new Error('Interceptor example timed out'));
    }, 10000);
    sample.stdout.on('data', (chunk) => { output += chunk; });
    sample.stderr.on('data', (chunk) => { errors += chunk; });
    sample.once('error', (error) => { clearTimeout(timer); reject(error); });
    sample.once('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) reject(new Error('Interceptor example failed: ' + errors));
      else resolve(output.replace(/\r/g, '').trim());
    });
  });
  check(sampleOutput === [
    '1. Before sending: GET /products',
    '2. Response arrived: 200',
    '3. Calling code received: Notebook',
    '1. Before sending: GET /products/999',
    '2. Request failed: 404',
    '3. Calling code handled: product not found',
  ].join('\n'), 'Runnable interceptor example success and error order');
  console.log('Practice API: ' + checks + ' integration checks passed.');
} finally {
  server.kill();
}
