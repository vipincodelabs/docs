import { p, s, table, ul, note, code, exercise } from './helpers.mjs';

import { learningOrder, tracks, trackFor, neighbors } from './tracks.mjs';
const key = page => page.slug.split('/').at(-1);
const link = (slug, title, anchor = '') => `<a href="${slug}.html${anchor ? '#' + anchor : ''}">${title}</a>`;
const source = path => `<a href="../${path}">${path}</a>`;
const product = name => source(`src/modules/products/product.${name}.ts`);

// Each lesson has its own task and evidence, rather than a generic reading reminder.
const connections = {
  'chapter-01': {
    focus: 'A shop client sends a product name and price. Fastify must read the request, reject bad input and return the right status.',
    files: `${product('routes')} shows the real endpoints. ${product('schemas')} describes allowed input. Read these after the small hello.ts examples.`,
    task: 'In hello.ts, add a small POST route with a required name. Send a valid name, omit it, then use an unsupported method. Predict the status before each request.',
    check: 'You can explain params versus query versus body, show a 201 and a 400, and test a request with inject(). The small /tasks example keeps no database state.',
  },
  'chapter-02': {
    focus: 'Compose routes with scoped plugins, choose lifecycle hooks and infer types from runtime schemas.',
    files: source('src/app.ts') + ' illustrates composition; the small examples below teach the mechanics.',
    task: 'Draw a parent plugin with two children. Place a hook in one child and predict which routes see it. Then infer one request body from JSON Schema.',
    check: 'Explain encapsulation, dependency order, hook timing and why schema inference does not replace runtime validation.',
  },
  architecture: {
    focus: 'A customer creates a book, searches by price and later edits it. Trace those actions through the actual Products files before creating more folders.',
    files: `${source('src/server.ts')} starts the process; ${source('src/app.ts')} builds the app; ${product('routes')}, ${product('service')} and ${product('repository')} handle the feature.`,
    task: 'Use the request walkthrough below. For each step, say what data enters, what rule is checked and what leaves the file.',
    check: 'Given a new requirement, you can name the files that change and choose an HTTP test or real-database test for each behavior.',
  },
  'chapter-04': {
    focus: 'Run a real shop catalog: create a book, find it by category and price, update the price, then delete it.',
    files: `${product('schemas')}, ${product('model')}, ${product('repository')}, ${product('service')} and ${product('routes')} form one complete feature. ${source('tests/products.test.ts')} tests HTTP behavior.`,
    task: 'Run the request sequence. Then try inStock=false, minPrice=0, an empty PATCH, and a valid-looking id that does not exist.',
    check: 'Explain which failures happen in schema validation, which happen in the service, and why list data and its count must use the same filter.',
  },
  drizzle: {
    focus: 'Learn SQL through Paper Trail, a standalone blog data layer with no Fastify server.',
    files: source('examples/drizzle-blog/README.md'),
    task: 'Describe one author with two posts as rows. Label the primary key and the foreign key. Explain which program stores the rows after Node exits.',
    check: 'You can separate PostgreSQL, the pg driver, Drizzle ORM and Drizzle Kit, and you know which directory and database each exercise uses.',
  },
  'drizzle-foundations': {
    focus: 'Store Asha once, then store her posts with author ids. The schema describes the storage rules; a migration creates those rules in PostgreSQL.',
    files: source('examples/drizzle-blog/src/schema.ts') + ' defines the blog storage rules.',
    task: 'Create the blog tables in a disposable local database. Read the generated SQL before applying it. Try a post whose author does not exist.',
    check: 'You can explain the foreign-key rejection and why a TypeScript inferred insert type cannot validate a network request.',
  },
  'drizzle-queries': {
    focus: 'An editor lists drafts and updates one post. A WHERE condition must select only the intended rows; the returned fields must fit the caller.',
    files: 'Use the blog lab files named below; keep all queries in the isolated PostgreSQL workspace.',
    task: 'Create two drafts. Update only one, verify the other is unchanged, then list only published posts with explicit columns and ordering.',
    check: 'You can explain a missing returned row, why an update needs WHERE, and why an arbitrary request object must not become a database update.',
  },
  'drizzle-relations': {
    focus: 'A blog screen needs post titles and author names. A join matches rows; a foreign key protects stored links; an ORM relation helps shape a result.',
    files: source('examples/drizzle-blog/src/schema.ts') + ' contains tables and foreign keys.',
    task: 'Predict the rows from a join before running it. Include an author with no posts, then compare inner and left joins. Add a limit and deterministic ordering.',
    check: 'Explain why a post can appear several times after joining comments, and why relations metadata alone does not create a foreign-key constraint.',
  },
  'drizzle-advanced': {
    focus: 'Publishing a post changes its status and creates an event. Both writes must succeed together. Two editors can still race, so a transaction needs a concurrency policy.',
    files: source('examples/drizzle-blog/src/blog.ts') + ' contains the publishing operation.',
    task: 'Use a disposable database to make the second write fail, then inspect whether the first write rolled back. Explain what two simultaneous publishers could do.',
    check: 'Separate atomic rollback from concurrent-write protection. Explain why a migration should be reviewed and why an index must serve a real query.',
  },
  'drizzle-project': {
    focus: 'Run the blog data layer end to end, then rebuild one milestone from memory.',
    files: source('examples/drizzle-blog/README.md') + ' is the runnable entry point.',
    task: 'Complete one blog milestone from memory. Write down its inputs, persistence rule, expected output and failure case before opening the answer.',
    check: 'You can explain how to create, join, publish and roll back data. You also know that this example has no finished HTTP API or user authentication.',
  },
  'postgres-project': {
    focus: 'A person tracks work in projects. A task moves todo → doing → done, and each real status change needs a history event.',
    files: `This guide describes code you will create in a new Task Desk directory. ${source('src/modules/products/product.service.ts')} is an existing pattern to study, not an already implemented task feature.`,
    task: 'Write a request and expected response for task creation, a missing project and a forbidden status transition. Decide behavior before tables.',
    check: 'You can name the first slice and its limits. You know that project CRUD and several task operations are later exercises, not already supplied endpoints.',
  },
  'postgres-database': {
    focus: 'A task must point to a real project. Deleting a task removes its history; deleting a project with tasks is restricted in this design.',
    files: `Create the schema and migration files listed below in the new Task Desk project. Compare ${product('model')} only for file ownership; MongoDB documents are not SQL table definitions.`,
    task: 'For each table, explain its key, required values and delete policy. Generate a migration, inspect the SQL, then apply it to the local practice database.',
    check: 'You can rebuild an empty database from migrations. You know generate writes migration files and migrate applies pending files; generate alone changes no database.',
  },
  'postgres-build': {
    focus: 'Build create task → read task → change status. The service chooses allowed transitions; the repository locks the row and commits status plus event together.',
    files: `The filenames below belong to the new project. Compare ${product('routes')} for HTTP mapping, ${product('service')} for decisions and ${product('repository')} for persistence.`,
    task: 'Create a task, move todo to doing, then repeat the old fromStatus=todo request. Inspect both tasks and task_events after each request.',
    check: 'Expect 201 on create, 200 on the first transition and 409 for the stale request. The rejected request must not add an event. Verify SQL behavior with a real database.',
  },
  'postgres-practice': {
    focus: 'Finish the personal workflow: project creation, task lists, text edits, history and deletion. Keep the scope small enough to verify.',
    files: `Extend your new Task Desk module. Compare ${source('tests/products.test.ts')} with ${source('tests/integration/products.test.ts')} to see the two testing boundaries in the existing app.`,
    task: 'Choose one missing endpoint. Write its allowed input and failure cases, implement every required layer, then show evidence from HTTP and persistence checks.',
    check: 'Demonstrate the final workflow at the end of this page. Do not count fake tests as evidence of foreign keys, rollback, row locks or cascade deletion.',
  },
  'chapter-03': {
    focus: 'The app works with one user. Now ask what happens with slow queries, two simultaneous writers, failed dependencies and shutdown during a request.',
    files: `${source('src/server.ts')} owns process shutdown. ${source('src/app.ts')} owns health routes. ${product('repository')} bounds list queries and ${product('model')} declares indexes.`,
    task: 'Choose one real list query and explain its ordering and index. Then trace how the app stops accepting work and closes its database connection.',
    check: 'Explain query budgets, a concurrency policy, readiness versus liveness, and what the starter still needs before a public deployment.',
  },
  ecosystem: {
    focus: 'A browser needs a form or upload. Start from that user action, check what the app already supports, then choose the smallest needed integration.',
    files: `${source('src/app.ts')} shows installed plugins. ${source('package.json')} lists dependencies. A package in this reading map is not necessarily installed.`,
    task: 'Pick a real feature, state why core JSON handling is insufficient, then check the proposed plugin compatibility and registration order.',
    check: 'Separate installed behavior, runnable labs and reading-only topics. You can explain the added responsibility before installing a package.',
  },
  'ecosystem-practice': {
    focus: 'A form sends text fields; an upload sends file parts; a static route serves a public file. These are three different HTTP jobs.',
    files: `The complete lab servers below are new practice files. In the main API, plugin setup belongs in ${source('src/app.ts')}; feature behavior stays with its module.`,
    task: 'Run one server at a time. Show a successful form, an oversized upload rejection and a missing public file. Record the expected status for each.',
    check: 'You know parsing does not replace validation, the upload lab discards bytes, and public static files are unsuitable for private task attachments.',
  },
  mcp: {
    focus: 'An AI client may ask to find a product. An MCP tool is another entry point to a capability, with its own input, identity and permission checks.',
    files: `${product('service')} is a possible future shared capability. No MCP server is implemented in src; the examples on this page describe an isolated future integration.`,
    task: 'Design a read-only find-product tool on paper. List validated arguments, caller permissions, output fields and the error for an unknown product.',
    check: 'Explain why documentation access does not give an AI client database access, and why a new transport must preserve ownership and business rules.',
  },
};

