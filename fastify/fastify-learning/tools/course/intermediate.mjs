import { p, code, s, file, table, note, exercise, sources, F, ul } from './helpers.mjs';
export const intermediate = {
  slug: 'chapter-02', short: '02 · Intermediate', label: 'CHAPTER 02 / COMPOSE THE APPLICATION',
  title: 'Make the pieces work together.',
  description: 'Learn plugin boundaries, lifecycle hooks, schema-driven typing and reliable tests. Optional integrations have their own study track.',
  sections: [
    s('plugins', 'Plugins, registration order, and encapsulation',
      p('A feature plugin is an async function that receives a Fastify instance and options. Register it to add a coherent part of the application. Encapsulation gives the child access to parent decorations and hooks; the parent and sibling scopes do not automatically receive child additions. This keeps an admin hook from affecting unrelated public routes.') +
      code(`import type { FastifyPluginAsync } from 'fastify';

const catalog: FastifyPluginAsync = async app => {
  app.addHook('preHandler', async request => {
    request.log.debug('catalog request');
  });
  app.get('/', async () => ({ products: [] }));
};
await app.register(catalog, { prefix: '/catalog' });`) +
      p('Register dependencies before their consumers. <code>fastify-plugin</code> normally makes a plugin’s decorations available in its containing scope; use it intentionally for infrastructure such as a database connection. Keep feature route plugins encapsulated. A prefix passed to a route plugin wrapped in fastify-plugin does not behave like a normal encapsulated registration, so avoid wrapping route bundles merely out of habit.') +
      sources([['Plugin registration', F('Plugins')], ['Encapsulation', F('Encapsulation')]])),
    s('hooks', 'Choose the right lifecycle hook',
      table(['Stage', 'What to do here', 'What to remember'], [
        ['onRequest', 'Early request policy, header-based auth, timing', 'Body has not been parsed.'],
        ['preParsing', 'Transform the incoming stream when necessary', 'Respect encoding and payload limits.'],
        ['preValidation', 'Normalize parsed input before validation', 'Changes affect what the schema sees.'],
        ['preHandler', 'Authorization and asynchronous domain checks', 'Input has passed schema validation.'],
        ['Handler', 'Call the feature service', 'Keep HTTP and business rules distinct.'],
        ['preSerialization', 'Transform suitable response payloads', 'Not invoked for every payload type, including strings/streams.'],
        ['onSend', 'Adjust headers or serialized payload', 'Preserve valid content length/encoding.'],
        ['onResponse', 'Record metrics and completion logs', 'The response is already sent.'],
        ['onClose', 'Release pools, clients, and timers', 'Called during app.close().'],
      ]) +
      p('Do not mix an async hook with a done callback: pick one completion style. Early replies should be returned so execution stops. Use route-specific hooks for individual endpoints, and encapsulated hooks for a whole feature. Check authentication before expensive work; use preHandler when a policy depends on validated body or params.') +
      code(`app.addHook('preHandler', async (request, reply) => {
  // Demonstrates an early response, not a complete authentication system.
  if (request.headers['x-maintenance'] === 'true') {
    return reply.code(503).send({ message: 'Try again later' });
  }
});`) + exercise('Which hook can check whether a submitted category exists in MongoDB?', 'Use preHandler or the service after schema validation. Keep database I/O out of initial JSON Schema validation. An onRequest hook cannot read the parsed body.') + sources([['Hooks reference', F('Hooks')]])),
    s('typing', 'One API schema, inferred TypeScript types',
      p('The first chapter repeated a type and a runtime schema to make their different jobs visible. At application scale, derive request types from the schema. This starter uses JSON Schema plus <code>json-schema-to-ts</code>. Another supported path is a TypeBox provider; Zod has a community provider with its own compiler setup.') +
      code(`import type { JsonSchemaToTsProvider } from '@fastify/type-provider-json-schema-to-ts';
import type { FromSchema } from 'json-schema-to-ts';

const body = {
  type: 'object', required: ['title'], additionalProperties: false,
  properties: { title: { type: 'string', minLength: 1 } }
} as const;
type NewTask = FromSchema<typeof body>;

const typed = app.withTypeProvider<JsonSchemaToTsProvider>();
typed.post('/tasks', { schema: { body } }, async request => {
  const input: NewTask = request.body;
  return { title: input.title };
});`) +
      p('<code>as const</code> preserves literal schema values for inference. Select the type provider inside each feature plugin; type providers do not automatically propagate through every encapsulated scope. This provider infers from JSON Schema while Fastify’s standard Ajv validator handles runtime checks. A different provider may require validator and serializer compilers.') +
      note('API schema versus database schema', 'An HTTP contract describes what the client can send and receive. A Mongoose schema describes stored fields, indexes, defaults and persistence validation. They are separate boundaries. DRY means derive repeated API types and reuse field definitions; it does not mean exposing database documents directly.') + sources([['Type providers', F('Type-Providers')], ['JSON Schema to TS provider', 'https://github.com/fastify/fastify-type-provider-json-schema-to-ts']])),
    s('testing', 'Test contracts and replace external dependencies',
      p('Use inject() to exercise the HTTP lifecycle without opening a port. Start with a complete test that has no database or external dependencies. Register cleanup before making assertions so a failing test still closes the application.') +
      code(`import Fastify from 'fastify';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('GET /hello returns a greeting', async t => {
  const app = Fastify();
  t.after(() => app.close());
  app.get('/hello', async () => ({ message: 'Hello' }));

  const result = await app.inject({ method: 'GET', url: '/hello' });
  assert.equal(result.statusCode, 200);
  assert.deepEqual(result.json(), { message: 'Hello' });
});
`, 'hello.test.ts · complete test in your Fastify practice directory') +
      code('node --import tsx --test hello.test.ts', 'Run after the lesson’s TypeScript / tsx setup') +
      p('For a larger app, separate app construction from process startup and pass dependencies into the builder. A fake dependency lets an HTTP test isolate request behavior. Only a real-database test proves persistence rules; the Products track demonstrates that next level.') +
      exercise('Why should this route test not call app.listen()?', 'inject() can run validation, hooks, handlers and serialization without a port. Network and proxy behavior need separate end-to-end checks.') + sources([['Testing guide', F('Testing', 'Guides')]])),
  ],
};

