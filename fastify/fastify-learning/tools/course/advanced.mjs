import { p, code, s, table, note, exercise, sources, F, ul, file } from './helpers.mjs';
export const advanced = {
  slug: 'chapter-03', short: '03 · Advanced', label: 'CHAPTER 03 / OPERATE WITH CONFIDENCE',
  title: 'Design for load and failure.',
  description: 'Go beyond working endpoints: query plans, cursor pagination, concurrency, transactions, production security, observability, and graceful shutdown.',
  sections: [
    s('boundaries', 'Design dependencies and plugin contracts',
      p('A growing application needs clear ownership. The app composes plugins and features; routes speak HTTP; services make decisions; repositories speak MongoDB. A service should not need FastifyReply to decide whether a product exists. This allows the same service to support HTTP, a worker, or an MCP tool.') +
      p('Fastify decorators add infrastructure to an instance or request. Declare TypeScript module augmentation alongside the plugin that creates the runtime decoration. The type declaration does not create the value: a missing registration is still a runtime bug. Plugin metadata can declare names and dependencies so boot fails early when required infrastructure is absent.') +
      code(`// Sketch: an infrastructure plugin can declare a database dependency.
export default fp(async app => {
  // app.db must have been registered first.
  app.decorate('catalogStore', createStore(app.db));
}, { name: 'catalog-store', dependencies: ['database'] });`, 'Architecture sketch · createStore and its types are application-specific') +
      p('Initialize request-specific values per request. Do not attach a mutable array or object shared by every request. For a user context, declare a nullable decoration and assign a fresh verified identity in a hook. Avoid treating module globals as request storage.') + sources([['Decorators', F('Decorators')], ['How to write a plugin', F('Write-Plugin', 'Guides')]])),
    s('query-plans', 'Indexes and query budgets',
      p('A fast web framework cannot repair an expensive database query. First identify real query shapes: equality predicates, sort order, ranges, and returned fields. The starter defines an index for newest-first ordering and one for category plus ascending price. These do not cover every allowed combination, such as arbitrary case-insensitive name search.') +
      code(`// In a development diagnostic script with the Product model:
const plan = await Product.find({ category: 'books' })
  .sort({ price: 1, _id: 1 })
  .limit(20)
  .explain('executionStats');
console.dir(plan, { depth: null });`, 'Diagnostic pattern') +
      p('Inspect scanned documents/keys, returned documents and blocking sorts using representative data. An index consumes storage and slows writes. Apply production index changes through a reviewed operational step; the starter turns off automatic index creation in production. <code>maxTimeMS()</code> helps bound query execution but does not replace application deadlines or connection timeouts.') +
      note('Search has a different workload', 'The starter’s escaped, case-insensitive substring regex is understandable for a small learning dataset. It can scan many records. For substantial search, design a text index, normalized prefix strategy, or MongoDB Search index and verify the corresponding query plan.') + sources([['MongoDB indexes', 'https://www.mongodb.com/docs/manual/indexes/'], ['Query explain', 'https://www.mongodb.com/docs/manual/reference/explain-results/']])),
    s('cursor-pagination', 'Move from offsets to cursors',
      p('Offset pagination supports page numbers but large skips become expensive. A stable sort must include a unique tie-breaker. Sorting only by createdAt can shuffle products sharing the same timestamp. Cursor pagination asks for rows after the last seen sort tuple rather than skipping all earlier rows.') +
      code(`// Newest first. Validate the decoded timestamp and ObjectId first.
const after = {
  $or: [
    { createdAt: { $lt: lastCreatedAt } },
    { createdAt: lastCreatedAt, _id: { $lt: lastId } }
  ]
};
const rows = await Product.find({ $and: [baseFilter, after] })
  .sort({ createdAt: -1, _id: -1 })
  .limit(limit + 1)
  .lean().exec();
const hasNext = rows.length > limit;
const data = rows.slice(0, limit);`, 'Extension sketch · not part of the starter endpoints') +
      p('Encode the last returned tuple into an opaque cursor; base64 is only an encoding, not validation or signing. Bind the cursor to the filter/sort definition if clients may change selection between pages. Cap decoded size and validate every field. Cursor feeds usually return hasNext instead of an exact page count. Concurrent inserts/deletes can still change a live feed; a consistent snapshot is a separate requirement.') +
      exercise('Why is an _id tie-breaker necessary when several products share createdAt?', 'The cursor must represent a total order. With only a timestamp, advancing past one row can skip or duplicate other rows with the same timestamp. Compare both timestamp and id.') + sources([['MongoDB skip and range pagination', 'https://www.mongodb.com/docs/manual/reference/method/cursor.skip/']])),
    s('concurrency', 'Protect writes from concurrent requests',
      p('A read followed by a write can race. Two requests might read stock=1 and both approve a purchase. Put the condition and update into one atomic database operation. MongoDB single-document writes are atomic; a transaction is not required for this particular invariant.') +
      code(`const updated = await Product.findOneAndUpdate(
  { _id: productId, stock: { $gte: quantity } },
  { $inc: { stock: -quantity } },
  { returnDocument: 'after', runValidators: true }
).lean().exec();
if (!updated) throw new AppError(409, 'Insufficient stock');`, 'Extension sketch · stock and quantity are new validated fields') +
      p('For editing workflows, use a version predicate and increment to reject stale writes. Mongoose optimisticConcurrency is useful with document save(); do not assume it automatically protects every findOneAndUpdate call. Also verify the behavior of update validators for the update operators you use: an atomic predicate, not a validator alone, enforces the stock precondition.') +
      p('An idempotency key addresses retries of an operation such as payment creation. Store a unique key scoped to the caller, a request fingerprint and the result atomically with the relevant operation where possible. A reused key with a different body should fail. A simple in-memory map will not survive replicas or restarts.') + sources([['MongoDB atomicity', 'https://www.mongodb.com/docs/manual/core/write-operations-atomicity/'], ['Mongoose concurrency', 'https://mongoosejs.com/docs/guide.html#optimisticConcurrency']])),
    s('transactions', 'Use transactions for multi-document invariants',
      p('An order and its stock reservation may span several documents. If all changes must commit together, use a transaction on a replica set or supported sharded deployment. A standalone local mongod does not support these multi-document transactions. Ensure every operation participates in the session.') +
      code(`// Pattern: models must belong to the connection used here.
await connection.transaction(async session => {
  const reservation = await Inventory.findOneAndUpdate(
    { sku, available: { $gte: quantity } },
    { $inc: { available: -quantity } },
    { session, returnDocument: 'after' }
  );
  if (!reservation) throw new AppError(409, 'Insufficient stock');
  await Order.create([{ sku, quantity, userId }], { session });
});`, 'Transaction sketch · requires Inventory/Order models and replica set') +
      p('Do not run Promise.all inside a transaction; parallel operations are unsupported. A transaction callback may be retried, so do not send an email or charge a card inside it. Write an outbox event in the transaction, then let a worker process it with retry and deduplication. Keep transactions short and avoid holding them open during external network calls.') + sources([['Mongoose transactions', 'https://mongoosejs.com/docs/transactions.html']])),
    s('security', 'Harden the application boundary',
      ul(['Validate every HTTP input. Never accept arbitrary MongoDB operators, sort fields, projections or update objects.', 'Enforce authentication and object ownership on every protected operation, including list and search.', 'Apply body/upload limits, rate limits, operation deadlines and bounded page sizes.', 'Configure CORS for actual browser origins. Add CSRF protection where cookie-based authentication requires it.', 'Keep secrets in runtime configuration, redact logs, use HTTPS and least-privilege database credentials.', 'Use trusted application schemas only. Fastify’s schema compilation is not a safe sandbox for client-supplied schema code.']) +
      p('Behind a proxy, only trust forwarded headers from your actual proxy network. Blindly trusting all proxies can let callers spoof IPs used by rate limits and audit logs. The starter leaves trustProxy disabled because its local configuration has no proxy. Configure exact trusted hops or addresses for your deployment.') +
      p('The included rate limiter stores state in process memory. Multiple replicas need a shared supported store or edge policy for a global limit. Large CPU-heavy work belongs in workers or a queue. Timeouts should exist at the proxy, server and downstream client boundaries, with cancellation where supported.') + sources([['Fastify factory and proxy options', F('Server')], ['Security recommendations', F('Recommendations', 'Guides')]])),
    s('observability', 'Observe behavior and failure',
      p('Record structured logs with request id, route, duration and outcome. Log internal error objects server-side while returning a safe public message. Avoid high-cardinality metric labels such as user id, product id or the full URL. Use the route template as a metric dimension.') +
      table(['Signal', 'What it answers'], [['Logs', 'What happened for this specific request?'], ['Metrics', 'How many requests fail, and what are latency percentiles?'], ['Traces', 'Which service/database span used the time?'], ['Event-loop lag and memory', 'Is the Node process saturated or leaking?'], ['Pool and query statistics', 'Is the database or connection pool the bottleneck?']]) +
      p('Start with request/error counts, p50/p95/p99 latency and database duration. Set actionable alerts around user-visible failures. Use @fastify/otel or a reviewed instrumentation setup when distributed tracing is needed. If you enable an endpoint exposing metrics, keep it in the operational access boundary.') + sources([['Logging', F('Logging')], ['OpenTelemetry plugin', 'https://github.com/fastify/otel']])),
    s('lifecycle', 'Readiness, shutdown, and deployment',
      p('Liveness asks whether the process is alive. Readiness asks whether it can serve useful traffic. A database outage should normally fail readiness without necessarily forcing a liveness restart loop. The starter has separate /health/live and /health/ready routes; readiness pings MongoDB with a bounded timeout.') +
      file('src/server.ts') +
      p('On termination, stop accepting new work, drain requests, close clients, then exit. The application’s termination deadline must fit within the platform grace period. Let the orchestrator remove a replica from service and allow for load-balancer propagation. MongoDB cleanup is registered with onClose. Background consumers need their own drain/close logic.') +
      p('Deploy compiled output using a locked dependency install, inject production secrets, bind to the configured interface, and protect operational endpoints. In production, use your platform’s environment injection; the provided start command loads a local .env for this learning workspace. Avoid baking a .env file into a container image.') + sources([['Server lifecycle and close', F('Server')]])),
    s('advanced-checkpoint', 'Advanced exercises',
      ul(['Add cursor pagination under a new endpoint so the original page-number API remains understandable.', 'Add an ownerId and prove that one user cannot read, update or delete another user’s product.', 'Add a version precondition and write a test where the second stale edit receives 409.', 'Profile queries with ten thousand sample products; choose an index from observed query plans.', 'Add a transaction exercise using a disposable replica set, then move its email side effect to an outbox worker.']) +
      exercise('A route returns 200 quickly on your laptop. What evidence is still missing before you call it production ready?', 'Representative data and concurrent load, query plans, auth/ownership tests, dependency failure behavior, operational limits, observability, backup/restore and deployment/shutdown verification. A successful happy-path request proves only one part of the system.')),
  ],
};