// Introductions describe only the current track. Cross-track choices live on the hub.
const prerequisites = {
  'chapter-01': 'Know objects, imports, async/await and basic TypeScript. The core exercises need no database.',
  'chapter-02': 'Complete the foundations checkpoint: write a route and explain runtime input validation.',
  architecture: 'Complete Fastify essentials. Open the existing Products source files beside this guide.',
  'products-persistence': 'Read the Products architecture walkthrough and understand plugin registration.',
  'chapter-04': 'Read architecture and persistence. Use MongoDB for the full workflow; injected tests can run without it.',
  'chapter-03': 'Run the Products CRUD workflow. No Drizzle or Task Desk work is required.',
  drizzle: 'Know TypeScript and async/await. Start directly here for database-only study.',
  'drizzle-foundations': 'Read the Drizzle introduction and prepare the isolated blog package.',
  'drizzle-queries': 'Create the blog tables, seed the data and identify ids in your own database.',
  'drizzle-relations': 'Practice select, insert, update and delete; understand keys and WHERE conditions.',
  'drizzle-advanced': 'Complete daily queries and connected data; understand why related writes must agree.',
  'drizzle-project': 'Complete the preceding Drizzle lessons and keep the blog on its pinned package family.',
  'postgres-project': 'Know Fastify contracts, service/repository boundaries and Drizzle transactions. Products is a useful reference, not a required migration.',
  'postgres-database': 'Write the Task Desk requirements first. Review constraints and migrations if needed.',
  'postgres-build': 'Create and migrate your separate Task Desk database before building this slice.',
  'postgres-practice': 'Run the first Task Desk slice and distinguish injected HTTP tests from SQL integration tests.',
  ecosystem: 'Understand Fastify registration, schemas and Content-Type. Choose a plugin for a real requirement.',
  'ecosystem-concepts': 'Understand request headers, schemas and plugin registration. These are optional integration patterns.',
  'ecosystem-practice': 'Read the relevant ecosystem entry; use a separate lab directory and run one server at a time.',
  mcp: 'Understand validation, business rules and permissions. This optional study does not require Task Desk.',
};

