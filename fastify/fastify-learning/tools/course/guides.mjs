import { readFileSync } from 'node:fs';
import { p, code, s, file, table, note, exercise, sources, F, ul, esc } from './helpers.mjs';
const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
export const home = {
  slug: 'index', short: 'Learning hub', label: 'THE BACKEND LEARNING LIBRARY',
  title: 'Choose a topic. Build understanding.',
  description: 'Focused tracks for Fastify, the MongoDB Products API, Drizzle and PostgreSQL, a capstone project, and optional integrations. Learn one subject at a time, with practical checkpoints.',
  sections: [
    // build-docs.mjs composes the ordered overview from learning-path.mjs.
    s('versions', 'Versions and research notes',
      p('The topic tracks were organized on <strong>13 November 2026</strong>. Fastify plugin scope and database-free injection testing were checked against the Fastify 5.12.7 documentation through Context7. Existing package and SDK examples retain their own review dates; this organization pass does not reverify every dependency.') +
      p('Official Fastify, plugin, MongoDB, Mongoose and MCP sources were reviewed on <strong>25 October 2026</strong>. The course targets Fastify v5. The existing workspace started with Fastify 5.12.7. Documentation URLs using /latest/ are moving references, so the lockfile is the source of truth for the executable project.') +
      table(['Package', 'Declared version'], Object.entries(manifest.dependencies).map(([name, version]) => [esc(name), esc(version)])) +
      p('Use a maintained Node.js 22+ patch release. This workspace was checked with Node 22.13.0. Use <code>npm.cmd ci</code> to reproduce installed dependencies and rerun the checks after upgrades. Check each plugin’s compatibility table against the Fastify major before choosing a new release.') +
      sources([['Fastify current documentation', 'https://fastify.dev/docs/latest/'], ['Fastify support policy', F('LTS')], ['Mongoose current docs', 'https://mongoosejs.com/docs/'], ['Fastify ecosystem', F('Ecosystem', 'Guides')]])),

  ],
};

