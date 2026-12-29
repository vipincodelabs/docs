import { p, code, s, table, note, exercise, sources, F, ul } from './helpers.mjs';
export const basics = {
  slug: 'chapter-01', short: '01 · Foundations', label: 'CHAPTER 01 / START HERE',
  title: 'Build your Fastify foundation.',
  description: 'Understand the HTTP request, write typed routes, validate input, and send predictable responses before introducing a database.',
  sections: [
    s('mental-model', 'What Fastify does',
      p('A client sends an HTTP request. Fastify chooses a route, parses supported input, runs your hooks and handler, and sends an HTTP response. Your application supplies the business rules and persistence. Node.js runs the process; TypeScript checks your source before JavaScript runs.') +
      p('You should already be comfortable with objects, imports, promises, async/await, and basic TypeScript interfaces. An async handler lets Node serve other work while it waits for I/O. A large synchronous calculation still blocks the event loop.') +
      table(['Term', 'Meaning', 'Example'], [
        ['Route', 'HTTP method plus URL pattern', '<code>GET /products/:id</code>'],
        ['Handler', 'Function called for a matching route', 'Read one product and return JSON'],
        ['Plugin', 'A registered unit of application behavior', 'Database connection or product routes'],
        ['Schema', 'Runtime contract for input or output', 'Price is a non-negative number'],
        ['Hook', 'Function at a lifecycle stage', 'Verify a token before a handler'],
      ]) + sources([['Getting started', F('Getting-Started', 'Guides')]])),
    s('setup', 'Set up TypeScript and ESM',
      p('Use a maintained Node.js 22+ patch release. For the smallest exercise, use this repository’s installed toolchain and run hello.ts directly. No environment file or database is needed. The main application’s dev command belongs to the separate Products track.') +
      code('npm.cmd ci', 'PowerShell · repository root · install the existing locked dependencies') +
      p('Alternatively, create a separate practice directory and use the minimal toolchain below. All later commands and files belong in that directory when you choose this option.') +
      code(`npm init -y
npm install fastify@5
npm install -D typescript tsx @types/node
# Add "type": "module" to package.json.`, 'Terminal · new project only') +
      p('Use <code>module: "NodeNext"</code>, <code>moduleResolution: "NodeNext"</code>, <code>strict: true</code>, and <code>types: ["node"]</code> in tsconfig.json. In ESM TypeScript files, write imports such as <code>./app.js</code>; TypeScript resolves the corresponding .ts source and preserves the correct compiled path. tsx runs source quickly in development; it does not replace a typecheck.') +
      note('Two checks, two responsibilities', '<code>npm.cmd run typecheck</code> catches static mistakes in this repository. In a fresh project with tsconfig.json, use <code>npx.cmd tsc --noEmit</code> or add an equivalent package script. A JSON Schema catches invalid external data at runtime. You need both.') + sources([['TypeScript reference', F('TypeScript')], ['Node.js releases', 'https://nodejs.org/en/about/previous-releases']])),
    s('first-server', 'Your first server',
      p('Save this independent exercise as <code>hello.ts</code> in your chosen working directory (repository root or separate practice project). Run <code>npx.cmd tsx hello.ts</code>. Do not run another server on the same port at the same time.') +
      code(`import Fastify from 'fastify';

const app = Fastify({ logger: true });
app.get('/hello', async () => ({ message: 'Hello, Fastify!' }));

try {
  await app.listen({ host: '127.0.0.1', port: 3000 });
} catch (error) {
  app.log.error(error);
  await app.close();
  process.exitCode = 1;
}`) +
      p('Visit <code>http://127.0.0.1:3000/hello</code>. Expect status 200 and <code>{"message":"Hello, Fastify!"}</code>. Fastify serializes the returned object as JSON. <code>listen()</code> boots registered plugins before accepting traffic. Binding to 127.0.0.1 keeps this exercise local; containers commonly need 0.0.0.0.') +
      exercise('Add GET /health that returns { status: "ok" }. What happens if you POST to /hello?', 'GET /health should return 200. POST /hello has no matching method/route, so it returns a not-found response. A URL alone does not define an endpoint.')),
    s('request-parts', 'Read a request without mixing its parts',
      code(`PATCH /products/507f1f77bcf86cd799439011?notify=true
Content-Type: application/json
Authorization: Bearer <token>
Cookie: theme=dark

{"price": 19.99}`, 'HTTP anatomy') +
      table(['Location', 'Fastify property', 'Use'], [
        ['Path placeholder', '<code>request.params</code>', 'Which resource? Here, product id.'],
        ['After ?', '<code>request.query</code>', 'Optional selection or behavior, such as page or sort.'],
        ['Payload', '<code>request.body</code>', 'Data submitted to create or update a resource.'],
        ['HTTP headers', '<code>request.headers</code>', 'Metadata, media type, authorization; names are lowercased.'],
        ['Cookie header', '<code>request.cookies</code>', 'Available after registering @fastify/cookie.'],
        ['Request context', '<code>request.id</code>, <code>request.log</code>', 'Correlate diagnostic logs for this request.'],
      ]) +
      p('A query string arrives as text. A schema may convert "2" to a number and "false" to a boolean. Do not use <code>Boolean("false")</code>, which evaluates to true. Query values can be missing or malformed, and repeated keys may produce arrays; validate the shape before use. Do not put passwords or tokens in URLs because URLs are frequently logged.') +
      sources([['Request reference', F('Request')]])),
    s('routes', 'Routes, params, and query strings',
      p('Use a path param for identity and query params for selection. Static routes such as /products/search are more specific than a placeholder like /products/:id. Prefixes let a feature expose relative routes under /api/products. Use one consistent trailing-slash convention; test the paths that clients actually call.') +
      code(`// Add before listen() in hello.ts.
app.get<{
  Params: { id: string };
  Querystring: { preview?: boolean };
}>('/products/:id', {
  schema: {
    params: {
      type: 'object', required: ['id'],
      properties: { id: { type: 'string', minLength: 1 } }
    },
    querystring: {
      type: 'object', additionalProperties: false,
      properties: { preview: { type: 'boolean', default: false } }
    }
  }
}, async request => ({
  id: request.params.id,
  preview: request.query.preview
}));`) +
      p('Try <code>/products/abc?preview=true</code>, then <code>?preview=banana</code>. The second request should fail validation with 400. The generic names are <code>Params</code>, <code>Querystring</code>, <code>Body</code>, <code>Headers</code>, and <code>Reply</code>. The schema key is <code>querystring</code>; the runtime property is <code>request.query</code>. In chapter 02, we infer these types instead of manually repeating them.') + sources([['Routes reference', F('Routes')]])),
    s('body', 'JSON bodies and runtime validation',
      p('Fastify handles JSON and text/plain bodies out of the box. Send the matching Content-Type header. URL-encoded forms need @fastify/formbody; file uploads need @fastify/multipart. A GET body is a poor API contract: use query params for read selection. Malformed JSON fails before your handler; unsupported content types generally produce 415.') +
      code(`app.post<{ Body: { title: string; done?: boolean } }>('/tasks', {
  schema: {
    body: {
      type: 'object', additionalProperties: false,
      required: ['title'],
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        done: { type: 'boolean', default: false }
      }
    }
  }
}, async (request, reply) => {
  return reply.code(201).send({ id: 'demo-id', ...request.body });
});`) +
      p('This example explains the body contract; it does not persist tasks. Fastify v5 expects full JSON Schemas, including <code>type: "object"</code> for object contracts. TypeScript interfaces disappear at runtime, so an interface alone cannot reject a negative price or missing title.') +
      note('Rejecting unknown fields', 'Fastify’s default Ajv configuration can remove extra properties when a schema disallows them. The starter explicitly sets <code>removeAdditional: false</code> to reject them with 400 instead. If you use the hello.ts exercise, add the same Ajv option to the Fastify constructor to get that behavior.') +
      sources([['Validation and serialization', F('Validation-and-Serialization')]])),
    s('reply', 'Return data, status codes, and headers',
      table(['Status', 'Use in this course'], [['200', 'Successful read or update'], ['201', 'Created resource; include a Location header'], ['204', 'Successful deletion with no body'], ['400', 'Invalid input'], ['401 / 403', 'Missing or invalid authentication / authenticated but forbidden'], ['404', 'Route or resource missing'], ['409', 'Conflict, such as a unique index violation'], ['429', 'Rate limit exceeded'], ['500 / 503', 'Unexpected server error / unavailable dependency']]) +
      code(`app.get('/download-info', async (_request, reply) => {
  return reply
    .header('cache-control', 'no-store')
    .code(200)
    .send({ url: '/downloads/manual.pdf' });
});

app.get('/old-home', async (_request, reply) => {
  return reply.redirect('/hello', 302);
});`) +
      p('An async handler should either return the data or return/await the reply. Avoid sending a reply and then returning unrelated data. A 204 response must not include JSON. Use <code>reply.type("text/html")</code> for HTML, and escape untrusted data before inserting it into HTML. Output schemas define which fields become public; they are especially useful for keeping stored secrets out of JSON.') + sources([['Reply reference', F('Reply')]])),
    s('debugging', 'Errors, logs, and your first test',
      p('Throw an error when an async operation fails; Fastify catches rejected handlers. Add a central error handler for a consistent public format. Send an understandable message to the client and retain internal details in server logs. Never log credentials or entire user bodies by default.') +
      code(`// Independent exercise: save as hello.test.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import Fastify from 'fastify';

test('hello returns JSON', async t => {
  const app = Fastify();
  t.after(() => app.close());
  app.get('/hello', async () => ({ message: 'Hello, Fastify!' }));
  const result = await app.inject({ method: 'GET', url: '/hello' });
  assert.equal(result.statusCode, 200);
  assert.deepEqual(result.json(), { message: 'Hello, Fastify!' });
});`, 'Run: node --import tsx --test hello.test.ts') +
      p('<code>inject()</code> boots plugins and exercises the HTTP lifecycle without binding a network port. It still runs validation, hooks, handlers, and serialization. Close the instance to release resources. In the application, logging is enabled centrally and <code>request.log.info({ productId }, "product read")</code> attaches request context.') + sources([['Testing guide', F('Testing', 'Guides')], ['Logging reference', F('Logging')]])),
    s('checkpoint', 'Foundation checkpoint',
      ul(['Explain the difference between /products/:id and ?category=books.', 'Build an in-memory task list with GET, POST, PATCH, and DELETE.', 'Reject a missing title, negative price, and invalid boolean.', 'Set and clear a preference cookie. Inspect the actual browser headers.', 'Use inject() to prove a valid request succeeds and invalid input fails.']) +
      exercise('A typed handler expects { price: number }, but someone sends { "price": "free" }. What rejects it?', 'A runtime body schema rejects it. TypeScript cannot validate a network payload. Without the schema, the type annotation only tells the compiler what you claimed to receive.') +
      p('Move to chapter 02 once you can write and test a typed route without copying an entire application.')),
  ],
};