connections['products-persistence'] = {
  focus: 'The Products API needs one owned database connection and a model that describes stored products.',
  files: source('src/plugins/database.ts') + ' and ' + product('model'),
  task: 'Trace when the Mongoose connection opens and closes. Compare a stored product field with its public HTTP schema.',
  check: 'Explain connection ownership, model versus document, lean reads, update validators and explicit response mapping.',
};
connections['ecosystem-concepts'] = {
  focus: 'A browser cookie, verified identity and OpenAPI specification solve different problems. Study the integration you need.',
  files: source('src/app.ts') + ' shows installed plugins; authentication patterns below are conceptual extensions.',
  task: 'Choose one integration. Identify its plugin setup, validated inputs and expected output, then state what the example does not implement.',
  check: 'Separate cookie signing from encryption, identity from authorization, and an OpenAPI description from runtime request handling.',
};

export function connectCourse(pages) {
  const ordered = learningOrder.map(slug => {
    const page = pages.find(item => key(item) === slug);
    if (!page) throw new Error('Missing course lesson: ' + slug);
    return page;
  });
  if (new Set(learningOrder).size !== pages.length || ordered.length !== pages.length) throw new Error('Every lesson must belong to exactly one track');
  for (const page of ordered) {
    if (key(page) === 'index') continue;
    const plan = connections[key(page)];
    const track = trackFor(page);
    const { next } = neighbors(page, ordered);
    page.sections.unshift(s('your-place', 'Before you start',
      p('<strong>Prerequisites:</strong> ' + prerequisites[key(page)]) +
      p('<strong>Learning goal:</strong> ' + plan.focus) +
      p('<strong>Working files:</strong> ' + plan.files) +
      note('Workspace · ' + track.title, track.workspace)));
    page.sections.push(s('use-it', 'Practice and checkpoint',
      p('<strong>Try without the answer:</strong> ' + plan.task) +
      p('<strong>Evidence of understanding:</strong> ' + plan.check) +
      p(next ? 'Continue within this track: ' + link(next.slug, next.short) + '.' : 'Track complete. Rebuild the exercise from memory, then return to ' + link('index', 'the learning hub') + ' when you want another topic.')));
    for (let i = 0; i < page.sections.length - 1; i++) {
      page.sections[i].body += '<p class="section-next">Next on this page: <a href="#' + page.sections[i + 1].id + '">' + page.sections[i + 1].title + '</a>.</p>';
    }
  }
  return ordered;
}

