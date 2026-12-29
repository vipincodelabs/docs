import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';
import type { ProductRepository } from '../src/modules/products/product.repository.js';
import { loadConfig } from '../src/config/env.js';
import type { ProductDto, ListProducts } from '../src/modules/products/product.schemas.js';

const id = '507f1f77bcf86cd799439011';
const config = loadConfig({ MONGODB_URI: 'mongodb://127.0.0.1/test', NODE_ENV: 'test' });
test('validated HTTP CRUD, query coercion, errors, and output contract', async t => {
  let stored: ProductDto | null = null;
  let receivedQuery: ListProducts | undefined;
  const repository: ProductRepository = {
    async create(input) {
      stored = { ...input, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      return stored;
    },
    async list(query) {
      receivedQuery = query;
      return { data: stored ? [stored] : [], meta: { page: query.page ?? 1, limit: query.limit ?? 20, total: stored ? 1 : 0, pages: stored ? 1 : 0 } };
    },
    async find(requested) { return requested === id ? stored : null; },
    async update(requested, input) {
      if (requested !== id || !stored) return null;
      stored = { ...stored, ...input };
      return stored;
    },
    async delete(requested) {
      if (!stored || requested !== id) return false;
      stored = null;
      return true;
    },
  };
  const app = await buildApp(config, repository);
  t.after(() => app.close());
  const input = { name: '  TypeScript book  ', price: 25, category: 'books', inStock: false };
  const created = await app.inject({ method: 'POST', url: '/api/products', payload: input });
  assert.equal(created.statusCode, 201);
  assert.equal(created.json().name, 'TypeScript book');
  assert.equal(created.headers.location, `/api/products/${id}`);
  const list = await app.inject('/api/products?inStock=false&minPrice=0&page=2&limit=5&sortBy=price&order=asc');
  assert.equal(list.statusCode, 200);
  assert.equal(receivedQuery?.inStock, false);
  assert.equal(receivedQuery?.minPrice, 0);
  assert.equal(receivedQuery?.page, 2);
  assert.equal((await app.inject(`/api/products/${id}`)).json().id, id);
  const updated = await app.inject({ method: 'PATCH', url: `/api/products/${id}`, payload: { price: 30 } });
  assert.equal(updated.json().price, 30);
  for (const url of ['/api/products?limit=101', '/api/products?sortBy=password', '/api/products?minPrice=8&maxPrice=2', '/api/products?unknown=x', '/api/products/not-an-id']) {
    assert.equal((await app.inject(url)).statusCode, 400, url);
  }
  for (const payload of [{}, { name: '   ' }, { $set: { price: 1 } }, { price: -1 }]) {
    assert.equal((await app.inject({ method: 'PATCH', url: `/api/products/${id}`, payload })).statusCode, 400);
  }
  assert.equal((await app.inject({ method: 'DELETE', url: `/api/products/${id}` })).statusCode, 204);
  assert.equal((await app.inject(`/api/products/${id}`)).statusCode, 404);
  assert.equal((await app.inject('/health/live')).statusCode, 200);
  assert.equal((await app.inject('/reference/json')).statusCode, 200);
  assert.equal((await app.inject('/missing')).json().message, 'Route not found');
});
test('configuration fails early', () => {
  assert.throws(() => loadConfig({}), /MONGODB_URI/);
  assert.throws(() => loadConfig({ MONGODB_URI: 'mongodb://localhost/test', PORT: '0' }), /PORT/);
});