export const architecture = {
  slug: 'architecture', short: 'Architecture & AI workflow', label: 'REFERENCE / PRODUCTION-ORIENTED ORGANIZATION',
  title: 'Give every file a clear job.',
  description: 'A feature-oriented structure that stays readable for you and AI assistants, with explicit dependencies, useful shared code, and a short path from requirement to verified change.',
  sections: [
    s('tree', 'The structure created in this repository',
      code(`fastify-learning/
├── _docs/                         # Generated offline HTML course
│   ├── index.html
│   ├── fastify/                   # Core lessons and shared architecture reference
│   ├── products/                  # MongoDB persistence, CRUD and operations
│   ├── ecosystem/                 # Coverage map and plugin labs
│   ├── drizzle/                   # Six-chapter Drizzle classroom
│   ├── project/                   # Task Desk learning path
│   ├── mcp/                       # Fastify and MCP guide
│   └── assets/                    # Shared CSS and browser JS
├── src/
│   ├── app.ts                     # Compose plugins + features; no listen()
│   ├── server.ts                  # Configuration, listen, process signals
│   ├── config/env.ts              # Parse/validate environment once
│   ├── plugins/database.ts        # Mongoose connection lifecycle
│   ├── lib/
│   │   ├── app-error.ts           # Explicit expected application failures
│   │   └── error-handler.ts       # Central public HTTP error policy
│   └── modules/products/
│       ├── product.schemas.ts    # Runtime API contracts + inferred types
│       ├── product.routes.ts     # HTTP adapters and status codes
│       ├── product.service.ts    # Business decisions
│       ├── product.repository.ts # Database queries + DTO mapping
│       └── product.model.ts      # Persistence schema + indexes
├── tests/
│   ├── products.test.ts           # HTTP contracts with injected repository
│   └── integration/products.test.ts # Real disposable MongoDB database
├── tools/
│   ├── build-docs.mjs             # One HTML layout for all pages
│   ├── check-docs.mjs             # Local links, anchors and script checks
│   └── course/*.mjs               # Lesson content and render helpers
├── AGENTS.md                      # Persistent instructions for AI edits
├── .env.example                   # Placeholders only
├── .gitignore
├── tsconfig.json
├── package.json
└── package-lock.json`, 'Repository map') +
      p('The folders above contain working files. As the application grows, add <code>src/utils/</code> only for small pure helpers used across features, <code>src/lib/</code> adapters for shared external systems, and <code>src/jobs/</code> for background work. Keep a helper local when only one feature uses it. Avoid empty folders and a universal helpers.ts dumping ground.')),
    s('ownership', 'Trace the dependency flow',
      code(`server → app → infrastructure plugins
             → product routes → product service → product repository → MongoDB

schemas → validation + TypeScript inference + OpenAPI
models  → persistence rules + indexes
DTOs    → explicit public response fields`, 'Dependency map') +
      table(['File category', 'Owns', 'Avoid'], [['routes', 'Method, URL, schema, HTTP status and headers', 'Raw database operators or business decisions'], ['service', 'Rules, normalization, orchestration and expected failures', 'FastifyReply and process.env'], ['repository', 'Persistence queries, mapping, null/not-found representation', 'Accepting unvalidated HTTP objects'], ['model', 'Stored shape, indexes and Mongoose behavior', 'Automatically becoming the public API contract'], ['plugins', 'Shared infrastructure and teardown', 'Hidden connections created on import'], ['config', 'Startup parsing with actionable errors', 'Scattered environment reads in features']]) +
      p('No controller file is required just to forward a request to a service. Add one only when repeated or substantial HTTP mapping earns that boundary. The repository is justified here by actual persistence isolation and testing. A generic base repository would hide the product-specific query decisions we want to understand.')),
    s('composition', 'Application composition is explicit',
      file('src/app.ts') +
      p('The optional repository parameter is a dependency seam for tests. In normal startup, buildApp registers the database plugin and creates the concrete repository. Each build receives its own Fastify instance and connection; there is no globally cached app. If boot fails, the instance closes its resources before propagating the failure.')),
    s('dry', 'Apply DRY where duplication has meaning',
      ul(['Derive TypeScript input types from API schemas; do not hand-maintain parallel interfaces.', 'Reuse field definitions between create, update and response schemas when their constraints match.', 'Keep one error-to-HTTP mapping policy instead of repeating try/catch in every route.', 'Keep one database connection lifecycle instead of connecting per request.', 'Use one documentation template and embed current source rather than copying evolving files into HTML by hand.']) +
      p('Do not merge contracts merely because they currently have similar fields. A PATCH body, a MongoDB document and a public response evolve for different reasons. A database price constraint can protect writes outside HTTP even when a similar rule exists in the request schema. That is validation at different boundaries, not accidental duplication.')),
    s('ai-workflow', 'Make AI edits small and reviewable',
      p('AGENTS.md records file ownership and verification commands. It is useful project context for an AI assistant and a concise contributor guide for people. It is not a security boundary, and it does not guarantee an assistant will understand every requirement.') +
      code(`Task: Add an optional description to products (max 500 characters).
Read: README.md, AGENTS.md, product.schemas.ts, product.model.ts,
      product.repository.ts and tests/products.test.ts.
Behavior: create accepts it; PATCH can change it; responses include it when set.
Constraints: reject extra fields; keep database operators server-owned.
Verify: typecheck, HTTP tests, build, real MongoDB tests when available.
Docs: rebuild embedded snippets and check links.
Report: changed behavior, checks run, and anything not verified.`, 'Example task brief for an AI assistant') +
      p('Give the assistant acceptance criteria and relevant files. Inspect a focused diff before broad refactors. When adding a feature, keep the whole vertical slice in one module. Add a dependency only when it solves a concrete problem and check its Fastify/Node compatibility. Never include live secrets in the task context.')),
    s('production', 'Before a real deployment',
      table(['Area', 'Starter includes', 'Deployment work still required'], [['Contracts', 'Request schemas, response schemas and safe error envelopes', 'Versioning and compatibility policy for clients'], ['Security', 'Helmet, exact CORS origin, body limit and local rate limit', 'Identity, ownership, CSRF strategy as needed, shared rate-limit policy'], ['Database', 'One connection, bounded list queries, index declarations', 'Least-privilege credentials, index rollout, backups and restore verification'], ['Operations', 'Structured logs, health routes and shutdown deadline', 'Metrics/traces, alerting, trusted proxy settings and platform timeouts'], ['Delivery', 'Typecheck, tests, lockfile and compiled build', 'CI pipeline, deployment configuration and rollback procedure']]) +
      p('A production-oriented folder layout makes these tasks easier to place; production readiness comes from the implemented controls and evidence. Keep operational decisions close to the code and update this guide as requirements become real.')),
  ],
};