export function overviewSections(pages) {
  const find = slug => pages.find(page => key(page) === slug);
  return [
    s('roadmap', 'Choose one learning track',
      p('Start with the topic you want to learn. Each track has its own prerequisites, workspace, practice and checkpoint. Previous and Next stay inside that track; finishing a track returns you here.') +
      '<div class="cards">' + tracks.map((track, i) => '<a class="card" href="#track-' + track.id + '"><small>TRACK ' + String(i + 1).padStart(2, '0') + ' · ' + track.lessons.length + ' LESSONS</small><b>' + track.title + '</b><p>' + track.description + '</p></a>').join('') + '</div>' +
      note('A starting point', 'New to backend work? Start with Fastify essentials, then study the existing Products API. Interested in SQL? Start with Drizzle directly. Task Desk combines both skill sets after their checkpoints. Integrations and MCP are optional.')),
    ...tracks.map(track => s('track-' + track.id, track.title,
      p(track.description) + p('<strong>Know first:</strong> ' + track.prerequisite) +
      p('<strong>Workspace and implementation status:</strong> ' + track.workspace) +
      table(['Lesson', 'Ready to continue when…'], track.lessons.map((slug, i) => [String(i + 1).padStart(2, '0') + ' · ' + link(find(slug).slug, find(slug).short), connections[slug].check])) +
      note('Track outcome', track.outcome))),
    s('workspaces', 'Keep the practice environments separate',
      table(['Track', 'Run commands from', 'Persistence', 'What is supplied'], [
        ['Fastify essentials', 'A small practice directory as described in the lesson', 'None for core exercises', 'Teaching examples; some fragments require the setup named beside them.'],
        ['Products API', 'Repository root', 'MongoDB / Mongoose', 'Implemented HTTP API and injected tests; real-database integration tests are separate.'],
        ['Drizzle classroom', 'examples/drizzle-blog/', 'Dedicated PostgreSQL database', 'Implemented command-line data layer, schema, seed and demo.'],
        ['Task Desk', 'A new project directory you create', 'Another PostgreSQL database', 'Requirements and first-slice examples; you implement and extend them.'],
        ['Integrations / MCP', 'The isolated workspace named in each lab', 'Depends on the exercise', 'Standalone parser labs and conceptual MCP study.'],
      ]) + p('Keep each project’s configuration and lockfile with that project. Follow its setup once and retain your local configuration on subsequent sessions. These HTML pages open offline; the exercises have their own runtime requirements.')),
    s('start', 'Study one concept at a time',
      ul(['Read the prerequisite and goal before the code. Identify the working directory and whether the snippet is complete or a fragment.', 'Predict a result, including its shape or status. Run the smallest relevant example and compare it with your prediction.', 'Change one input and explain the effect. Include a failure case rather than checking only successful output.', 'Close the answer and rebuild the example. Use the checkpoint to decide whether to continue or repeat a section.']) +
      note('A useful learning record', 'For each session write: concept, prediction, observed result, explanation and one unanswered question. A copied example is a starting point; a result you can explain is evidence of learning.')),
    s('finish', 'Check the skill you came to learn',
      p('Use your chosen track’s outcome and the final lesson checkpoint. There is no requirement to complete unrelated tracks first.') +
      table(['If you are stuck on…', 'Return to…'], [
        ['Request parts, status or validation', link('chapter-01', 'Fastify foundations')],
        ['Plugin scope, hook order or inferred types', link('chapter-02', 'Composition')],
        ['Which file should own a change', link('architecture', 'Architecture', 'change-recipe')],
        ['Tables, keys or migrations', link('drizzle-foundations', 'Drizzle foundations')],
        ['Atomic writes and concurrent updates', link('drizzle-advanced', 'Drizzle advanced work')],
      ])),
  ];
}

