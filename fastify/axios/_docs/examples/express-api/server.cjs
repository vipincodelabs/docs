// A local learning API. Chapter 07 explains the deliberate simplifications.
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const { randomBytes, scryptSync, timingSafeEqual } = require('node:crypto');

const app = express();
const port = Number(process.env.PORT || 4000);
const production = process.env.NODE_ENV === 'production';
const secret = process.env.JWT_SECRET;
const password = process.env.DEMO_PASSWORD;
if (!secret || Buffer.byteLength(secret) < 32 || !password) {
  throw new Error('Set JWT_SECRET (at least 32 bytes) and DEMO_PASSWORD first. See chapter 07.');
}
const origins = (process.env.FRONTEND_ORIGINS || 'http://localhost:3000,http://localhost:3001')
  .split(',').map((value) => value.trim());
const cookieOptions = {
  httpOnly: true,
  secure: production,
  sameSite: 'lax',
  path: '/',
};
const jwtOptions = { issuer: 'axios-practice-api', audience: 'axios-practice-app' };
const user = { id: 'user-1', email: 'learner@example.com', name: 'Alex' };
// One demo user, with a fresh salt/hash at startup. A real app stores per-user hashes.
const salt = randomBytes(16);
const passwordHash = scryptSync(password, salt, 64);
let nextId = 3;
const products = [
  { id: 1, name: 'Notebook', price: 120 },
  { id: 2, name: 'Pen', price: 20 },
];

app.use(cors({ origin: origins, credentials: true }));
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());
app.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
// Deliberately strict for this browser-focused lab, including login and logout.
// CORS controls response access; this separate check rejects unsafe requests.
app.use((req, res, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !origins.includes(req.get('Origin'))) {
    return res.status(403).json({ message: 'Untrusted or missing Origin' });
  }
  next();
});

function issueToken() {
  return jwt.sign({}, secret, {
    ...jwtOptions, subject: user.id, algorithm: 'HS256', expiresIn: '15m',
  });
}
function checkCredentials(req, res, next) {
  const { email, password: supplied } = req.body || {};
  if (typeof email !== 'string' || typeof supplied !== 'string' || supplied.length > 200) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const candidate = scryptSync(supplied, salt, 64);
  const matches = timingSafeEqual(candidate, passwordHash);
  if (email !== user.email || !matches) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  next();
}
function requireAuth(req, res, next) {
  const authorization = req.get('Authorization');
  const token = authorization
    ? (authorization.startsWith('Bearer ') ? authorization.slice(7) : null)
    : req.cookies.access_token;
  if (!token) return res.status(401).json({ message: 'Please sign in' });
  try {
    const claims = jwt.verify(token, secret, { ...jwtOptions, algorithms: ['HS256'] });
    if (typeof claims !== 'object' || claims.sub !== user.id) throw new Error('Unknown user');
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}
function readProduct(req, res, next) {
  const product = products.find((item) => item.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: 'Product not found' });
  req.product = product;
  next();
}
function validProduct(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
  const keys = Object.keys(body);
  if (!keys.length || keys.some((key) => !['name', 'price'].includes(key))) return false;
  if (!partial && (!keys.includes('name') || !keys.includes('price'))) return false;
  if ('name' in body && (typeof body.name !== 'string' || !body.name.trim() || body.name.length > 100)) return false;
  if ('price' in body && (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0)) return false;
  return true;
}

app.get('/health', (_req, res) => res.json({ ok: true }));
app.get('/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.toLowerCase() : '';
  res.json(products.filter((item) => item.name.toLowerCase().includes(q)));
});
app.get('/products/:id', readProduct, (req, res) => res.json(req.product));
app.post('/auth/cookie/login', checkCredentials, (_req, res) => {
  res.cookie('access_token', issueToken(), { ...cookieOptions, maxAge: 15 * 60 * 1000 });
  res.json({ user });
});
app.post('/auth/token/login', checkCredentials, (_req, res) => {
  res.json({ accessToken: issueToken(), expiresIn: 900, user });
});
app.post('/auth/logout', (_req, res) => {
  res.clearCookie('access_token', cookieOptions);
  res.sendStatus(204);
});
app.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
app.post('/products', requireAuth, (req, res) => {
  if (!validProduct(req.body)) return res.status(400).json({ message: 'Send a name and a non-negative price' });
  const product = { id: nextId++, name: req.body.name.trim(), price: req.body.price };
  products.push(product);
  res.status(201).json(product);
});
app.put('/products/:id', requireAuth, readProduct, (req, res) => {
  if (!validProduct(req.body)) return res.status(400).json({ message: 'PUT needs name and price' });
  Object.assign(req.product, { name: req.body.name.trim(), price: req.body.price });
  res.json(req.product);
});
app.patch('/products/:id', requireAuth, readProduct, (req, res) => {
  if (!validProduct(req.body, true)) return res.status(400).json({ message: 'Invalid product changes' });
  Object.assign(req.product, req.body);
  res.json(req.product);
});
app.delete('/products/:id', requireAuth, readProduct, (req, res) => {
  products.splice(products.indexOf(req.product), 1);
  res.sendStatus(204);
});
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((error, _req, res, _next) => {
  const status = error.status === 400 ? 400 : error.status === 413 ? 413 : 500;
  res.status(status).json({ message: status === 500 ? 'Internal server error' : 'Invalid or oversized JSON body' });
});
app.listen(port, '127.0.0.1', () => console.log('Practice API: http://localhost:' + port));