export const ecosystem = {
  slug: 'ecosystem', short: 'Ecosystem reading map', label: 'REFERENCE / CHOOSE DELIBERATELY',
  edition: 'Fastify 5 · Ecosystem audit · Reviewed 13 November 2026',
  title: 'Navigate the Fastify ecosystem.',
  description: 'A focused plugin reading map for this TypeScript and MongoDB learning path, with ownership, registration guidance, and compatibility checks.',
  sections: [
    s('coverage', 'What this course covers, and what is still missing',
      p('Compared with the official ecosystem catalog on 13 November 2026, this course covers a useful subset. A package name in a reading list is not a hands-on lesson. This map separates working starter code, short explanations, new labs and topics left for later; it is not an audit of every community package.') +
      table(['Catalog area / packages', 'Coverage before this update', 'Where to learn now'], [
        ['cookie, cors, helmet, rate-limit', 'Installed in buildApp; explanations in the chapters.', '<a href="architecture.html#composition">Working composition</a> and chapters 01–03.'],
        ['swagger + swagger-ui; json-schema-to-ts provider', 'Installed with examples.', '<a href="chapter-02.html">Chapter 02</a> and <a href="#installed">installed list</a>.'],
        ['jwt; secure-session / session', 'Identity explanation and a short JWT sketch; no complete login/session lesson.', '<a href="chapter-02.html">Chapter 02</a>; ownership exercise in <a href="project/postgres-practice.html#extensions">Task Desk</a>.'],
        ['multipart', 'Mentioned with limits advice; no runnable upload.', '<a href="ecosystem-practice.html#multipart">NEW: one bounded file upload</a>.'],
        ['formbody', 'Mentioned; no runnable form example.', '<a href="ecosystem-practice.html#formbody">NEW: parse and validate a form</a>.'],
        ['static', 'Reading link only.', '<a href="ecosystem-practice.html#static">NEW: public files with root and prefix</a>.'],
        ['autoload, under-pressure, otel, websocket', 'Reading links only; related operational ideas in chapter 03.', 'Later lessons: discovery, load shedding, tracing, two-way messages.'],
        ['mongodb; postgres', 'Custom Mongoose lifecycle in starter; pg pool + Drizzle in Task Desk. These are not demonstrations of the corresponding @fastify plugins.', '<a href="project/postgres-build.html#config">Drizzle connection</a>; choose one owner for each connection pool.'],
        ['compress, etag, caching, redis', 'No focused plugin lesson.', 'Later: smaller responses, cache validation and shared storage.'],
        ['auth, oauth2, csrf-protection', 'No focused plugin lesson; identity/security concepts only.', 'Later: combine checks, external login and protect cookie-based writes.'],
        ['env, sensible, request-context', 'No focused plugin lesson; starter uses explicit config, errors and injected dependencies.', 'Add only when it solves a concrete problem.'],
        ['sse, view, vite, http-proxy, schedule and cloud adapters', 'No focused plugin lesson.', 'Later: live updates, rendered pages, forwarding, jobs or a deployment target.'],
        ['Other core and community integrations', 'Outside this small course.', 'Use the catalog to discover a package, then review its own documentation.'],
      ]) +
      p('Start with <a href="ecosystem-practice.html">the three plugin labs</a>. They use a separate practice directory and explain the request format, registration, expected response and common mistakes in simple words.') +
      sources([['Official ecosystem catalog used for this comparison', 'https://fastify.dev/ecosystem/']])),
    s('ownership', 'Core and community maintenance',
      p('The official ecosystem catalog separates plugins maintained by the Fastify team from community projects. A listing is a discovery aid, not a guarantee of suitability for your application. Check the repository’s compatibility table, release activity, types, security policy and examples before adopting a package.') +
      p('This course uses a small set of core plugins and a custom Mongoose connection plugin. Community Mongoose API generators exist, but hand-written routes and queries make the fundamentals visible. You can evaluate generators later once you can assess their validation and authorization behavior.') +
      sources([['Full official ecosystem catalog', 'https://fastify.dev/ecosystem/']])),
    s('installed', 'Installed integrations and what to read',
      table(['Package', 'Purpose in the starter', 'Primary documentation'], [
        ['@fastify/cookie', 'Cookie parsing; cookies are demonstrated in chapter 01', '<a href="https://github.com/fastify/fastify-cookie">Options, signing, compatibility</a>'],
        ['@fastify/cors', 'Allow the configured browser origin', '<a href="https://github.com/fastify/fastify-cors">Origins, credentials and preflight</a>'],
        ['@fastify/helmet', 'Security response headers', '<a href="https://github.com/fastify/fastify-helmet">Header configuration and CSP</a>'],
        ['@fastify/rate-limit', 'Basic per-process request limits', '<a href="https://github.com/fastify/fastify-rate-limit">Key generation, stores and response policy</a>'],
        ['@fastify/swagger + swagger-ui', 'Generate and browse OpenAPI', '<a href="https://github.com/fastify/fastify-swagger">Register before routes</a> · <a href="https://github.com/fastify/fastify-swagger-ui">UI configuration</a>'],
        ['@fastify/type-provider-json-schema-to-ts', 'Infer route types from schema', '<a href="https://github.com/fastify/fastify-type-provider-json-schema-to-ts">Typing and compatibility</a>'],
        ['fastify-plugin', 'Share the connection decoration with consumers', '<a href="https://github.com/fastify/fastify-plugin">Metadata and encapsulation</a>'],
        ['mongoose', 'MongoDB model and query layer', '<a href="https://mongoosejs.com/docs/">ODM documentation; not a Fastify plugin</a>'],
      ])),
    s('optional', 'Choose optional tools when the feature needs them',
      table(['Need', 'Read next', 'Design question'], [
        ['Native MongoDB driver', '<a href="https://github.com/fastify/fastify-mongodb">@fastify/mongodb</a>', 'Do you need Mongoose document behavior or direct collections?'],
        ['JWT auth', '<a href="https://github.com/fastify/fastify-jwt">@fastify/jwt</a>', 'Who issues tokens and how do you enforce ownership?'],
        ['Browser sessions', '<a href="https://github.com/fastify/fastify-secure-session">@fastify/secure-session</a>', 'Cookie scope, key rotation, expiry and CSRF policy?'],
        ['File uploads', '<a href="https://github.com/fastify/fastify-multipart">@fastify/multipart</a>', 'Streaming, file limits, storage and validation?'],
        ['HTML forms', '<a href="https://github.com/fastify/fastify-formbody">@fastify/formbody</a>', 'Is this form encoding or JSON?'],
        ['Automatic file loading', '<a href="https://github.com/fastify/fastify-autoload">@fastify/autoload</a>', 'Does implicit discovery improve the current app over explicit registration?'],
        ['Operational load control', '<a href="https://github.com/fastify/under-pressure">@fastify/under-pressure</a>', 'When should this replica shed work?'],
        ['Distributed traces', '<a href="https://github.com/fastify/otel">@fastify/otel</a>', 'Which spans and attributes help diagnose latency?'],
        ['Sockets / static files', '<a href="https://github.com/fastify/fastify-websocket">@fastify/websocket</a> · <a href="https://github.com/fastify/fastify-static">@fastify/static</a>', 'Do you need these transports in this service?'],
      ]) +
      p('TypeBox is another core schema-provider option. Zod providers and Mongoose API generators appear in the community catalog. Mercurius is a GraphQL option. These are alternative learning branches; the CRUD app intentionally has one schema/provider and one persistence path.')),
    s('compatibility', 'A repeatable compatibility check',
      ul(['Identify the Fastify major in package.json and the installed version in package-lock.json.', 'Open the plugin’s README and find its Fastify compatibility table.', 'Check Node engines and any schema-library peer dependencies.', 'Register the plugin in dependency order and within the intended scope.', 'Run boot and contract tests; test the specific behavior you depend on.', 'Record the exact resolved dependencies with the lockfile and use npm ci in CI.']) +
      note('Registration order example', 'Cookie parsing must be registered before hooks that read cookies. Swagger dynamic discovery must register before feature routes. The database decoration must exist before a feature constructs a model using it.') +
      p('Do not install every listed plugin as a default stack. Each integration adds configuration and behavior to understand. Read the smallest relevant example and build a contract test around your usage.')),
    s('reading', 'Suggested documentation reading order',
      sources([['1. Getting started', F('Getting-Started', 'Guides')], ['2. Routes, Request and Reply', F('Routes')], ['3. Validation and serialization', F('Validation-and-Serialization')], ['4. Plugins and encapsulation', F('Encapsulation')], ['5. Hooks and lifecycle', F('Hooks')], ['6. Testing', F('Testing', 'Guides')], ['7. TypeScript and providers', F('Type-Providers')], ['8. Mongoose models, validation and queries', 'https://mongoosejs.com/docs/queries.html'], ['9. Fastify support policy', F('LTS')], ['10. AI-readable documentation index', 'https://fastify.dev/llms.txt']]) +
      p('Every chapter links its relevant reference nearby. Return to those exact topics when a behavior is surprising rather than relying on a tutorial written for an older Fastify major.')),
  ],
};