export const architecturePractice = [
  s('request-walkthrough', 'Follow one real request through src',
    p('A customer adds a book. Use this request to follow the existing implementation; the id and timestamps in the response are generated by the database.') +
    code(`POST /api/products
Content-Type: application/json

{"name":"  Field Guide  ","price":25,"category":"books","inStock":true}`, 'HTTP · existing Products API') +
    table(['Step', 'Open this file', 'What happens'], [
      ['1. Start and compose', source('src/server.ts') + ' → ' + source('src/app.ts'), 'Startup reads configuration and calls buildApp. The app registers infrastructure, creates a model and repository, and registers productRoutes with /api/products.'],
      ['2. Validate the HTTP contract', product('schemas') + ' + ' + product('routes'), 'Fastify checks the body against createProductSchema before the handler calls the service. Missing price, negative price or an unknown field returns 400.'],
      ['3. Apply a business rule', product('service'), 'create calls cleanName. The stored name becomes Field Guide. A blank name is not accepted; the service also guards callers outside HTTP.'],
      ['4. Store and map', product('repository') + ' + ' + product('model'), 'repository.create calls model.create. The model describes MongoDB fields and timestamps. toDto maps _id to id and dates to strings; it exposes only named fields.'],
      ['5. Send the response', product('routes'), 'The handler sends 201, a Location header and the product. productResponseSchema describes the public JSON.'],
      ['6. Handle a failure', source('src/lib/error-handler.ts'), 'Expected AppError failures get their status and message. Unexpected failures get a safe 500 response with a request id.'],
    ]) +
    exercise('Where does GET /api/products?minPrice=30&maxPrice=5 fail?', 'Each number is valid on its own, so the request schema accepts them. service.list rejects the inconsistent range before repository.list runs. The central error handler returns 400.') +
    p('Now follow GET with a well-formed but missing id: schema validation accepts the format, repository.find returns null, service.find raises 404. A malformed id fails earlier with 400. This is why each boundary has a separate job.')),
  s('change-recipe', 'Write a feature change one boundary at a time',
    p('Practice requirement: allow an optional product description of at most 500 characters. Create may omit it. PATCH omission keeps the current value; this exercise does not support null to clear it. This is a proposed extension, not behavior already present in src.') +
    table(['Order', 'File', 'Concrete change to make'], [
      ['1. Contract', product('schemas'), 'Add optional description to allowed fields and the response properties. Keep it out of required. Keep extra fields rejected. Derive input types from the schema.'],
      ['2. Storage', product('model'), 'Add an optional string with maxlength 500. Decide how existing documents without the field appear. Do not give every old product a made-up description.'],
      ['3. Mapping', product('repository'), 'Include description in toDto only when it exists. The current create and $set update can carry the newly allowed field; keep updates limited by the API contract.'],
      ['4. Decisions', product('service'), 'Change only if a new business rule needs it. The existing name normalization can remain as written. Do not add forwarding methods just because a field was added.'],
      ['5. HTTP', product('routes'), 'Existing routes infer the new input contract. Check response schemas and statuses; a field change alone does not need another controller.'],
      ['6. Evidence', source('tests/products.test.ts') + ' + ' + source('tests/integration/products.test.ts'), 'Check omission, 500 accepted, 501 rejected, response inclusion and PATCH keeping other fields. Use MongoDB tests to prove persistence and update behavior.'],
    ]) +
    code(`npm.cmd run typecheck
npm.cmd test
npm.cmd run build
# When your development MongoDB is available:
npm.cmd run test:integration
npm.cmd run docs:build
npm.cmd run docs:check`, 'After implementing the proposed extension') +
    p(`For a new feature, repeat the file jobs under <code>src/modules/&lt;feature&gt;</code>, then register its routes in app.ts. For SQL, ${link('postgres-build', 'Task Desk Build')} replaces the Mongoose model and queries with Drizzle tables and a pool; its id formats, error codes and repository methods are designed for tasks rather than copied blindly from products.`)),
];
