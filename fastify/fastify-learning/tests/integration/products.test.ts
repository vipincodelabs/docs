import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { loadConfig } from '../../src/config/env.js';
import { buildApp } from '../../src/app.js';

test('real MongoDB persistence, filtering, sorting, search and CRUD', async t => {
  // Always use an isolated database name; never delete an application's database.
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, 'Set MONGODB_URI to run integration tests');
  const databaseName = `fastify_learning_test_${Date.now()}`;
  const connection = await mongoose.createConnection(uri, { dbName: databaseName }).asPromise();
  const address = new URL(uri);
  address.pathname = `/${databaseName}`;
  const app = await buildApp(loadConfig({ ...process.env, MONGODB_URI: address.toString(), NODE_ENV: 'test' }));
  t.after(async () => {
    await app.close();
    await connection.dropDatabase();
    await connection.close();
  });
  const ids: string[] = [];
  for (const input of [
    { name: 'Literal [book]', price: 10, category: 'books', inStock: false },
    { name: 'Other book', price: 20, category: 'books', inStock: true },
    { name: 'Phone', price: 50, category: 'electronics', inStock: true },
  ]) {
    const res = await app.inject({ method: 'POST', url: '/api/products', payload: input });
    assert.equal(res.statusCode, 201, res.body);
    ids.push(res.json().id);
  }
  const listed = await app.inject('/api/products?category=books&sortBy=price&order=asc&limit=1&page=2');
  assert.equal(listed.json().data[0].price, 20);
  assert.equal(listed.json().meta.total, 2);
  const search = await app.inject('/api/products?q=%5Bbook%5D&inStock=false&maxPrice=10');
  assert.equal(search.json().data.length, 1);
  assert.equal(search.json().data[0].name, 'Literal [book]');
  const updated = await app.inject({ method: 'PATCH', url: `/api/products/${ids[0]}`, payload: { price: 11 } });
  assert.equal(updated.json().price, 11);
  assert.equal((await app.inject(`/api/products/${ids[0]}`)).json().price, 11);
  assert.equal((await app.inject({ method: 'DELETE', url: `/api/products/${ids[0]}` })).statusCode, 204);
  assert.equal((await app.inject(`/api/products/${ids[0]}`)).statusCode, 404);
});
