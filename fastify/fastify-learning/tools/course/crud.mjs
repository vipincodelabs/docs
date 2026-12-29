import { p, code, s, file, table, note, exercise, sources, F, ul } from './helpers.mjs';
export const crud = {
  slug: 'chapter-04', short: '04 · CRUD workshop', label: 'CHAPTER 04 / BUILD THE COMPLETE FEATURE',
  title: 'Build a product catalog API.',
  description: 'A runnable Fastify + TypeScript + Mongoose application with create, read, update, delete, filtering, literal search, sorting, and pagination.',
  sections: [
    s('run', 'Start the workshop',
      p('This chapter uses the real files in src/. You do not need to assemble disconnected snippets. Start MongoDB locally, or create an Atlas development database and configure its credentials and network access. Copy the environment example and use your development URI.') +
      code(`npm.cmd ci
Copy-Item .env.example .env
# Edit .env. Default URI: mongodb://127.0.0.1:27017/fastify_learning
npm.cmd run dev`, 'PowerShell') +
      p('Visit <code>http://127.0.0.1:3000/reference</code>. You should see the product operations. <code>/health/live</code> and <code>/health/ready</code> should both return 200 once MongoDB is connected. Stop the app with Ctrl+C.') +
      table(['Method and URL', 'Meaning', 'Success'], [['POST /api/products', 'Create a product', '201 + Location'], ['GET /api/products', 'List/search/filter products', '200 + data/meta'], ['GET /api/products/:id', 'Read one product', '200'], ['PATCH /api/products/:id', 'Update allowed fields', '200'], ['DELETE /api/products/:id', 'Delete one product', '204, empty body']]) +
      note('Learning API', 'All products are shared and unauthenticated. Use a development database. Before public deployment, add identities, ownership, appropriate indexes and the deployment controls from chapter 03.')),
    s('contracts', 'Step 1 · Define the HTTP contracts',
      p('A product has name, price, category and inStock. Create requires all four; PATCH allows a non-empty subset. Clients cannot set id, timestamps or MongoDB operators. Price is a simple numeric teaching field; a billing system should define currency and integer minor units or an appropriate decimal representation.') +
      file('src/modules/products/product.schemas.ts') +
      p('The list schema caps limit at 100 and page at 1000. It allows three sort fields and two sort directions. Defaults are applied during validation. The response contract exposes id and timestamps but not _id or __v. <code>additionalProperties: false</code> plus the app’s Ajv setting rejects unexpected fields.') +
      exercise('Add a description with maximum length 500. Which files change?', 'Add the API input/output field and persistence field, map it in the DTO, then update contract/integration checks. Routes continue to infer input types. If the field is optional, define what omission means on create and PATCH.')),
    s('persistence', 'Step 2 · Model storage and build the repository',
      p('Read the model in chapter 02, then follow the repository below. It translates validated selection into MongoDB predicates. Notice that a false boolean and a zero minimum price must not be accidentally ignored: checking for undefined handles both correctly.') +
      file('src/modules/products/product.repository.ts') +
      p('Creation returns a DTO rather than a raw document. Read/update return null when no record matches; the service turns that into 404. PATCH uses $set and runValidators. It does not replace the whole document. DELETE checks deletedCount so repeated deletion becomes a clear 404 in this API.') +
      p('The count and page queries share the same filter. They run concurrently outside a transaction. Concurrent writes may change the count between reads, so meta is a practical live listing, not a consistent snapshot. An empty result has total=0 and pages=0; requesting a page beyond the available data returns an empty array.') + sources([['Mongoose queries', 'https://mongoosejs.com/docs/queries.html'], ['Update validation', 'https://mongoosejs.com/docs/validation.html']])),
    s('service', 'Step 3 · Put decisions in the service',
      file('src/modules/products/product.service.ts') +
      p('JSON Schema checks individual fields; the service checks relationships and decisions, such as minPrice not exceeding maxPrice. Trimming and rejecting blank names belongs here as a domain rule. The repository does not need to know what an HTTP 404 response looks like.') +
      p('When you later add users, change the service/repository contracts to require a verified actor or owner scope. Avoid making owner filtering optional. An optional security predicate is easy to forget on a new route.')),
    s('routes', 'Step 4 · Connect the routes',
      file('src/modules/products/product.routes.ts') +
      p('Registration in app.ts gives these relative paths the /api/products prefix. Fastify’s default prefix handling makes the root route accessible at /api/products; use the documented URL consistently. Route handlers only take validated input, call a service, and set HTTP response details.') +
      p('You can inspect the app composition in the architecture guide. Security and OpenAPI plugins register before feature routes; the database plugin registers before the product model/repository are constructed.') + sources([['Route schemas and prefixes', F('Routes')]])),
    s('requests', 'Step 5 · Exercise every operation',
      p('Run the following in a second PowerShell terminal while the API is running. These commands reuse the id returned by the actual database, so there are no hardcoded ids to replace.') +
      code(`$base = 'http://127.0.0.1:3000/api/products'
$payload = @{
  name = 'TypeScript Handbook'
  price = 29.99
  category = 'books'
  inStock = $true
} | ConvertTo-Json
$product = Invoke-RestMethod -Method Post -Uri $base -ContentType 'application/json' -Body $payload
$product

Invoke-RestMethod -Uri "$base/$($product.id)"
Invoke-RestMethod -Method Patch -Uri "$base/$($product.id)" -ContentType 'application/json' -Body '{"price":24.99}'
Invoke-RestMethod -Uri "$base/?category=books&minPrice=10&maxPrice=40&inStock=true&sortBy=price&order=asc&page=1&limit=10&q=TypeScript"
Invoke-RestMethod -Method Delete -Uri "$base/$($product.id)"`, 'PowerShell · CRUD walkthrough') +
      code(`{
  "data": [{
    "id": "507f1f77bcf86cd799439011",
    "name": "TypeScript Handbook",
    "price": 24.99,
    "category": "books",
    "inStock": true,
    "createdAt": "2026-10-25T08:00:00.000Z",
    "updatedAt": "2026-10-25T08:05:00.000Z"
  }],
  "meta": { "page": 1, "limit": 10, "total": 1, "pages": 1 }
}`, 'Example list response · ids/timestamps will differ') +
      p('After deletion, GET with that id returns 404. If PowerShell raises an HTTP exception for an intentional error case, inspect its response/status; that is expected. You can also use the OpenAPI UI to submit each request.')),
    s('list-query', 'Understand filtering, searching, sorting, and pagination',
      table(['Parameter', 'Example', 'Interpretation'], [['category', 'books', 'Exact category equality'], ['inStock', 'false', 'Exact boolean equality; false is meaningful'], ['minPrice / maxPrice', '0 / 50', 'Inclusive $gte and $lte range'], ['q', 'book', 'Case-insensitive literal substring on name'], ['sortBy', 'price', 'Only createdAt, price, name are accepted'], ['order', 'asc', 'Ascending or descending; default desc'], ['page / limit', '2 / 10', 'Skip 10 matching records and return at most 10']]) +
      p('All selection conditions combine with AND. Escape user search text before turning it into a regex, so <code>[book]</code> searches for those literal characters. The starter does not support arbitrary field operators, relevance-ranked search or a client-selected projection. The _id tie-breaker makes equal sort values deterministic. Name sorting follows the collection’s default collation, not a locale-aware natural-language order.') +
      p('Offset formula: <code>skip = (page - 1) × limit</code>. Page size and page count are bounded, but a high offset still costs work. See chapter 03 for cursor pagination and search/index alternatives. Do not add indexes for every possible filter combination without measuring representative queries.') +
      exercise('What should /api/products?inStock=false&minPrice=0 return?', 'Only out-of-stock products with a price of at least zero. The code must keep false and zero, rather than discarding them with truthiness checks.')),
    s('errors', 'Step 6 · Handle invalid input and failures',
      file('src/lib/error-handler.ts') +
      table(['Try this', 'Expected result'], [['POST missing price', '400 validation error'], ['PATCH with {}', '400; at least one property is required'], ['PATCH with { "$set": ... }', '400; field is not allowed'], ['GET ?sortBy=password', '400; sort field is not allowed'], ['GET ?minPrice=30&maxPrice=5', '400; range is inconsistent'], ['GET /not-an-object-id', '400; id format is wrong'], ['GET a valid-looking missing id', '404; resource does not exist'], ['Database operation throws unexpectedly', '500 with safe message and request id; internal error logged']]) +
      p('The common handler also maps duplicate-key errors to 409. This product model currently has no unique business field, so that branch becomes useful when you add a unique sku or another feature with a unique index. Do not manufacture a duplicate-key example for a field with no such constraint.')),
    s('verify', 'Step 7 · Verify and extend',
      code(`npm.cmd run typecheck
npm.cmd test
npm.cmd run build
# With a development MongoDB reachable through .env:
npm.cmd run test:integration`, 'PowerShell · verification') +
      p('The HTTP test injects a repository and checks contracts without MongoDB. The integration test creates a uniquely named test database, verifies real filtering, sorting, escaped search and persistence, then drops only that database. The test account needs permission to create and drop that isolated database; do not point this exercise at a production account.') +
      ul(['Add a unique sku, create its index, and map a duplicate write to 409.', 'Add a category summary endpoint with aggregation and a response schema.', 'Add actor ownership and tests for unauthorized object access.', 'Add cursor pagination as a separate exercise.', 'Use test data with equal prices and false stock values to catch edge cases.']) +
      exercise('You add ?q=book to find() but forget it in countDocuments(). What breaks?', 'The returned data and total describe different selections. Pagination reports extra pages and wrong totals. Construct the filter once and reuse it for both operations.')),
  ],
};
