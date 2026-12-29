import { p, code, s, file, table, note, exercise, sources, F, ul } from './helpers.mjs';
export const productsPersistence = {
  slug: 'products-persistence', short: 'Persistence with Mongoose',
  label: 'PRODUCTS API / MONGODB PERSISTENCE', title: 'Own the connection. Understand the model.',
  description: 'Study the existing Products database plugin, stored fields, document behavior and persistence validation before running CRUD.',
  sections: [
    s('database-choice', 'MongoDB driver or Mongoose?',
      table(['Choice', 'What it supplies', 'When to use it'], [
        ['@fastify/mongodb', 'Fastify-managed native MongoDB driver connection', 'Direct collections, aggregation pipelines, fewer ODM conventions.'],
        ['Mongoose', 'Models, casting, validation, middleware and document behavior', 'Domain models and explicit persistence rules, as used in this course.'],
      ]) +
      p('Mongoose is not a Fastify core feature. A small custom Fastify plugin can own a Mongoose connection. Do not also register @fastify/mongodb for the same work unless you deliberately need a second client. Each client owns connection pools and consumes database resources.') +
      p('The native driver alternative looks like this; it is an alternative to the starter database plugin, not an extra required installation.') +
      code(`// Requires npm install @fastify/mongodb, matching Fastify v5.
import mongodb from '@fastify/mongodb';
await app.register(mongodb, {
  url: process.env.MONGODB_URI,
  forceClose: true
});
app.get('/driver-products', async () => {
  return app.mongo.db!.collection('products')
    .find({}, { projection: { name: 1, price: 1 } })
    .limit(20).toArray();
});`) + sources([['@fastify/mongodb', 'https://github.com/fastify/fastify-mongodb']])),
    s('connection', 'Own the database connection lifecycle',
      p('Create one application connection, await initial connectivity before listening, and close it with the server. Avoid connecting inside every handler. A pool reuses sockets across requests. Pool size is per process; ten replicas each with ten connections can consume about one hundred application sockets before monitoring and topology overhead.') +
      file('src/plugins/database.ts') +
      p('<code>createConnection().asPromise()</code> waits for a dedicated Mongoose connection. Models are attached to that connection. <code>bufferCommands: false</code> prevents an operation from silently waiting in Mongoose’s buffer while disconnected. <code>serverSelectionTimeoutMS</code> bounds server selection, not every possible query; expensive queries need their own budget. Use a least-privilege database account, TLS for remote connections, and a secret manager in production.') +
      p('In local development, 127.0.0.1 avoids localhost resolving to an IPv6 address when MongoDB only listens on IPv4. Atlas also requires network access and valid credentials. URI passwords with reserved characters must be encoded. Never paste a real URI into logs, chat examples or committed files.') + sources([['Mongoose connections', 'https://mongoosejs.com/docs/connections.html']])),
    s('models', 'Models, documents, lean reads, and validation',
      file('src/modules/products/product.model.ts') +
      p('A model issues collection operations. A hydrated document has Mongoose change tracking and instance methods; a <code>lean()</code> read returns a plain object with less overhead, without those document behaviors. Our read endpoints map objects to an explicit DTO containing an id string and ISO date strings.') +
      p('Mongoose validates saves and creates. Update validators are opt-in with <code>runValidators: true</code> and have different behavior from document validation, including only checking updated paths. A compound rule spanning several fields may need service logic or a read-modify-save operation with concurrency control. <code>unique: true</code> declares an index; it is not a Mongoose validator. Duplicate-key errors need a separate 409 mapping.') +
      p('Use embedding for small data owned and read with a parent; use references for independently managed or large relationships. <code>populate()</code> is convenient but adds query and payload costs. Select only the data a route needs. Build indexes intentionally rather than indexing every field.') + sources([['Schemas', 'https://mongoosejs.com/docs/guide.html'], ['TypeScript integration', 'https://mongoosejs.com/docs/typescript.html'], ['Validation', 'https://mongoosejs.com/docs/validation.html'], ['Lean queries', 'https://mongoosejs.com/docs/tutorials/lean.html']])),
  ],
};

