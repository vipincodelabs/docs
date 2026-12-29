// Track membership drives both navigation and lesson pagination.
export const tracks = [
  {
    id: 'fastify', title: 'Fastify essentials',
    description: 'Learn requests, validation, replies, plugins, hooks and testing before choosing persistence.',
    prerequisite: 'Basic TypeScript, imports and async/await.',
    workspace: 'Small standalone examples; no database required for the core exercises.',
    outcome: 'Write and test a validated route, then explain its plugin scope and lifecycle.',
    lessons: ['chapter-01', 'chapter-02'],
  },
  {
    id: 'products', title: 'Products API · MongoDB',
    description: 'Read the existing application, understand its Mongoose persistence, run CRUD and study operational concerns.',
    prerequisite: 'Fastify essentials or equivalent knowledge.',
    workspace: 'Repository root: src/ and tests/. MongoDB is needed for persistence and integration checks.',
    outcome: 'Trace a request through every layer and demonstrate create, filter, update, delete and failure behavior.',
    lessons: ['architecture', 'products-persistence', 'chapter-04', 'chapter-03'],
  },
  {
    id: 'drizzle', title: 'Drizzle classroom · PostgreSQL',
    description: 'Learn tables, migrations, queries, joins and transactions through the Paper Trail blog.',
    prerequisite: 'Basic TypeScript and async/await. Fastify and MongoDB are not prerequisites.',
    workspace: 'examples/drizzle-blog/; its own package and PostgreSQL database. Runnable command-line data layer.',
    outcome: 'Build related tables, query them and verify an atomic publication operation.',
    lessons: ['drizzle', 'drizzle-foundations', 'drizzle-queries', 'drizzle-relations', 'drizzle-advanced', 'drizzle-project'],
  },
  {
    id: 'project', title: 'Task Desk · Capstone',
    description: 'Combine Fastify and SQL in a project you implement: plan, database, first slice and independent practice.',
    prerequisite: 'Fastify routes and schemas, service/repository boundaries, Drizzle queries and transactions.',
    workspace: 'A new directory and a separate PostgreSQL database. Guide and example snippets; you build the application.',
    outcome: 'Create tasks, change status with history, reject stale writes and prove database guarantees.',
    lessons: ['postgres-project', 'postgres-database', 'postgres-build', 'postgres-practice'],
  },
  {
    id: 'ecosystem', title: 'Fastify integrations · Optional',
    description: 'Choose plugins for a concrete requirement, then practice forms, uploads and static files in isolation.',
    prerequisite: 'Fastify essentials. Study only the integration your feature needs.',
    workspace: 'Reading map plus standalone lab servers in a new practice directory.',
    outcome: 'Explain the parser, validation, limits and storage responsibilities of a chosen integration.',
    lessons: ['ecosystem', 'ecosystem-concepts', 'ecosystem-practice'],
  },
  {
    id: 'mcp', title: 'MCP · Optional study',
    description: 'Study another transport for an existing capability and design a read-only tool contract.',
    prerequisite: 'Service boundaries, input validation and identity/permission concepts.',
    workspace: 'Conceptual study. There is no implemented MCP server in src/.',
    outcome: 'Describe validated tool input, permissions, output and errors before implementing an adapter.',
    lessons: ['mcp'],
  },
];

export const lessonKey = page => page.slug.split('/').at(-1);
export const trackFor = page => tracks.find(track => track.lessons.includes(lessonKey(page)));
export const learningOrder = ['index', ...tracks.flatMap(track => track.lessons)];

export function neighbors(page, pages) {
  const track = trackFor(page);
  if (!track) return {};
  const index = track.lessons.indexOf(lessonKey(page));
  const find = slug => pages.find(item => lessonKey(item) === slug);
  return { prev: find(track.lessons[index - 1]), next: find(track.lessons[index + 1]) };
}