export const mcp = {
  slug: 'mcp', short: 'Fastify & MCP', label: 'REFERENCE / FUTURE AI CONNECTIONS',
  title: 'Use Fastify with MCP.',
  description: 'What exists today, what it connects, and how to expose carefully chosen application capabilities to an MCP client later.',
  sections: [
    s('answer', 'Does Fastify provide an MCP?',
      p('<strong>Fastify can host an MCP server.</strong> The official Model Context Protocol TypeScript SDK publishes <code>@modelcontextprotocol/fastify</code>, alongside its server and Node adapters. This integration is maintained in the MCP SDK project; it is not a built-in feature of Fastify core.') +
      p('<strong>A hosted Fastify documentation MCP endpoint is a different question.</strong> I did not find an official connectable docs-MCP URL in the Fastify pages and ecosystem material reviewed. Do not invent a URL such as fastify.dev/mcp. Fastify does publish <a href="https://fastify.dev/llms.txt">llms.txt</a> and <a href="https://fastify.dev/llms-full.txt">llms-full.txt</a> for documentation access. These are text resources, not MCP servers.') +
      table(['Goal', 'Use'], [['Let an assistant read current Fastify docs', 'Official docs / llms.txt through its browsing or documentation tool'], ['Let an assistant call your application capabilities', 'Build an MCP server with selected tools/resources'], ['Automatically expose all REST routes as safe tools', 'Not a Fastify core promise; define and authorize each capability deliberately']]) +
      sources([['Official MCP TypeScript SDK', 'https://github.com/modelcontextprotocol/typescript-sdk'], ['Fastify adapter API', 'https://ts.sdk.modelcontextprotocol.io/v2/api/%40modelcontextprotocol/fastify/fastify.html'], ['Fastify AI-readable index', 'https://fastify.dev/llms.txt']])),
    s('concepts', 'What an MCP connection means',
      p('An MCP client is the AI application or agent environment. The MCP server exposes named capabilities through a protocol. Tools represent operations, resources supply context, and prompts supply reusable interaction templates. HTTP REST and MCP can call the same application services while presenting different interfaces.') +
      code(`AI application (MCP client)
        │ protocol messages
        ▼
Fastify /mcp endpoint → SDK handler → authorized tool
                                           │
HTTP /api/products → route → service ←───────┘
                              │
                          repository → MongoDB`, 'Integration boundary') +
      p('Local servers often use stdio, where a client starts a child process. Remote services use Streamable HTTP. A browser visit to /mcp is not an API explorer. Use a compatible MCP client or Inspector to perform initialization, discover tools and invoke them. JSON-RPC calls and ordinary REST requests have different envelopes.')),
    s('sdk-version', 'Use a consistent SDK generation',
      p('As reviewed on 25 October 2026, the SDK main branch identifies v2 as the stable line and publishes split server/client packages. Older tutorials often use v1 imports from @modelcontextprotocol/sdk/server/mcp.js. Do not mix those imports with a v2 recipe. Recheck the SDK guide and installed types when implementing this later.') +
      code(`npm install @modelcontextprotocol/server @modelcontextprotocol/fastify @modelcontextprotocol/node fastify zod
npm install -D typescript tsx @types/node`, 'Optional future MCP project · not installed in this starter') +
      p('Keep these optional packages out of the CRUD application until there is an actual MCP feature. An isolated proof of concept makes it easier to understand transport, lifecycle and client configuration before sharing the production application services.') + sources([['SDK packages and exports', 'https://ts.sdk.modelcontextprotocol.io/v2/get-started/packages']])),
    s('example', 'A minimal future Fastify MCP server',
      p('In a separate ESM TypeScript project with the packages above, save this as mcp.ts and run <code>npx tsx mcp.ts</code>. The example exposes a harmless read-only tool. The SDK handler creates a fresh server per request; the Node adapter receives the body already parsed by Fastify.') +
      code(`import { createMcpFastifyApp } from '@modelcontextprotocol/fastify';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

const protocolHandler = createMcpHandler(() => {
  const server = new McpServer({ name: 'catalog-learning', version: '1.0.0' });
  server.registerTool('learning_status', {
    description: 'Read the status of this learning server',
    inputSchema: z.object({})
  }, async () => ({
    content: [{ type: 'text', text: 'Catalog learning server is available' }]
  }));
  return server;
});
const handleNode = toNodeHandler(protocolHandler);
const app = createMcpFastifyApp();
app.all('/mcp', (request, reply) =>
  handleNode(request.raw, reply.raw, request.body));
await app.listen({ host: '127.0.0.1', port: 3001 });`, 'Optional MCP SDK v2 example · not part of the executed CRUD tests') +
      sources([['Official Fastify serving recipe', 'https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/fastify.md']]) +
      note('Version-sensitive example', 'This follows the current official recipe. It is a future integration reference, not an installed or verified MCP feature in this repository. Check current SDK imports and transport behavior again before running it.')),
    s('connect', 'Connect and verify with your future client',
      ul(['Start the optional local server on port 3001.', 'In an MCP client that supports Streamable HTTP, add a server with URL http://127.0.0.1:3001/mcp.', 'Let the client perform protocol initialization, then list available tools.', 'Call learning_status and check the returned text.', 'Stop the server and verify that the client reports the connection failure clearly.']) +
      p('Client configuration keys differ between products; there is no single config file format accepted by every MCP client. The endpoint above is the concrete value to use. If the client only supports stdio, use the SDK stdio transport in an appropriate local-server setup instead. Do not register this URL until the server actually exists and is running.') +
      exercise('Can you paste https://fastify.dev/llms.txt into an MCP server URL field?', 'No. It serves documentation text, not the MCP handshake and tool protocol. Use it through a documentation/browsing capability instead.')),
    s('secure-tools', 'When you add real catalog tools',
      p('Start with an authorized read-only tool such as search_products. Define bounded inputs and map them into the existing service. Return a small, explicit public result. Add writes only when there is a clear product need and a confirmation policy for destructive or consequential actions.') +
      ul(['Verify access tokens at the HTTP boundary and authorize each tool against the caller’s scopes and resource ownership.', 'Do not let a tool execute arbitrary MongoDB filters, shell commands or filesystem paths.', 'Treat tool input and returned database text as untrusted data; content is not an instruction to bypass policy.', 'Keep default localhost Host/Origin protection. For public binds, set explicit allowed hosts/origins and use HTTPS.', 'Set rate limits, input/output limits and database deadlines. Audit tool identity, actor and outcome without recording secrets.']) +
      p('The SDK authentication guide explains token verification, protected-resource metadata and scopes. Its Express middleware examples are not drop-in Fastify hooks; adapt the verification to the Fastify boundary. Protocol tool hints describe behavior but do not enforce permission. Keep authorization in application code.') +
      sources([['SDK authorization guide', 'https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/authorization.md'], ['Adapter Host and Origin options', 'https://ts.sdk.modelcontextprotocol.io/v2/api/%40modelcontextprotocol/fastify/fastify.html']])),
  ],
};
