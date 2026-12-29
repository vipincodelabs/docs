import { readFileSync } from 'node:fs';

export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const c = (strings, ...values) => '<div class="code-block"><div class="code-bar"><span>Code example</span><button class="copy-code" type="button" aria-label="Copy code">Copy</button></div><pre><code>' + escapeHtml(String.raw(strings, ...values).trim()) + '</code></pre></div>';
const p = (text) => '<p>' + text + '</p>';
const note = (title, text) => '<aside class="callout"><strong>' + title + '</strong><p>' + text + '</p></aside>';
const list = (...items) => '<ul>' + items.map((item) => '<li>' + item + '</li>').join('') + '</ul>';
const table = (headers, rows) => '<div class="table-wrap"><table><thead><tr>' + headers.map((x) => '<th scope="col">' + x + '</th>').join('') + '</tr></thead><tbody>' + rows.map((row) => '<tr>' + row.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
const flow = (...steps) => '<div class="flow" aria-label="Request flow">' + steps.map((s) => '<span>' + s + '</span>').join('<b aria-hidden="true">→</b>') + '</div>';
const section = (title, body) => ({ title, body });
const source = (title, url) => ({ title, url });
const axiosSource = source('Axios: current v1.x reference', 'https://github.com/axios/axios/blob/v1.x/README.md');
const nextCookies = source('Next.js: cookies', 'https://nextjs.org/docs/app/api-reference/functions/cookies');
const startFns = source('TanStack Start: server functions', 'https://tanstack.com/start/latest/docs/framework/react/guide/server-functions');
export const chapters = [];
const add = (chapter) => chapters.push(chapter);

add({ slug: '01-mental-model', title: 'Axios basics and fundamentals', group: 'Foundations', minutes: 20,
  description: 'What Axios is, why we use it, and how a request works—with simple examples explained line by line.',
  sections: [
    section('What Axios does', p('<strong>Axios is a JavaScript library for sending HTTP requests.</strong> In simple words, it helps your code talk to a backend API. For example, your shopping page can ask Express for a list of products. Axios sends the request and gives your code access to the response.') + flow('Your code', 'Axios', 'Express API', 'JSON response') + p('Axios can run in a browser or on a Node.js server. It gives you a Promise, which represents a result that will be ready later. We will use <code>async</code> and <code>await</code> to work with that result.')),
    section('The problem Axios helps you solve', p('Imagine you open a product page. The names and prices live in the backend, so the frontend needs to ask for them. Later, clicking Save may need to send a new price back. Axios provides JavaScript methods for those HTTP operations.') + table(['User action', 'Request your app may send', 'What comes back'], [
      ['Open the product list', '<code>GET /products</code>', 'An array of products.'],
      ['Search for a notebook', '<code>GET /products?q=note</code>', 'Matching products.'],
      ['Submit the login form', '<code>POST /auth/token/login</code>', 'User details and an access token for this API.'],
      ['Save a new price', '<code>PATCH /products/1</code>', 'The updated product, if the user has permission.'],
    ]) + p('Express receives these requests, applies the backend rules, and sends responses. Your UI uses the returned data to show the result. Axios handles the HTTP call; your application decides what to display.')),
    section('Why we use Axios', list(
      '<strong>Readable request methods:</strong> <code>axios.get()</code> asks for data; <code>axios.post()</code> sends a body.',
      '<strong>Convenient JSON handling:</strong> normal JSON responses are available as JavaScript values in <code>response.data</code>.',
      '<strong>Reusable settings:</strong> an instance can share the API address, timeout, and other request settings.',
      '<strong>A clear error path:</strong> by default, non-2xx HTTP responses reject, so they can be handled in <code>catch</code>.',
      '<strong>Shared behavior:</strong> interceptors can attach a current token or inspect responses in one place.',
      '<strong>Control over work:</strong> timeouts and cancellation help your application stop waiting or stop unwanted requests.'
    ) + p('You might start with a single request and later reuse the same client in many endpoint functions. Each benefit has its own chapter, so you can learn them gradually.')),
    section('Small words you will see everywhere', table(['Word', 'Simple meaning', 'Example'], [
      ['Client', 'The code that starts a request.', 'Your browser app, or your Next.js server calling Express.'],
      ['Server / backend', 'The application that receives and answers the request.', 'Your Express API.'],
      ['API', 'An agreed way for applications to exchange data.', 'Your backend’s product and login routes.'],
      ['Endpoint', 'An API operation identified by a method and address.', '<code>GET http://localhost:4000/products</code>.'],
      ['HTTP method', 'The kind of operation being requested.', 'GET, POST, PUT, PATCH, or DELETE.'],
      ['Request', 'The message sent to the API.', 'URL, method, headers, and sometimes a body.'],
      ['Response', 'The message returned by the API.', 'Status, headers, and often a JSON body.'],
      ['JSON', 'A text format commonly used to exchange structured data.', '<code>{ "name": "Notebook", "price": 120 }</code>.'],
      ['Header', 'A named piece of request or response information.', '<code>Authorization: Bearer ...</code>.'],
      ['Status code', 'A number describing the HTTP result.', '200 success, 201 created, 401 unauthorized, 404 not found.'],
    ])),
    section('Example 1: ask for products', p('Start the <a href="07-express-backend.html">Express practice API</a> first. Then, in the <code>_docs/examples</code> folder, run <code>npm.cmd install</code> on Windows, or <code>npm install</code> on other systems. Save the following as <code>basics.mjs</code> in that folder and run <code>node basics.mjs</code>. The file extension lets Node use the import syntax.') + c`import axios from 'axios';

async function showProducts() {
  try {
    const response = await axios.get('http://localhost:4000/products', {
      timeout: 8000,
    });

    console.log(response.status);
    console.log(response.data);
    console.log(response.data[0].name);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(error.response?.data?.message || error.message);
    } else {
      throw error;
    }
  }
}

showProducts();` + p('On a freshly started practice API, the output contains status 200, the following product data, and the name <code>Notebook</code>. Console formatting can vary.') + c`200
[
  { id: 1, name: 'Notebook', price: 120 },
  { id: 2, name: 'Pen', price: 20 }
]
Notebook`),
    section('Understand the example line by line', table(['Code', 'What it means'], [
      ['<code>import axios from "axios"</code>', 'Load the installed Axios library into this file.'],
      ['<code>async function showProducts()</code>', 'Create a function that can use await. Declaring it does not run it yet.'],
      ['<code>try</code>', 'Start the block whose failures we want to handle.'],
      ['<code>axios.get(url, config)</code>', 'Start a GET request to the product endpoint.'],
      ['<code>await</code>', 'Wait for this result before continuing inside this function. Other work can still run while it waits.'],
      ['<code>timeout: 8000</code>', 'Set an eight-second request timeout.'],
      ['<code>response</code>', 'The Axios response object containing the body, status, and other information.'],
      ['<code>response.data</code>', 'The body from this API: a product array.'],
      ['<code>response.data[0].name</code>', 'Read the name of the first product in that array.'],
      ['<code>catch (error)</code>', 'Handle a rejected request, such as a 404 or a connection failure.'],
      ['<code>axios.isAxiosError(error)</code>', 'Check whether the caught error has the Axios error shape before using its fields.'],
      ['<code>showProducts()</code>', 'Actually call the function and start the work.'],
    ]) + p('In the error expression, <code>?.</code> reads a nested property only when its parent exists. <code>||</code> chooses the fallback message when the backend message is missing. Chapter 05 explains errors in more detail.')),
    section('Example 2: send a login body', p('GET usually reads data. POST commonly sends data for the server to process. Here we send the practice user’s email and password to the JSON-token login endpoint. This example runs from a browser event handler on an allowed frontend origin, such as <code>http://localhost:3000</code>. It is not a standalone Node script, because the lab also requires an Origin header on writes.') + c`// Inside a browser login form's submit handler:
try {
  const response = await axios.post('http://localhost:4000/auth/token/login', {
    email: 'learner@example.com',
    password: 'learn-axios-only',
  }, { timeout: 8000 });

  console.log(response.data.user.name); // Alex
} catch (error) {
  if (axios.isAxiosError(error)) {
    console.error(error.response?.data?.message || error.message);
  } else {
    throw error;
  }
}` + p('The first argument is the URL. The second is the body: the information we send. The third is configuration. Axios sends this plain object as JSON. The backend checks the password and responds. The demo password assumes you followed chapter 07 unchanged.') + p('This only performs login; later chapters explain how to use the returned token. A JSON token and a browser cookie require different handling. Start with <a href="08-cookie-auth.html">cookie auth</a> or <a href="09-response-token.html">JSON-token auth</a> when you reach that stage.')),
    section('Understand async, await, and errors', p('A network request takes time. The API may need to read a database or verify a password before responding. A Promise represents that future outcome. <code>await</code> lets us write the next step after the result is ready, without blocking the whole JavaScript application.') + list('Success: the Promise resolves, and <code>response</code> becomes available.', 'Failure: the Promise rejects, and execution moves to the catch block.', 'An HTTP response can still be an error: by default, a 401 or 500 is rejected by Axios.', 'A failed connection may have no response at all, so always check before reading <code>error.response</code>.') + note('await needs the right place', 'In normal application code, use await inside an async function, such as an async submit handler. The .mjs scripts in this guide can also use top-level await.')),
    section('Choose the right HTTP method', table(['Method', 'Common intent', 'Practice API example'], [
      ['GET', 'Read data.', '<code>GET /products</code>'],
      ['POST', 'Submit data or create something.', '<code>POST /products</code>'],
      ['PUT', 'Replace all editable fields for this resource.', '<code>PUT /products/1</code> with name and price.'],
      ['PATCH', 'Change selected fields.', '<code>PATCH /products/1</code> with a new price.'],
      ['DELETE', 'Remove a resource.', '<code>DELETE /products/1</code>'],
    ]) + p('These are common conventions; the API contract defines the exact behavior. Product writes in our lab need authentication. In chapter 03, you will use each method after setting up the authenticated client.')),
    section('Our example system', table(['Part', 'Local address', 'Job'], [
      ['Express API', '<code>http://localhost:4000</code>', 'Own users, products, JWT verification, and permissions.'],
      ['Next.js frontend', '<code>http://localhost:3000</code>', 'Render pages and optionally provide a server layer.'],
      ['TanStack Start frontend', '<code>http://localhost:3001</code>', 'An alternative frontend; use it separately from Next.js.'],
    ]) + p('Next.js and TanStack Start are two separate learning paths. Both use the same backend contract. You do not need to run both frontends together.')),
    section('Two places a request can run', table(['Browser request', 'Server request'], [
      ['Runs on the user’s device.', 'Runs inside Next.js, Start, or Node.js.'],
      ['The browser manages its cookie store.', 'Axios has no automatic access to the browser’s cookies.'],
      ['Browser cross-origin rules apply.', 'Browser CORS checks do not apply to this hop.'],
      ['Public code and configuration are visible to the user.', 'Secrets can stay on the server.'],
    ]) + note('The most useful question', 'Before adding an auth header or changing a cookie setting, ask: “Is this Axios call running in the browser or on the server?”')),
    section('Choose a request path', p('Direct calls are easy to start with. A backend for frontend (BFF) is a small server layer inside your frontend framework. It calls Express on the user’s behalf. This is useful when the API returns tokens in JSON and you want the browser to receive an HttpOnly cookie instead.') + flow('Browser', 'Next.js / Start server', 'Express API') + p('A BFF adds an HTTP hop and more code. In return, it can keep tokens out of browser JavaScript and simplify cross-site cookie problems. Express still checks every token and every permission.')),
    section('Axios and fetch', p('Both can call an HTTP API. fetch is built into modern browsers and Node.js runtimes. Axios is an extra dependency you install. Choose based on the features and conventions your application needs.') + table(['Question', 'Axios', 'fetch'], [
      ['Where is a normal JSON response?', '<code>response.data</code>', 'Usually read it with <code>await response.json()</code>.'],
      ['Does a 404 normally reject?', 'Yes, with default validateStatus.', 'No; check the response status or response.ok yourself.'],
      ['How do I share request settings?', 'An Axios instance.', 'Your own helper or framework conventions.'],
      ['What about shared interception?', 'Request and response interceptors.', 'Use your own wrapper or another layer.'],
    ]) + p('Axios can be useful when many endpoints need the same configuration and authentication behavior. fetch can be a good fit for a small number of calls or a framework’s fetch-specific features. Axios does not automatically provide a login system, a data cache, or token renewal; later chapters show how those pieces fit.')),
    section('Where advanced topics fit', table(['Topic', 'The question it answers', 'Read next'], [
      ['Instances', 'How can many requests share a base URL and timeout?', '<a href="04-api-client.html">Chapter 04</a>'],
      ['Error handling', 'What should the user see when a request fails?', '<a href="05-errors.html">Chapter 05</a>'],
      ['Cancellation', 'How do I stop an old request when a new search starts?', '<a href="06-cancellation.html">Chapter 06</a>'],
      ['Authentication', 'How does the API know which user is calling?', '<a href="08-cookie-auth.html">Chapters 08–10</a>'],
      ['Interceptors', 'How can shared code run before requests and after responses?', '<a href="14-interceptors.html">Chapter 14</a>'],
      ['Refresh and retries', 'What happens when a token expires or a read fails temporarily?', '<a href="15-refresh-retry.html">Chapter 15</a>'],
      ['Files and concurrency', 'How do I upload a file or run independent reads together?', '<a href="16-files-concurrency.html">Chapter 16</a>'],
      ['Caching', 'How can the UI reuse data and update it after changes?', '<a href="17-query-cache.html">Chapter 17</a>'],
    ])),
    section('Try it yourself', list('Run the GET example and explain what response.data contains.', 'Change the URL to <code>/products/999</code> and observe the catch path.', 'Describe the difference between a query parameter, a header, and a body.', 'Draw browser → Express and browser → frontend server → Express, and identify where each Axios call runs.', 'In your own words, explain when a shared interceptor would be helpful.')),
  ], sources: [axiosSource, source('Next.js: backend for frontend', 'https://nextjs.org/docs/app/guides/backend-for-frontend')]
});

add({ slug: '02-first-request', title: 'Your first request', group: 'Foundations', minutes: 10,
  description: 'Install Axios, make a GET request, and read the response.',
  sections: [
    section('Start with a working API', p('Start the included Express practice API using chapter 07. For the first six chapters, you can read the examples first and run them after the backend is ready. In a real project, install Axios in the project that makes requests.') + c`npm install axios` + p('For a small Node.js experiment, save a file with the <code>.mjs</code> extension. That lets the file use ES module imports and top-level await. The examples folder includes <a href="examples/first-request.mjs">first-request.mjs</a>.')),
    section('Send a GET request', c`import axios from 'axios';

async function loadProducts() {
  try {
    const response = await axios.get('http://localhost:4000/products', {
      timeout: 8000,
    });
    console.log(response.status); // 200
    console.log(response.data);   // An array of products
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(error.response?.data?.message || error.message);
    } else {
      throw error;
    }
  }
}

await loadProducts();` + p('The URL is the API address. GET asks for data. The configuration object sets a timeout in milliseconds. The function resolves to an Axios response; it does not resolve directly to the product array.')),
    section('Read the response', table(['Property', 'Meaning'], [
      ['<code>response.data</code>', 'The response body. JSON responses are normally parsed for you.'],
      ['<code>response.status</code>', 'The HTTP status, such as 200 or 201.'],
      ['<code>response.headers</code>', 'The response headers available in this environment.'],
      ['<code>response.config</code>', 'The request configuration used by Axios.'],
    ]) + c`const { data: products } = await axios.get('http://localhost:4000/products');
console.log(products[0].name);` + note('A common mistake', 'Use <code>response.data</code>. Axios responses do not have the fetch-style <code>response.json()</code> method. Also check your API shape: <code>{ user: ... }</code> needs <code>response.data.user</code>.')),
    section('Read a single product', c`const productId = 1;
const { data: product } = await axios.get(
  'http://localhost:4000/products/' + encodeURIComponent(productId)
);
console.log(product.name);` + p('A path parameter identifies one resource. Encode a dynamic path segment instead of inserting unchecked text. Keep your base API address under application control.')),
    section('Try it yourself', list('Run the example with the API online, then with the API stopped.', 'Change the path to <code>/products/999</code> and observe the 404 response.', 'Print only the product names, not the whole Axios response.')),
  ], sources: [axiosSource, source('Axios: response schema', 'https://github.com/axios/axios/blob/v1.x/docs/pages/advanced/response-schema.md')]
});

add({ slug: '03-send-data', title: 'Send data to an API', group: 'Foundations', minutes: 12,
  description: 'Use query parameters, JSON bodies, headers, and the right HTTP method.',
  sections: [
    section('Query parameters filter a list', c`import axios from 'axios';

const { data } = await axios.get('http://localhost:4000/products', {
  params: { q: 'note' },
});
// Requests /products?q=note` + p('Use <code>params</code> for query strings. Let Axios encode the values. Real APIs may support <code>page</code>, <code>limit</code>, and sorting. The practice API supports only <code>q</code>; it does not implement pagination. Array query formats depend on the backend contract.')),
    section('Create with POST', p('The following writes require login. Here <code>api</code> means the authenticated instance from chapter 08 or 09. Before login, a write returns 401.') + c`const { data: created } = await api.post('/products', {
  name: 'Pencil',
  price: 15,
});
console.log(created.id);` + p('For POST, the second argument is the body. The third argument is request configuration. A plain object is sent as JSON in this example. Express needs <code>express.json()</code> to read it.')),
    section('Update with PUT or PATCH', c`// PUT: supply all editable fields for this API.
await api.put('/products/1', { name: 'Large notebook', price: 180 });

// PATCH: supply only fields you want to change.
await api.patch('/products/1', { price: 150 });` + p('These meanings are part of this API’s contract. Always read the backend’s contract because update behavior can vary. A successful response does not mean the frontend cache has updated; refresh the list or update its cached data.')),
    section('Delete a resource', c`await api.delete('/products/2');

// For an API that explicitly needs a DELETE body:
// await api.delete('/items/2', { data: { reason: 'duplicate' } });` + p('The practice API returns 204 with no body after deletion. Do not expect a JSON object from a 204 response. For DELETE, configuration is the second argument; a body belongs in <code>config.data</code>.')),
    section('Remember the method signatures', table(['Method', 'Arguments'], [
      ['GET', '<code>api.get(url, config)</code>'],
      ['DELETE', '<code>api.delete(url, config)</code>'],
      ['POST / PUT / PATCH', '<code>api.post(url, data, config)</code>'],
    ]) + c`await api.post('/products', { name: 'Marker', price: 30 }, {
  headers: { 'X-Request-Source': 'learning-app' },
});` + p('Headers describe the request or carry credentials. Query parameters and bodies carry request data. Never put passwords or access tokens in a URL; URLs are easily stored in logs and browser history.')),
    section('Try it yourself', list('Find a product by name with <code>params</code>.', 'After chapter 08 login, create a product, update it, and delete it.', 'Send a negative price and display the backend’s validation message.')),
  ], sources: [axiosSource]
});

add({ slug: '04-api-client', title: 'Build a reusable API client', group: 'Foundations', minutes: 12,
  description: 'Create an instance, separate API functions, and add useful TypeScript types.',
  sections: [
    section('Create one client for one API', c`// src/lib/api.ts — browser-only client for the direct-call examples
import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:4000',
  timeout: 8000,
  headers: { Accept: 'application/json' },
});` + p('An instance collects common settings. A request such as <code>api.get("/products")</code> uses that base address. Start with a small client. Add cookie credentials in chapter 08 or bearer headers in chapter 09.')),
    section('Understand configuration precedence', p('Axios combines library defaults, instance defaults, and request settings. The request-specific value wins when the same setting is overridden.') + c`await api.get('/products', { timeout: 3000 });` + p('Keep different services in different instances. Do not set a secret Authorization value on global <code>axios.defaults</code>. On a server, never mutate a shared client’s defaults with a user’s cookie or token. Concurrent users could receive each other’s credentials.')),
    section('Keep endpoint functions outside components', c`// src/api/products.ts
import { api } from '../lib/api';

export type Product = { id: number; name: string; price: number };
export type NewProduct = { name: string; price: number };

export async function getProducts(q = '', signal?: AbortSignal) {
  const { data } = await api.get<Product[]>('/products', {
    params: { q },
    signal,
  });
  return data;
}

export async function createProduct(input: NewProduct) {
  const { data } = await api.post<Product>('/products', input);
  return data;
}` + p('The API layer knows URLs and HTTP details. A component can focus on loading, errors, and display. Returning <code>data</code> here is an explicit design choice; the underlying Axios method still returns a response.')),
    section('Types are not runtime validation', p('<code>api.get&lt;Product[]&gt;()</code> tells TypeScript what you expect. It does not inspect the JSON. If a server sends a different shape, the generic does not fix it. Validate external data at the boundary when correctness matters.') + c`function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'number' &&
    typeof item.name === 'string' &&
    typeof item.price === 'number' && Number.isFinite(item.price);
}

const { data } = await api.get<unknown>('/products');
if (!Array.isArray(data) || !data.every(isProduct)) {
  throw new Error('Unexpected products response');
}`),
    section('A small folder structure', c`src/
  lib/api.ts          # Axios configuration
  api/products.ts     # Endpoint functions and types
  api/auth.ts         # Login / logout functions
  components/         # UI and user interaction` + p('Create a separate server-only module for server requests. The framework chapters show how to attach credentials to one request at a time.')),
    section('Try it yourself', list('Move the first GET example into <code>getProducts()</code>.', 'Override the timeout for one request.', 'Explain why a TypeScript type cannot guarantee the actual JSON response.')),
  ], sources: [axiosSource]
});

add({ slug: '05-errors', title: 'Handle errors clearly', group: 'Foundations', minutes: 12,
  description: 'Tell API errors, network failures, timeouts, and cancellation apart.',
  sections: [
    section('A failed request has different causes', table(['Case', 'What you can inspect', 'Example'], [
      ['API replied with an error', '<code>error.response</code>', '400 invalid input, 401 expired token, 403 no permission, 500 server error.'],
      ['No readable response', '<code>error.request</code>', 'Offline, refused connection, or browser-blocked CORS response.'],
      ['Request setup failed', '<code>error.message</code>', 'Bad configuration or another local problem.'],
    ]) + p('By default, Axios rejects non-2xx responses. A rejected Promise goes to your catch block. A browser network error alone cannot tell you whether the backend is down or CORS blocked access; inspect the browser console and Network panel.')),
    section('Turn an error into a safe message', c`import axios from 'axios';

type ApiError = { message?: string };

export function errorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiError>(error)) {
    return 'Something unexpected happened.';
  }
  if (error.code === 'ERR_CANCELED') return 'Request cancelled.';
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return 'The request took too long. Please try again.';
  }
  if (!error.response) return 'Could not reach the API. Check your connection.';
  if (error.response.status === 401) return 'Please sign in again.';
  if (error.response.status === 403) return 'You do not have permission.';
  if (error.response.status >= 500) return 'The server had a problem. Try again later.';

  const message = error.response.data?.message;
  return typeof message === 'string' ? message : 'The request could not be completed.';
}` + p('Only show backend messages that are intended for users. Do not render error text as HTML. In your own API, give predictable validation messages and keep internal stack traces private.')),
    section('Understand status codes', list('<strong>400 / 422:</strong> show validation feedback; do not automatically retry the same invalid input.', '<strong>401:</strong> no valid authentication; sign in again or use a refresh flow you have implemented.', '<strong>403:</strong> identity may be known, but the operation is forbidden; refreshing usually does not help.', '<strong>404:</strong> the resource or route was not found.', '<strong>429:</strong> rate limit; follow the API’s retry policy.', '<strong>5xx:</strong> backend or gateway failure; retry only when safe.')),
    section('Change rejection rules only on purpose', c`const response = await api.get('/products/999', {
  validateStatus: (status) => status === 404 || (status >= 200 && status < 300),
});

if (response.status === 404) {
  // Display the empty / not-found state yourself.
}` + p('If you accept a status in <code>validateStatus</code>, it goes through the fulfilled path. A response interceptor that catches rejected 401 errors will not run for a 401 that you chose to resolve.')),
    section('Keep logs useful', p('Record a request ID, method, safe route, duration, and status. Redact Authorization, Cookie, Set-Cookie, passwords, and token bodies. Avoid dumping <code>error.config</code> or <code>error.toJSON()</code> into production logs without filtering.')),
    section('Try it yourself', list('Stop the backend and test the network message.', 'Send the wrong password and observe 401.', 'Cancel a request and keep that event out of your “server error” UI.')),
  ], sources: [axiosSource, source('Axios: error handling', 'https://github.com/axios/axios/blob/v1.x/docs/pages/advanced/error-handling.md')]
});

add({ slug: '06-cancellation', title: 'Timeouts and cancellation', group: 'Foundations', minutes: 9,
  description: 'Stop unwanted work and keep old search responses from replacing new results.',
  sections: [
    section('Give requests a time budget', c`const response = await api.get('/products', { timeout: 8000 });` + p('A timeout prevents waiting indefinitely. Axios’s default timeout is 0, so configure a budget for your application. The exact coverage depends on the transport adapter. Use an AbortSignal as well when you need to stop work for application reasons.')),
    section('Cancel with AbortController', c`const controller = new AbortController();

const request = api.get('/products', { signal: controller.signal });
controller.abort();

try {
  await request;
} catch (error) {
  if (axios.isAxiosError(error) && error.code === 'ERR_CANCELED') {
    // Expected cancellation. No error toast needed.
  } else {
    throw error;
  }
}` + p('Use a new controller for a new operation. Once a signal is aborted, it stays aborted. Older examples may use CancelToken; use AbortController for new code.')),
    section('Keep the latest search result', p('This plain JavaScript pattern can be used inside a UI controller. <code>renderResults</code> and <code>showError</code> are your UI functions. The counter also protects against a response that finished just before cancellation.') + c`let activeController;
let latestSearch = 0;

async function searchProducts(q) {
  const searchId = ++latestSearch;
  activeController?.abort();
  const controller = new AbortController();
  activeController = controller;

  try {
    const { data } = await api.get('/products', {
      params: { q },
      signal: controller.signal,
    });
    if (searchId === latestSearch) renderResults(data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.code === 'ERR_CANCELED') return;
    if (searchId === latestSearch) showError(error);
  }
}` + p('Debouncing waits briefly before starting a search. Cancellation stops a search already in progress. They solve related problems and can be used together. Cancel active work when the UI that owns it is removed.')),
    section('Cancellation does not undo a write', note('A cancelled POST can still succeed', 'The server may already have saved the change. A timeout or abort means your client stopped waiting. It does not prove the server rolled back. Check the resulting state before retrying a payment, order, or other important write.') + p('For duplicate-sensitive operations, design idempotency with the backend. Reusing a client-generated key only works if the backend stores the key and prevents the operation from running twice.')),
    section('Try it yourself', list('Use browser network throttling and cancel an in-flight GET.', 'Type two searches quickly and ensure only the last result is displayed.', 'Explain why “request timed out” is different from “the change was not saved.”')),
  ], sources: [axiosSource, source('Axios: cancellation', 'https://github.com/axios/axios/blob/v1.x/docs/pages/advanced/cancellation.md')]
});

add({ slug: '07-express-backend', title: 'Run the Express practice API', group: 'Authentication', minutes: 18,
  description: 'One runnable backend for products, cookie login, bearer login, and JWT verification.',
  sections: [
    section('What this lab includes', p('The included API uses Express 5, CORS middleware, cookie-parser, and jsonwebtoken. It has one demo user and an in-memory product list. Restarting it resets products. The same JWT can be accepted from a cookie or an Authorization header so you can compare both approaches.') + note('A learning backend', 'This lab has no database, registration, rate limiter, refresh-token store, or revocation service. Password hashing is synchronous for a tiny local demo. A public service needs persistent users, asynchronous password verification, abuse controls, and resource-level authorization. The API binds to the local machine.')),
    section('Start it in PowerShell', p('Run these commands from the project root. Keep the terminal open. The secret is randomly generated for this session; restarting with a different secret invalidates existing tokens.') + c`Set-Location D:\Practices\fastify\axios\_docs\examples\express-api
npm.cmd install
$env:JWT_SECRET = node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
$env:DEMO_PASSWORD = 'learn-axios-only'
npm.cmd start` + p('On Windows, <code>npm.cmd</code> works even when PowerShell blocks the npm.ps1 launcher. It does not require changing your execution policy. Sign in as <code>learner@example.com</code> with the demo password above. Use that password only for this local exercise. The backend is at <code>http://localhost:4000</code>. Next.js is assumed to use port 3000; Start is assumed to use 3001. If your frontend uses another port, set <code>FRONTEND_ORIGINS</code> before starting the API.') + c`$env:FRONTEND_ORIGINS = 'http://localhost:3000,http://localhost:3001'`),
    section('The endpoint contract', table(['Method / route', 'Input', 'Result'], [
      ['GET /health', 'None', '<code>{ ok: true }</code>'],
      ['GET /products', 'Optional query <code>q</code>', 'Product array; public.'],
      ['GET /products/:id', 'Product ID', 'One product or 404; public.'],
      ['POST /auth/cookie/login', '<code>{ email, password }</code>', 'Sets access_token cookie; returns <code>{ user }</code>.'],
      ['POST /auth/token/login', '<code>{ email, password }</code>', 'Returns <code>{ accessToken, expiresIn: 900, user }</code>; sets no cookie.'],
      ['GET /me', 'Cookie or bearer token', '<code>{ user }</code> or 401.'],
      ['POST /auth/logout', 'None', 'Clears API cookie; 204.'],
      ['POST /products', '<code>{ name, price }</code>', 'Authenticated; creates product; 201.'],
      ['PUT /products/:id', '<code>{ name, price }</code>', 'Authenticated; replaces editable fields.'],
      ['PATCH /products/:id', 'Name and/or price', 'Authenticated; updates fields.'],
      ['DELETE /products/:id', 'Product ID', 'Authenticated; 204.'],
    ]) + p('All non-GET/HEAD/OPTIONS requests require an exact trusted Origin in this lab, even bearer writes. Browsers send it on cross-origin requests. The framework BFF examples send a configured Origin on their server-to-server login call. Origin checking is a browser CSRF defense; it does not authenticate non-browser clients, which can forge that header.')),
    section('Understand middleware order', c`app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
}));
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());
// Origin guard, routes, then error handler follow.` + p('CORS runs before auth. Application-level CORS middleware handles preflight requests. A preflight should not need the user to be logged in. JSON parsing must run before handlers read <code>req.body</code>. Cookie parsing makes <code>req.cookies.access_token</code> available.')),
    section('Verify JWTs on the backend', c`const claims = jwt.verify(token, secret, {
  algorithms: ['HS256'],
  issuer: 'axios-practice-api',
  audience: 'axios-practice-app',
});` + p('Signature verification and expiration checks belong on the backend. Decoding a JWT just reads its contents; it does not prove authenticity. JWT payloads are readable, so do not put passwords or private secrets inside them. Authentication identifies the user; authorization separately decides which records they may read or change.')),
    section('Read the complete runnable file', p('The code below is exactly the included <a href="examples/express-api/server.cjs">server.cjs</a>. Read it after running the first request. Cookie maxAge here uses milliseconds. The Next.js and Start helpers later use seconds.') + c`${readFileSync(new URL('../examples/express-api/server.cjs', import.meta.url), 'utf8')}`),
    section('Run the first client', p('In another PowerShell terminal, install Axios in the examples folder and run the supplied client.') + c`Set-Location D:\Practices\fastify\axios\_docs\examples
npm.cmd install
node first-request.mjs` + p('Expected output: status 200 and the Notebook/Pen product array. To test browser CORS and cookies, use a real frontend origin from the allowlist. A command-line client does not reproduce browser CORS or SameSite behavior.') + p('To verify the practice backend automatically, run <code>node _docs/examples/smoke-test.mjs</code> from the project root after installing both example folders. It starts an isolated local API process, checks its HTTP contract, and stops it.')),
  ], sources: [source('Express: CORS middleware', 'https://expressjs.com/en/resources/middleware/cors/'), source('Express: cookie-parser', 'https://expressjs.com/en/resources/middleware/cookie-parser/'), source('Express 5 migration', 'https://expressjs.com/en/guide/migrating-5/'), source('jsonwebtoken: sign and verify', 'https://github.com/auth0/node-jsonwebtoken#readme')]
});

add({ slug: '08-cookie-auth', title: 'JWT in an HttpOnly cookie', group: 'Authentication', minutes: 15,
  description: 'Let the browser send the JWT while JavaScript handles only user data.',
  sections: [
    section('Follow the cookie flow', flow('Browser posts credentials', 'Express verifies password', 'Set-Cookie response', 'Browser stores cookie') + p('After login, the browser includes eligible cookies on later requests. HttpOnly prevents page JavaScript from reading the token. Your frontend can ask <code>/me</code> for the current user instead of inspecting the JWT.')),
    section('Configure the browser client', c`// src/lib/api.ts — direct browser-to-Express architecture
import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:4000',
  withCredentials: true,
  timeout: 8000,
});

export async function login(email: string, password: string) {
  const { data } = await api.post('/auth/cookie/login', { email, password });
  return data.user;
}

export async function getMe() {
  const { data } = await api.get('/me');
  return data.user;
}

export async function logout() {
  await api.post('/auth/logout');
}` + p('Use credentials for login as well as later requests. The backend must allow your exact frontend origin and credentials. <code>withCredentials</code> cannot bypass browser cookie policies. Do not add a bearer token for this cookie-only flow.')),
    section('Set the cookie on Express', c`res.cookie('access_token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 15 * 60 * 1000,
});
res.json({ user });` + table(['Setting', 'Purpose'], [
      ['HttpOnly', 'Page scripts cannot read the cookie value.'],
      ['Secure', 'Use HTTPS for production cookie transport.'],
      ['SameSite', 'Controls when cross-site requests can send cookies.'],
      ['Path /', 'The cookie applies across paths on the matching host.'],
      ['No Domain', 'Keep this cookie host-only.'],
    ])),
    section('What the browser exposes', p('Read <code>data.user</code> after login, then call <code>/me</code> when restoring the UI. HttpOnly cookies are not in <code>document.cookie</code>. Browser JavaScript also cannot read the Set-Cookie response header. Check cookie storage in DevTools instead.') + note('What HttpOnly protects', 'It reduces token theft through page scripts. It does not prevent a malicious script from sending requests as the user, and it does not remove the need for CSRF protection.')),
    section('Logout and expiry', p('Logout clears the cookie using matching path and domain scope. Clear user state and user-specific caches in the frontend too. In this lab, the JWT expires after 15 minutes and there is no refresh endpoint. Sign in again after expiry.') + p('Clearing a cookie does not revoke a copied JWT. A token can remain valid until its expiration. Immediate server-side revocation needs additional design, such as a session record or denylist.')),
    section('Try it yourself', list('Log in from your frontend and inspect Set-Cookie in the Network panel.', 'Confirm that <code>document.cookie</code> does not contain the JWT.', 'Reload the page, request <code>/me</code>, then log out and request it again.')),
  ], sources: [axiosSource, source('Express: secure cookies', 'https://expressjs.com/en/advanced/best-practice-security/'), source('MDN: Set-Cookie', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie')]
});

add({ slug: '09-response-token', title: 'JWT returned in JSON', group: 'Authentication', minutes: 14,
  description: 'Send a bearer token explicitly, understand storage choices, and choose a BFF when needed.',
  sections: [
    section('A JSON token is a different contract', c`// Response from POST /auth/token/login
{
  "accessToken": "eyJ...",
  "expiresIn": 900,
  "user": { "id": "user-1", "email": "learner@example.com", "name": "Alex" }
}` + p('A token in JSON is just response data. Axios does not store it, turn it into a cookie, or attach it to future requests. Your application must choose a strategy.')),
    section('A small browser-only bearer client', c`// src/lib/token-api.ts — do not import into server request handlers
import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:4000',
  timeout: 8000,
});

let accessToken: string | null = null;

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.set('Authorization', 'Bearer ' + accessToken);
  return config;
});

export async function login(email: string, password: string) {
  const { data } = await api.post('/auth/token/login', { email, password });
  if (typeof data.accessToken !== 'string') throw new Error('Invalid login response');
  accessToken = data.accessToken;
  return data.user;
}

export async function getMe() {
  return (await api.get('/me')).data.user;
}

export function logout() {
  accessToken = null;
  // Also clear user state and user-specific caches.
}` + p('The in-memory variable belongs to this browser tab. It disappears on a full reload. It is not an SSR session. Use this client only for the trusted Express API; an absolute URL can override baseURL, so never pass user-supplied full URLs to an authenticated client.')),
    section('Choose where the token lives', table(['Choice', 'Reload behavior', 'Tradeoff'], [
      ['In browser memory', 'Lost on reload.', 'Less persistent exposure; page scripts can still access or use it.'],
      ['localStorage / sessionStorage', 'Persists across some navigations/reloads.', 'Readable by JavaScript; an XSS bug can steal it. Do not use as the default for a long-lived token.'],
      ['BFF server sets HttpOnly cookie', 'Session can survive reload.', 'Requires server code and CSRF protection; keeps token out of page JavaScript.'],
    ]) + p('A frontend cannot create an HttpOnly cookie with <code>document.cookie</code>. It must be set in an HTTP response from a server. The Next.js and Start BFF chapters show this conversion.')),
    section('Does bearer auth need withCredentials?', p('A bearer header can be sent without cookies, so it does not require <code>withCredentials: true</code>. Cross-origin Authorization usually causes a browser preflight. Configure backend CORS to allow the frontend and requested headers. If a separate refresh token is stored in a cookie, that refresh request also needs cookie credentials.') + p('Cookie and bearer transport are independent. If a backend accepts both, decide which takes precedence. The practice API prefers an explicitly supplied Authorization header and falls back to a cookie only when that header is absent.')),
    section('Try it yourself', list('Log in through <code>/auth/token/login</code> and call <code>/me</code> with the header.', 'Reload the browser and see the in-memory token disappear.', 'Explain how a BFF can preserve the session without exposing the access token to browser JavaScript.')),
  ], sources: [axiosSource, source('jsonwebtoken reference', 'https://github.com/auth0/node-jsonwebtoken#readme')]
});

add({ slug: '10-cors-csrf', title: 'Cookies, CORS, and CSRF', group: 'Authentication', minutes: 16,
  description: 'Understand origin versus site and diagnose browser authentication problems.',
  sections: [
    section('Origin and site are different', table(['Addresses', 'Relationship', 'Practical result'], [
      ['localhost:3000 → localhost:4000', 'Cross-origin because the ports differ; same-site with matching scheme.', 'Needs CORS; cookies are not isolated by port.'],
      ['https://app.example.com → https://api.example.com', 'Cross-origin, usually same-site.', 'Needs CORS; a host-only API cookie stays on the API host.'],
      ['https://app.example → https://api.other.test', 'Cross-origin and cross-site.', 'Cross-site cookie rules apply; browsers may restrict third-party cookies.'],
    ]) + p('An origin includes scheme, host, and port. SameSite uses a different boundary based on the site and scheme. A setup that works on localhost can hide a production cookie-domain problem.')),
    section('Credentialed CORS must name the origin', c`app.use(cors({
  origin: ['http://localhost:3000', 'https://app.example.com'],
  credentials: true,
}));` + p('A credentialed browser response cannot use <code>Access-Control-Allow-Origin: *</code>. Do not reflect arbitrary origins. Let preflight OPTIONS run before authentication. CORS controls which browser origins can read a response; it is not backend authentication and does not stop every cross-site write.')),
    section('Choose cookie settings for the deployment', p('Use Secure cookies over HTTPS in production. For a truly cross-site cookie flow, <code>SameSite=None; Secure</code> is generally needed, and third-party-cookie restrictions may still block it. A same-origin BFF can avoid relying on that cross-site cookie path.') + note('Cookie scope decides SSR visibility', 'If Express sets a host-only cookie on <code>api.example.com</code>, requests to <code>app.example.com</code> do not contain it. Neither Next.js nor Start can read a cookie that the browser did not send to that host. A BFF-owned cookie solves this without broadly sharing a parent-domain cookie.')),
    section('Protect cookie-based writes from CSRF', p('Cookie authentication is automatic, so a hostile page may try to trigger a write. Protect unsafe routes, including login and logout. The lab uses an exact Origin allowlist and rejects missing Origins for unsafe methods. For other deployments, use a deliberate CSRF-token or origin-validation design appropriate to the clients.') + c`const safe = ['GET', 'HEAD', 'OPTIONS'];
app.use((req, res, next) => {
  if (!safe.includes(req.method) && !trustedOrigins.includes(req.get('Origin'))) {
    return res.status(403).json({ message: 'Origin rejected' });
  }
  next();
});` + p('Here <code>trustedOrigins</code> is your server-side allowlist. SameSite is useful defense in depth, but do not treat it as the complete CSRF solution, especially with sibling subdomains.')),
    section('Axios XSRF helpers need a backend contract', c`const csrfApi = axios.create({
  baseURL: 'https://api.example.com',
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  withXSRFToken: true,
});` + p('This is an alternative pattern, not a setting required by the Origin-guard lab. The server must issue and validate a suitable CSRF token. Axios can copy a readable CSRF cookie into a header; it cannot read an HttpOnly auth cookie or an API-host cookie unavailable to the page. For those deployments, a dedicated endpoint can return a CSRF token in JSON. Restrict this client to the intended API.')),
    section('Debug in this order', list('Check the exact frontend origin, including the port and scheme.', 'Check the OPTIONS response, then the actual response CORS headers.', 'Inspect whether the browser stored the cookie and any blocked-cookie reason.', 'Inspect whether the next request has a Cookie header.', 'Check the cookie’s host, path, Secure, SameSite, expiry, and third-party policy.', 'Check whether the failing call ran in the browser or on a server.')),
  ], sources: [axiosSource, source('Express: CORS options', 'https://expressjs.com/en/resources/middleware/cors/'), source('MDN: CORS', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS'), source('MDN: cookies', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies')]
});

add({ slug: '11-nextjs', title: 'Axios in Next.js', group: 'Frameworks', minutes: 16,
  description: 'Separate Client Component requests from authenticated Server Component requests.',
  sections: [
    section('Choose the execution environment', p('These examples use the App Router. Add Axios to an existing Next.js application. The runnable lab provides Express, while the framework snippets belong inside your own frontend project.') + table(['Where', 'Suitable work', 'Credentials'], [
      ['Client Component event', 'Login form, client interactions, direct API calls.', 'Browser-managed cookie or explicit bearer token.'],
      ['Server Component', 'Render account data before sending HTML.', 'Read incoming frontend-host cookie and attach credentials explicitly.'],
      ['Route Handler / Server Function', 'Login, logout, or setting cookies.', 'Can write outgoing cookies.'],
    ])),
    section('Direct browser-to-Express calls', c`# .env.local — a public API address, never a secret
NEXT_PUBLIC_API_URL=http://localhost:4000` + c`// src/lib/browser-api.ts
import axios from 'axios';

export const browserApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  timeout: 8000,
});` + c`// In a 'use client' module, called by your login form's submit handler:
const { data } = await browserApi.post('/auth/cookie/login', {
  email,
  password,
});
// Display data.user, then request /me when restoring the session.` + p('The login call must run after user interaction in a Client Component. The imported client alone does not determine where a call executes. Handle pending state, disable duplicate submits, and catch errors in your form. NEXT_PUBLIC values are visible to users and are inlined at build time.')),
    section('Why SSR may still be logged out', p('In the direct architecture, the browser can send an API-owned cookie to Express while the Next.js server never sees that cookie. A Server Component only receives cookies sent to the frontend host. Development ports on localhost share cookie host scope, which can make this mistake hard to notice.') + p('If you need server-rendered authenticated pages, use a deliberate session arrangement. The next chapter sets a frontend-host HttpOnly cookie through a Next.js Route Handler, then uses it to authenticate the server-to-Express hop.')),
    section('Read a frontend-host cookie on the server', p('The following page assumes the BFF login in chapter 12 has already set <code>app_access_token</code>. A token’s presence is not proof of validity; Express verifies it when <code>/me</code> runs.') + c`// app/account/page.tsx
import axios from 'axios';
import { cookies } from 'next/headers';
import { Suspense } from 'react';

async function Account() {
  const token = (await cookies()).get('app_access_token')?.value;
  if (!token) return <p>Please sign in.</p>;

  try {
    const { data } = await axios.get<{ user: { name: string } }>(
      process.env.API_URL + '/me',
      {
        headers: { Authorization: 'Bearer ' + token },
        timeout: 8000,
        maxRedirects: 0,
      }
    );
    return <h1>Hello, {data.user.name}</h1>;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return <p>Your session expired. Please sign in again.</p>;
    }
    throw error; // Let the route error boundary handle unexpected failures.
  }
}

export default function Page() {
  return <Suspense fallback={<p>Loading account…</p>}><Account /></Suspense>;
}` + p('Set server-only <code>API_URL=http://localhost:4000</code>. This code sends only the needed bearer token to a fixed backend. It does not forward every incoming header. Do not pass the token into a Client Component or return it in serialized props.')),
    section('Forward an incoming API cookie when it is available', p('If your deployment intentionally makes <code>access_token</code> available to the frontend host, you can forward that one cookie to Express. This does not work when a host-only cookie belongs only to <code>api.example.com</code>. Use this inside server code, never a browser client.') + c`const token = (await cookies()).get('access_token')?.value;
if (!token) throw new Error('Please sign in');

const { data } = await axios.get(process.env.API_URL + '/me', {
  headers: { Cookie: 'access_token=' + encodeURIComponent(token) },
  timeout: 8000,
  maxRedirects: 0,
});` + p('For Start server functions the equivalent read is <code>getCookie("access_token")</code>. Node-side <code>withCredentials</code> does not read incoming browser cookies or create a persistent cookie jar. Forward only the credential needed for a fixed, trusted destination.')),
    section('Cookies and caching', p('Use <code>await cookies()</code> in current Next.js. Server Components can read request cookies, but cookie writes belong in a Route Handler or Server Function. An upstream Set-Cookie received by server-side Axios does not automatically become a browser cookie.') + p('Axios does not use Next.js’s extended fetch options such as <code>next.revalidate</code>. Keep personal account responses out of shared caches. The example performs the authenticated request during request rendering and does not add a shared data cache. Its Suspense boundary supports streaming around request-time work.')),
    section('Try it yourself', list('Call Express directly from a Client Component and inspect the browser request.', 'Compare which cookies reach Express and which reach Next.js.', 'Use chapter 12 login, then load the account page and confirm that the JWT stays out of browser JavaScript.')),
  ], sources: [nextCookies, source('Next.js: data fetching', 'https://nextjs.org/docs/app/getting-started/fetching-data'), source('Next.js: environment variables', 'https://nextjs.org/docs/app/guides/environment-variables')]
});

add({ slug: '12-nextjs-bff', title: 'Next.js as a BFF', group: 'Frameworks', minutes: 22,
  description: 'Turn a JSON-token login into an HttpOnly frontend session with a fixed, safe server boundary.',
  sections: [
    section('The session belongs to the frontend host', flow('Browser posts /api/auth/login', 'Next.js calls Express token login', 'Next.js sets HttpOnly cookie') + p('The browser talks to same-origin Next.js routes. Next.js sends the bearer token to Express on server requests. Express remains a separate backend and still verifies every token. Use this as an alternative to direct API-owned cookie auth; do not mix the two flows accidentally.') + c`# .env.local — server-only values
API_URL=http://localhost:4000
APP_ORIGIN=http://localhost:3000` + p('In production, use your public HTTPS frontend origin and a trusted backend address. Add the frontend origin to the Express allowlist. The JWT signing secret stays only on Express.')),
    section('A complete login Route Handler', p('The input check below is intentionally small and uses ordinary TypeScript. The BFF returns only safe user data. It maps upstream failures instead of returning Axios error objects or the upstream login response.') + c`// app/api/auth/login/route.ts
import axios from 'axios';
import { cookies } from 'next/headers';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (request.headers.get('origin') !== process.env.APP_ORIGIN) {
    return Response.json({ message: 'Origin rejected' }, { status: 403 });
  }
  let body: unknown;
  try { body = await request.json(); }
  catch { return Response.json({ message: 'Invalid JSON' }, { status: 400 }); }

  if (!body || typeof body !== 'object') {
    return Response.json({ message: 'Invalid credentials input' }, { status: 400 });
  }
  const { email, password } = body as Record<string, unknown>;
  if (typeof email !== 'string' || typeof password !== 'string' ||
      email.length > 254 || password.length < 1 || password.length > 200) {
    return Response.json({ message: 'Invalid credentials input' }, { status: 400 });
  }

  try {
    const { data } = await axios.post(
      process.env.API_URL + '/auth/token/login',
      { email, password },
      {
        timeout: 8000,
        maxRedirects: 0,
        headers: { Origin: process.env.APP_ORIGIN },
      }
    );
    if (typeof data.accessToken !== 'string' ||
        !data.user || typeof data.user.name !== 'string') {
      throw new Error('Invalid upstream login response');
    }
    (await cookies()).set('app_access_token', data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60, // Seconds. Matches this backend's 15-minute token.
    });
    return Response.json({ user: data.user }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const unauthorized = axios.isAxiosError(error) && error.response?.status === 401;
    return Response.json(
      { message: unauthorized ? 'Invalid email or password' : 'Login service unavailable' },
      { status: unauthorized ? 401 : 502 }
    );
  }
}` + p('Keep your deployment’s request-body size limits and login rate limits in place. For this lab the cookie lifetime matches the fixed upstream lifetime. If your provider returns variable expiry, validate that value and align the cookie lifetime.')),
    section('Call the BFF from the browser', c`import axios from 'axios';

// Call from a Client Component's event handler.
const { data } = await axios.post('/api/auth/login', { email, password });
// data.user is safe UI data. The JWT is not in this response.` + p('Same-origin browser requests send matching cookies without needing cross-origin <code>withCredentials</code>. Load the account page from chapter 11 after login. If you need client-side account data, add a fixed <code>/api/me</code> Route Handler using the same server-to-Express call and return only the safe user object.')),
    section('Logout on the frontend host', c`// app/api/auth/logout/route.ts
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  if (request.headers.get('origin') !== process.env.APP_ORIGIN) {
    return Response.json({ message: 'Origin rejected' }, { status: 403 });
  }
  (await cookies()).set('app_access_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return new Response(null, { status: 204 });
}` + p('Call <code>axios.post("/api/auth/logout")</code> from your UI, then clear user state and refresh the account view. The BFF cookie must be cleared by the frontend host. Express’s logout endpoint cannot clear a host-only cookie belonging to another host. This lab has no server-side token revocation.')),
    section('What if Express only returns Set-Cookie?', p('The earlier example depends on the token-in-JSON endpoint. If the backend only sets cookies, a server Axios call can receive Set-Cookie headers, but the browser will not receive them automatically. Use an explicit cookie relay or a frontend-owned session design. Handle every Set-Cookie separately; never split combined cookie strings on commas, because Expires values can contain commas.') + p('Decide the new cookie’s host, path, Secure, SameSite, and expiry deliberately. An API Domain attribute is usually invalid on a response from a different frontend domain. Do not blindly forward arbitrary upstream headers or cookies. For this guide’s runnable backend, choose <code>/auth/token/login</code> for the BFF path.')),
    section('Keep the BFF boundary narrow', list('Use fixed routes and a trusted API_URL; never build an open proxy from a user-supplied URL.', 'Read credentials inside the current request; never place user tokens in server module globals.', 'Protect every cookie-authenticated write route, not only login.', 'Keep tokens and raw Axios errors out of JSON and logs.', 'Avoid shared caching of user responses; return no-store on personal data routes.')),
  ], sources: [nextCookies, source('Next.js: Route Handlers', 'https://nextjs.org/docs/app/api-reference/file-conventions/route'), source('Next.js: backend for frontend', 'https://nextjs.org/docs/app/guides/backend-for-frontend')]
});

add({ slug: '13-tanstack-start', title: 'Axios in TanStack Start', group: 'Frameworks', minutes: 24,
  description: 'Use server functions for an Express-backed session and understand loaders during client navigation.',
  sections: [
    section('Choose direct calls or a server function', p('Direct browser-to-Express calls use the same Axios cookie client from chapter 08. Put that work in browser interaction code and configure CORS for the actual Start origin. For SSR and frontend-host cookies, use the BFF pattern below. TanStack Start and TanStack Query are different tools; Query is optional and comes later.') + flow('Browser / route loader', 'Start server function', 'Axios', 'Express API') + c`# Server environment for the Start project
API_URL=http://localhost:4000
APP_ORIGIN=http://localhost:3001`),
    section('Protect server-function writes', p('The current Start documentation provides <code>createCsrfMiddleware</code>. If you define <code>src/start.ts</code>, keep CSRF protection in its request middleware. Preserve any other middleware already in the project. If you do not define that file, current Start installs protection for server functions automatically.') + c`// src/start.ts
import { createStart, createCsrfMiddleware } from '@tanstack/react-start';

export const startInstance = createStart(() => ({
  requestMiddleware: [
    createCsrfMiddleware({
      filter: (ctx) => ctx.handlerType === 'serverFn',
      origin: process.env.APP_ORIGIN,
    }),
  ],
}));` + p('Use a configured public origin behind a reverse proxy and preserve the request metadata the middleware checks. Do not disable CSRF checks just to make a failing cross-origin deployment pass.')),
    section('Login, account data, and logout', p('This example uses the current documented <code>.validator()</code> API. It does runtime checks without adding a schema library. Keep server-only work inside handlers. Do not move a user’s token into a module-level variable.') + c`// src/server/auth.functions.ts
import axios from 'axios';
import { createServerFn } from '@tanstack/react-start';
import { getCookie, setCookie, deleteCookie } from '@tanstack/react-start/server';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
} as const;

export const login = createServerFn({ method: 'POST' })
  .validator((input: { email: string; password: string }) => {
    // Type annotations alone do not validate incoming data.
    if (!input || typeof input.email !== 'string' ||
        typeof input.password !== 'string' || input.email.length > 254 ||
        input.password.length < 1 || input.password.length > 200) {
      throw new Error('Invalid credentials input');
    }
    return { email: input.email, password: input.password };
  })
  .handler(async ({ data: credentials }) => {
    try {
      const { data } = await axios.post(
        process.env.API_URL + '/auth/token/login', credentials,
        {
          headers: { Origin: process.env.APP_ORIGIN },
          timeout: 8000,
          maxRedirects: 0,
        }
      );
      if (typeof data.accessToken !== 'string' ||
          !data.user || typeof data.user.name !== 'string') {
        throw new Error('Invalid upstream response');
      }
      setCookie('app_access_token', data.accessToken, {
        ...cookieOptions, maxAge: 15 * 60, // Seconds
      });
      return { user: { id: String(data.user.id), name: data.user.name } };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        throw new Error('Invalid email or password');
      }
      throw new Error('Login service unavailable');
    }
  });

export const getMe = createServerFn({ method: 'GET' }).handler(async () => {
  const token = getCookie('app_access_token');
  if (!token) return { user: null };
  try {
    const { data } = await axios.get(
      process.env.API_URL + '/me',
      {
        headers: { Authorization: 'Bearer ' + token },
        timeout: 8000,
        maxRedirects: 0,
      }
    );
    return { user: { id: String(data.user.id), name: String(data.user.name) } };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) return { user: null };
    throw new Error('Account service unavailable');
  }
});

export const logout = createServerFn({ method: 'POST' }).handler(async () => {
  deleteCookie('app_access_token', cookieOptions);
  return { ok: true };
});` + p('These functions deliberately return small serializable objects. Never return the full Axios response or error: they can include request objects and credentials. Use no-store policies for authenticated RPC responses in your deployment and keep them out of shared CDN caches.')),
    section('Read account data in a route loader', c`// src/routes/account.tsx
import { createFileRoute } from '@tanstack/react-router';
import { getMe } from '../server/auth.functions';

export const Route = createFileRoute('/account')({
  loader: () => getMe(),
  component: AccountPage,
});

function AccountPage() {
  const { user } = Route.useLoaderData();
  return user ? <h1>Hello, {user.name}</h1> : <p>Please sign in.</p>;
}` + p('A route loader may run during server rendering and during browser navigation. Calling a server function keeps the backend request on the server in both cases. A loader alone is not a server-only boundary. Do not call a secret-bearing server helper directly from a universal loader.')),
    section('Call login from your form', c`import { login, logout } from '../server/auth.functions';

// Inside a submit handler, after reading the form fields:
await login({ data: { email, password } });
// Then invalidate route data using your router instance:
await router.invalidate();

// Inside the sign-out handler:
await logout();
await router.invalidate();` + p('Here <code>router</code> is the current router instance provided to your UI, such as through Start’s Router integration. Also clear any separate user-specific Query cache on logout. Catch errors and show pending state in the form.')),
    section('Keep the two architectures separate', table(['Direct browser client', 'Start BFF'], [
      ['Express sets API-host cookie.', 'Start sets frontend-host cookie.'],
      ['Browser uses withCredentials.', 'Start server reads getCookie and sends a bearer header.'],
      ['CORS applies to browser → Express.', 'Browser → Start is same-origin; server → Express is not subject to browser CORS.'],
    ]) + p('If Express only sets cookies, apply the deliberate cookie-relay considerations from chapter 12. The BFF example above requires the JSON-token login contract.')),
    section('Try it yourself', list('Log in, then load the account route directly by URL.', 'Navigate to the account route from another route and confirm auth still works.', 'Log out, invalidate route data, and confirm account content clears.', 'Test that an untrusted cross-site request cannot invoke a state-changing server function.')),
  ], sources: [startFns, source('Start: authentication server primitives', 'https://tanstack.com/start/latest/docs/framework/react/guide/authentication-server-primitives'), source('Start: environment functions', 'https://tanstack.com/start/latest/docs/framework/react/guide/environment-functions'), source('Start: middleware', 'https://tanstack.com/start/latest/docs/framework/react/guide/middleware')]
});

add({ slug: '14-interceptors', title: 'Understand and use interceptors', group: 'Advanced patterns', minutes: 22,
  description: 'What interceptors are, why they help, and how request and response handlers work—with a runnable example.',
  sections: [
    section('An interceptor wraps a request or response', p('<strong>An interceptor is a function you register with an Axios client to run as part of its request or response flow.</strong> Think of a parcel passing through a checking desk. Before sending, you may add a label. After delivery, you may inspect the result. The application still decides what it wants to send and what to do with the answer.') + flow('Your endpoint calls api.get()', 'Request interceptor', 'HTTP request', 'Response interceptor', 'Your endpoint receives the result') + p('A request interceptor receives the outgoing <code>config</code>. A response interceptor receives a successful <code>response</code>, or its error callback receives a failure. Registration with <code>use()</code> happens once; the callback runs again for each matching request on that client.')),
    section('Why use an interceptor?', p('Suppose you have 20 authenticated endpoint functions. Each needs the current bearer token. Repeating header-building code in every function makes it easy to miss one or keep an old token. A request interceptor can attach the current token in one place.') + table(['Shared need', 'Where it belongs', 'Why it helps'], [
      ['Attach the current bearer token.', 'Request interceptor.', 'Endpoint functions can focus on their URL and body.'],
      ['Add a safe client or correlation header.', 'Request interceptor.', 'The API receives consistent metadata.'],
      ['Observe a response status or safe timing metric.', 'Response interceptor.', 'A shared place can inspect request outcomes.'],
      ['Coordinate renewal after an eligible 401.', 'Response error interceptor plus a refresh design.', 'The original read can wait and retry once; see chapter 15.'],
    ]) + p('For one small request, adding an interceptor may give you little benefit. Add one when several calls need the same behavior. Keep field validation, a page’s success message, and route-specific navigation in the code that owns that UI.')),
    section('A complete example you can run', p('Start the practice API and install the examples folder’s dependencies as described in chapter 07. Then run <code>node interceptors.mjs</code> from <code>_docs/examples</code>. This <a href="examples/interceptors.mjs">complete JavaScript example</a> uses public GET routes, so you can learn the flow before adding authentication.') + c`${readFileSync(new URL('../examples/interceptors.mjs', import.meta.url), 'utf8')}`),
    section('Follow the output', c`1. Before sending: GET /products
2. Response arrived: 200
3. Calling code received: Notebook
1. Before sending: GET /products/999
2. Request failed: 404
3. Calling code handled: product not found` + p('The Notebook result assumes a freshly started practice API. For the first request, the request interceptor runs before the HTTP call, the response interceptor runs after the 200 response, and the caller then receives that response. For the missing product, the response error handler runs, keeps the failure rejected, and the caller’s catch handles it.') + p('The custom <code>X-Learning-Client</code> header is only a label for this exercise; the backend ignores it. In a cross-origin browser request, a custom header can trigger CORS preflight. The runnable Node example is not subject to browser CORS checks.')),
    section('Understand each important part', table(['Code', 'Meaning'], [
      ['<code>api.interceptors.request</code>', 'The outgoing request interceptor manager for this instance.'],
      ['<code>.use(callback)</code>', 'Register a callback and receive an ID for later cleanup.'],
      ['<code>config</code>', 'The outgoing URL, method, headers, timeout, and other request settings.'],
      ['<code>config.headers.set(name, value)</code>', 'Set a header using the current AxiosHeaders API.'],
      ['<code>return config</code>', 'Pass the request settings to the next step in the request chain.'],
      ['<code>api.interceptors.response.use(success, failure)</code>', 'Register a fulfilled callback and an optional rejected callback.'],
      ['<code>return response</code>', 'Let the next step and the calling endpoint receive the response.'],
      ['<code>Promise.reject(error)</code>', 'Keep the failure rejected so a later error handler or the caller’s catch can handle it.'],
      ['<code>eject(id)</code>', 'Remove that registered interceptor from future requests.'],
    ]) + note('The interceptor belongs to its instance', 'An interceptor registered on <code>api</code> affects calls through that instance. A separate <code>axios.get()</code> call or another instance does not inherit it.')),
    section('Attach a token at request time', c`import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:4000', timeout: 8000 });
let token: string | null = null; // Browser-only, single-session example

const requestId = api.interceptors.request.use((config) => {
  if (token) config.headers.set('Authorization', 'Bearer ' + token);
  else config.headers.delete('Authorization');
  return config;
});` + p('Read the current token when sending the request. After login, your browser session code assigns the returned access token to <code>token</code>; logout sets it back to null. Capturing a token once at initialization can leave a stale header after login or refresh. Axios request interceptors use AxiosHeaders, so <code>headers.set()</code> is a suitable way to update a value.') + p('Use this only with a trusted fixed API destination. A cookie-only flow usually needs browser cookie credentials instead of an Authorization interceptor. Adding a header does not verify a JWT; the backend still performs authentication and authorization.')),
    section('Return success and preserve failure', c`const responseId = api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);` + p('If you catch an error and return nothing, the caller may receive a resolved undefined value. Return a successful response, return a deliberate replacement, or reject. Do not swallow failures accidentally.') + p('With the default status rule, 2xx responses follow the success path and non-2xx responses follow the rejected path. A connection failure can also reach the rejected callback without <code>error.response</code>. If you customize <code>validateStatus</code> to accept 401, your rejected interceptor will not receive that status as an error.')),
    section('What happens with multiple interceptors?', p('Order matters when one handler depends on another. For ordinary fulfilled request handlers, Axios runs the last registered request interceptor first. Response interceptors run in registration order. Each handler passes its result to the next one.') + table(['Registration', 'Execution for a successful request'], [
      ['Register request A, then request B.', 'Request B → request A → HTTP call.'],
      ['Register response A, then response B.', 'HTTP result → response A → response B → caller.'],
    ]) + p('If a handler throws or returns a rejection, the Promise chain follows the next applicable rejected handler. A rejected handler can keep the failure rejected or deliberately recover. Start with one handler of each kind so that behavior stays easy to follow.')),
    section('Avoid changing response types invisibly', p('An interceptor like <code>(response) =&gt; response.data</code> changes runtime behavior. The normal Axios method types may still describe an AxiosResponse. Prefer explicit endpoint wrappers that return <code>data</code>, as in chapter 04, unless you also design and maintain the changed types.')),
    section('Register once, clean up when needed', c`api.interceptors.request.eject(requestId);
api.interceptors.response.eject(responseId);` + p('Registering a new interceptor on every render creates duplicates. Usually register it when creating the client. If a component owns the registration, eject it when that owner is removed. The IDs returned by use are opaque; pass them back unchanged.')),
    section('Server instances need request isolation', c`function apiForUser(accessToken: string) {
  return axios.create({
    baseURL: process.env.API_URL,
    timeout: 8000,
    maxRedirects: 0,
    headers: { Authorization: 'Bearer ' + accessToken },
  });
}` + p('Call this inside the current server request. A shared stateless client can also receive credentials per request. Shared server defaults or shared refresh variables must never hold one user’s auth state.')),
    section('Common interceptor mistakes', table(['Mistake', 'What happens', 'Better approach'], [
      ['Forget to return config.', 'The request chain receives an invalid value and can fail.', 'Return the config after changing it.'],
      ['Forget to return response.', 'The endpoint may receive undefined.', 'Return the response or an explicitly designed replacement.'],
      ['Log an error but return nothing.', 'The chain can look recovered even though the request failed.', 'Reject or throw when the failure should reach the caller.'],
      ['Register on every render.', 'Handlers accumulate and may run repeatedly.', 'Register once, or eject during the owner’s cleanup.'],
      ['Refresh using the same unguarded error interceptor.', 'A failing refresh can trigger another refresh forever.', 'Use a separate refresh client and a retry guard.'],
      ['Put a server user token in a shared variable.', 'Concurrent users can share credentials accidentally.', 'Read and attach credentials inside each server request.'],
      ['Print full headers or request bodies.', 'Tokens or passwords can enter logs.', 'Record only safe fields and redact secrets.'],
    ])),
    section('Try it yourself', list('Run the complete example and explain each output line.', 'Add a second request interceptor and predict which one runs first.', 'Eject the handlers, make another request, and confirm the interceptor messages stop.', 'Temporarily remove Promise.reject from the error callback and observe why swallowing the failure breaks the caller’s expectations; then restore it.', 'Explain why cookie auth does not automatically need a bearer-header interceptor.')),
  ], sources: [axiosSource, source('Axios: interceptors', 'https://github.com/axios/axios/blob/v1.x/docs/pages/advanced/interceptors.md')]
});

add({ slug: '15-refresh-retry', title: 'Refresh tokens and safe retries', group: 'Advanced patterns', minutes: 20,
  description: 'Coordinate concurrent 401 responses, bound retries, and avoid replaying unsafe writes.',
  sections: [
    section('Understand access tokens and refresh tokens', p('An access token is the credential the API checks on normal authenticated requests. It usually has a short lifetime. When it expires, the backend can reply with 401. That does not automatically mean the user must type a password again: a separate refresh session may be able to issue a new access token.') + table(['Term', 'Simple meaning', 'Why it exists'], [
      ['Access token', 'The token used for normal API calls.', 'The backend can limit how long a leaked credential remains useful.'],
      ['Refresh token / session', 'A separate credential or session used to request a new access token.', 'It can support longer sign-in sessions without a long-lived access token.'],
      ['Rotation', 'Replace a refresh token when it is used.', 'It helps detect and limit reuse of an older token.'],
      ['Revocation', 'Mark a session as no longer valid on the backend.', 'Logout or suspicious activity can stop future renewal.'],
      ['Retry', 'Send a request again.', 'A read may succeed after a temporary failure or successful token renewal.'],
    ]) + p('An interceptor can coordinate these steps, but the backend must implement and verify the refresh session. Never accept an expired access token as sufficient proof to issue another token.')),
    section('Refresh is a backend feature first', p('The practice API has no refresh endpoint. This chapter describes an extension contract, not a feature you can turn on against the lab unchanged. First implement a backend refresh-token system with expiration, rotation, reuse detection, and revocation.') + table(['Route', 'Proposed contract'], [
      ['POST /auth/refresh', 'Reads an HttpOnly refresh cookie, validates and rotates it, returns <code>{ accessToken }</code>.'],
      ['POST /auth/logout', 'Revokes the refresh session and clears its cookie.'],
      ['Login', 'Returns an access token and also sets a refresh cookie.'],
    ]) + p('Protect refresh and logout against CSRF. Scope refresh cookies deliberately. A cookie restricted to <code>/auth/refresh</code> will not be sent to <code>/auth/logout</code>; choose routes or another session identifier accordingly.')),
    section('Follow one expired-token request', list('1. The browser sends <code>GET /me</code> with its current access token.', '2. Express rejects an expired token with 401.', '3. The response error interceptor checks whether this read is eligible for renewal and whether it has already retried.', '4. A separate refresh client posts to the refresh endpoint with the eligible refresh cookie.', '5. If renewal succeeds, the client stores the new access token in its current session and repeats the original read once.', '6. If renewal fails, or the retried read still fails, the error reaches the calling code and the UI asks the user to sign in.') + p('A request that the user cancelled should stay cancelled. A 403 means the operation is forbidden; it is not normally a reason to renew a token.')),
    section('Why a shared refresh Promise matters', p('If five requests fail together, five independent refresh attempts can race, especially when refresh tokens rotate. A single in-flight Promise lets one browser-session client wait for the same refresh result. Each original request still needs its own retry guard.') + flow('Several 401 responses', 'One refresh Promise', 'New access token', 'Retry each eligible read once') + p('“In flight” simply means the operation has started but has not finished yet. A shared Promise acts like one ticket that several callers can wait on. It does not make the original reads one request; they each retry after renewal.')),
    section('A bounded browser bearer-refresh client', p('This advanced template retries only GET and HEAD requests. It has a separate refresh client, a per-request retry marker, a guard against replay after session changes, and a check for a token already refreshed by another request. It requires the backend contract above.') + c`import axios, { type InternalAxiosRequestConfig } from 'axios';

type AuthConfig = InternalAxiosRequestConfig & {
  _authRetry?: boolean;
  _tokenUsed?: string | null;
  _sessionVersion?: number;
};

export function createBrowserSessionClient() {
  const options = { baseURL: 'https://api.example.com', timeout: 8000 };
  const api = axios.create(options);
  const refreshHttp = axios.create({ ...options, withCredentials: true });
  let token: string | null = null;
  let sessionVersion = 0;
  let refreshFlight: { version: number; promise: Promise<string> } | null = null;

  function setSessionToken(value: string | null) {
    sessionVersion += 1; // Call after login and when beginning logout.
    token = value;
    refreshFlight = null;
  }

  function refreshToken() {
    if (refreshFlight?.version === sessionVersion) return refreshFlight.promise;
    const version = sessionVersion;
    const promise = refreshHttp.post('/auth/refresh').then(({ data }) => {
      if (version !== sessionVersion) throw new Error('Session changed');
      if (typeof data.accessToken !== 'string') throw new Error('Invalid refresh response');
      token = data.accessToken;
      return token;
    }).catch((error) => {
      if (version === sessionVersion) token = null;
      throw error;
    });
    const job = { version, promise };
    refreshFlight = job;
    const clear = () => { if (refreshFlight === job) refreshFlight = null; };
    void promise.then(clear, clear);
    return promise;
  }

  api.interceptors.request.use((raw) => {
    const config = raw as AuthConfig;
    if (config._authRetry && config._sessionVersion !== sessionVersion) {
      throw new Error('Session changed');
    }
    config._sessionVersion = sessionVersion;
    config._tokenUsed = token;
    if (token) config.headers.set('Authorization', 'Bearer ' + token);
    else config.headers.delete('Authorization');
    return config;
  });

  api.interceptors.response.use((response) => response, async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const config = error.config as AuthConfig | undefined;
    if (!config || error.response?.status !== 401 || config._authRetry ||
        !['get', 'head'].includes(config.method?.toLowerCase() || '') ||
        config.url?.startsWith('/auth/') ||
        config._sessionVersion !== sessionVersion || config.signal?.aborted) {
      throw error;
    }

    config._authRetry = true;
    if (!token || token === config._tokenUsed) await refreshToken();
    if (config._sessionVersion !== sessionVersion || config.signal?.aborted) {
      throw new Error('Request no longer belongs to the active session');
    }
    return api(config);
  });

  return { api, setSessionToken };
}` + p('Create one instance for one browser session. Never reuse this closure across server users. Login calls <code>setSessionToken(newToken)</code>. Starting logout calls <code>setSessionToken(null)</code>, then revokes the backend refresh session. Your UI should handle final failure by clearing user state and asking the user to sign in.') + note('Still coordinate cookie rotation', 'The version guard prevents an old refresh response from restoring the in-memory access token. It cannot undo a Set-Cookie the browser already accepted. Coordinate logout with in-flight refresh and revoke the refresh family on the backend. Multi-tab sessions need additional coordination; this Promise is only shared inside one client instance.')),
    section('Understand the guards in the example', table(['Part', 'Why it is there'], [
      ['<code>refreshHttp</code>', 'It has no automatic refresh interceptor, so a failing refresh does not refresh itself.'],
      ['<code>refreshFlight</code>', 'Keeps the Promise for the current session’s renewal so concurrent callers can wait together.'],
      ['<code>_authRetry</code>', 'A custom marker on one request that limits its automatic auth retry to one.'],
      ['<code>_tokenUsed</code>', 'Records the token sent with that request so a late 401 can notice a newer token already exists.'],
      ['<code>sessionVersion</code>', 'Changes on login/logout so old requests cannot join a different session.'],
      ['GET / HEAD check', 'Limits automatic replay to the read methods allowed by this template.'],
      ['<code>config.signal?.aborted</code>', 'Stops cancelled work from being revived by renewal.'],
      ['<code>return api(config)</code>', 'Returns the retried request’s Promise so the original caller receives its final outcome.'],
    ]) + p('Names beginning with an underscore here are fields we added for this application pattern. They are not built-in Axios refresh settings. Axios does not provide automatic token renewal just because you create an instance.')),
    section('Retry network failures conservatively', p('A retry can help when a short-lived connection or server problem clears. Repeating the same invalid request does not fix its input, and repeatedly retrying an overloaded service can make the problem worse. The renewal code above retries eligible 401 reads; it does not implement a general network retry policy.') + list('Retry reads only when the API operation is safe to repeat.', 'Use a small maximum attempt count and increasing delays with jitter.', 'Respect Retry-After for 429 or service availability responses when the API provides it.', 'Stop when the request is cancelled, the user logs out, or the retry budget is exhausted.', 'Do not retry invalid credentials, validation errors, or permission failures.') + p('Backoff means waiting longer between attempts, for example 500 ms and then 1,000 ms. Jitter adds a small random difference so many clients do not retry at exactly the same instant. The retry budget limits the total attempts or total time.')),
    section('Do not blindly replay POST', p('A timed-out write may already have succeeded. Even a 401 retry should follow a documented backend contract. For orders or payments, use server-supported idempotency and a stable operation key. The practice product API does not implement an idempotency store, so adding an Idempotency-Key header alone will not prevent duplicates.') + p('Choose one layer to own retries. Combining Axios retry logic, a query library’s retries, and a proxy’s retries can multiply the total attempts.')),
    section('Try it yourself', list('Before coding refresh, write its endpoint contract and revocation rules.', 'In a test backend, expire an access token and send five reads at once; verify one refresh.', 'Make refresh fail and confirm every waiting request settles with an error.', 'Begin logout during refresh and verify that old work cannot restore the access token.')),
  ], sources: [axiosSource, source('Axios: authentication patterns', 'https://github.com/axios/axios/blob/v1.x/docs/pages/advanced/authentication.md')]
});

add({ slug: '16-files-concurrency', title: 'Files and parallel requests', group: 'Advanced patterns', minutes: 13,
  description: 'Upload FormData, download blobs, and coordinate independent HTTP work.',
  sections: [
    section('Why files and parallel work need special handling', p('A JSON body is convenient for fields such as a name or price. A file also contains bytes and metadata, so a multipart form is a common upload format. A download may return binary data instead of JSON. Axios lets you choose the request body and expected response type for those jobs.') + table(['Term', 'Simple meaning', 'When you use it'], [
      ['FormData', 'A container for form fields and files.', 'Send a selected avatar and related fields to an upload endpoint.'],
      ['Multipart boundary', 'A separator between parts of a multipart body.', 'The browser adds it while encoding FormData.'],
      ['Blob', 'A browser object holding binary data.', 'Save a PDF or image response.'],
      ['Concurrent requests', 'Several requests can be in progress at the same time.', 'Load independent dashboard sections without waiting for each in turn.'],
    ])),
    section('Upload a browser File', p('The following file routes are example contracts; the practice API does not implement them. Add backend multipart handling and file validation before running an upload.') + c`async function uploadAvatar(file: File) {
  const form = new FormData();
  form.append('avatar', file);

  const { data } = await api.post('/files/avatar', form, {
    onUploadProgress: (event) => {
      if (event.total) {
        const percent = Math.round(event.loaded * 100 / event.total);
        console.log('Uploaded:', percent + '%');
      }
    },
  });
  return data;
}` + p('For browser FormData, leave Content-Type unset so the runtime adds the multipart boundary. The server must enforce size limits, verify file content, choose safe storage names, and check authorization. Progress reaching 100% means the upload bytes were sent; server processing may still be running.')),
    section('Download a browser blob', c`async function downloadReport() {
  const { data: blob } = await api.get('/reports/monthly', {
    responseType: 'blob',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'report.pdf';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}` + p('This runs in the browser, not in SSR code. Be careful when downloading huge files into memory. A direct authorized download URL or a streaming route may be more suitable. With cross-origin requests, reading a response header such as Content-Disposition requires the backend to expose it through CORS.')),
    section('Run independent reads together', p('Suppose products take 300 ms to load and the account takes 200 ms. Starting the account request after products would take roughly 500 ms. Starting independent reads together can finish closer to the slower request’s time, plus overhead. Promise.all coordinates the Promises; Axios sends each request.') + c`const [productsResponse, meResponse] = await Promise.all([
  api.get('/products'),
  api.get('/me'),
]);

const products = productsResponse.data;
const user = meResponse.data.user;` + p('Promise.all rejects when one input rejects. It does not automatically cancel the other HTTP requests. Start independent work together, but keep dependent work sequential, such as login before an authenticated call.')),
    section('Allow partial success', c`const results = await Promise.allSettled([
  api.get('/products'),
  api.get('/me'),
]);

for (const result of results) {
  if (result.status === 'fulfilled') console.log(result.value.data);
  else console.log('One section failed');
}` + p('Use allSettled when one dashboard section can still be useful if another fails. Inspect every result. For hundreds of requests, use a bounded queue rather than starting them all at once.')),
    section('Try it yourself', list('Request products and the current user in parallel.', 'Log out and compare Promise.all with Promise.allSettled.', 'Design an upload endpoint’s size and authorization rules before adding the frontend.')),
  ], sources: [axiosSource, source('Axios: multipart forms', 'https://github.com/axios/axios/blob/v1.x/docs/pages/advanced/multipart-form-data-format.md')]
});

add({ slug: '17-query-cache', title: 'Axios with TanStack Query', group: 'Advanced patterns', minutes: 15,
  description: 'Let Axios handle HTTP and let a query library manage server data in the UI.',
  sections: [
    section('Why a UI might need a data cache', p('Imagine opening a product page, switching away, and returning a moment later. You may want to show the last product list immediately while deciding whether to check for newer data. After editing a product, you want the UI to refresh the affected list. A query library helps coordinate this server data across components.') + p('The cache is a local record of earlier results. It can improve the UI, but the backend remains the authority for current data and permissions. Axios makes each HTTP call; the query layer decides when to reuse a result or ask again.') + table(['Term', 'Simple meaning'], [
      ['Query', 'A read operation identified by a key, such as a product list with a search filter.'],
      ['Query key', 'The cache identity for that particular result. Different filters need different identities.'],
      ['Fresh', 'Within the time window in which the query considers the result current.'],
      ['Stale', 'Eligible to be checked again when the query library’s refetch rules apply; not necessarily incorrect.'],
      ['Mutation', 'An operation that changes backend data, such as creating a product.'],
      ['Invalidation', 'Mark matching cached data as needing a freshness check. Active matching queries can refetch.'],
    ])),
    section('Two tools with different jobs', p('Axios sends the HTTP request. TanStack Query tracks loading, failure, cached results, and refetching. TanStack Start is a full-stack framework; using it does not automatically add Query caching. This chapter is optional for either frontend.') + c`npm install @tanstack/react-query` + p('The code uses the React Query v5-style object API. It assumes the authenticated direct browser client from chapter 08. For a BFF, call a fixed same-origin read route or a Start server function instead.')),
    section('Provide a query client', c`// A client-side provider component, for example src/components/query-provider.tsx
'use client';

import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}` + p('Wrap the UI that uses Query hooks in this provider. The <code>use client</code> directive marks a Next.js client boundary; Start does not need that directive. Never keep one shared server QueryClient with every user’s personal data. Use a request-scoped server client when adding SSR prefetching. Full hydration setup is outside this HTTP guide.')),
    section('Pass cancellation through to Axios', c`import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Product } from '../api/products';

export function useProducts(q: string) {
  return useQuery({
    queryKey: ['products', { q }],
    queryFn: async ({ signal }) => {
      const { data } = await api.get<Product[]>('/products', {
        params: { q }, signal,
      });
      return data;
    },
    staleTime: 30_000,
    retry: (failureCount, error) => {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      if (status && status >= 400 && status < 500) return false;
      return failureCount < 1;
    },
  });
}` + p('Include every filter that changes the result in the query key. Return the data rather than the whole AxiosResponse. staleTime controls how long data is considered fresh; it is not a security boundary or a guarantee that requests never happen.')),
    section('Invalidate after a successful write', c`import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createProduct } from '../api/products';

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProduct,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}` + p('Call the mutation from a user action. Do not automatically retry a duplicate-sensitive write. For optimistic updates, plan how to roll back a failed change and reconcile the server’s final result.')),
    section('Do not show one user another user’s cache', p('For user-specific results, include the user or tenant identity in the cache key when needed, and clear private cache entries when changing accounts. After logout, stop in-flight user work, clear auth state, and clear user-specific Query data. If this QueryClient contains only session data, <code>queryClient.clear()</code> is a simple option.') + p('Refresh coordination from chapter 15 and Query retries should follow one deliberate policy. A failed refresh must not trigger an endless cycle of automatic query retries.')),
    section('Try it yourself', list('Filter products and inspect how distinct query keys keep distinct results.', 'Create a product and confirm list invalidation updates the UI.', 'Change users or log out and confirm old personal data is gone.')),
  ], sources: [source('Query: quick start', 'https://tanstack.com/query/latest/docs/framework/react/quick-start'), source('Query: cancellation', 'https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation'), source('Query: SSR', 'https://tanstack.com/query/latest/docs/framework/react/guides/ssr'), source('Query: invalidation', 'https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation')]
});

add({ slug: '18-production-debugging', title: 'Debug and prepare for production', group: 'Practice & reference', minutes: 15,
  description: 'Check the real browser flow, isolate failures, and keep server credentials private.',
  sections: [
    section('Use the right tool for the problem', table(['Symptom', 'Inspect first'], [
      ['404', 'API baseURL, path, route prefix, and HTTP method.'],
      ['401', 'Actual Cookie or Authorization header, token expiry, issuer, audience, and signing key.'],
      ['403', 'Origin guard, CSRF validation, and resource permissions.'],
      ['Browser Network Error', 'Console CORS message, preflight, HTTPS/mixed-content errors, and API reachability.'],
      ['Works on the server, fails in browser', 'CORS and browser cookie rules.'],
      ['Works after client login, fails on SSR', 'Which host owns the cookie and which cookies reach the frontend server.'],
      ['Works locally, fails after deploy', 'Public build-time URL, HTTPS, cookie scope, proxy headers, and environment values.'],
    ])),
    section('Verify the flows end to end', list('Public GET: products appear with the expected response shape.', 'Invalid login: show a safe error and store no valid session.', 'Cookie login: Set-Cookie is accepted; /me succeeds; reload restores user data.', 'Bearer login: Authorization is sent; a full reload behaves according to your storage choice.', 'BFF login: token is absent from browser-readable JSON; direct URL navigation and client navigation both work.', 'Expiry: final 401 settles cleanly; no infinite refresh loop.', 'Logout: cookies, UI state, route data, and private caches are cleared.', 'Two users: concurrent server requests never exchange credentials or cached personal data.')),
    section('Test browser rules in a browser', p('A Node.js or command-line request is good for checking the backend contract. It does not enforce browser CORS, cookie-site policy, or HttpOnly visibility. Use DevTools to examine preflight, Set-Cookie, cookie storage, and the next authenticated request. Test your real production-like hostnames and HTTPS setup as well as localhost.')),
    section('Keep the server boundary under control', list('Use trusted fixed API destinations and reject user-supplied upstream URLs to reduce SSRF risk.', 'Forward only required credentials; do not copy every incoming header.', 'Do not send the JWT signing key to Next.js client code or Start browser bundles.', 'Keep user credentials scoped to one server request.', 'Use HTTPS and correct cookie settings for the actual deployment.', 'Keep personal responses out of shared/CDN caches.', 'Set timeouts, request-size limits, and backend rate limits.')),
    section('Know the advanced transport options', p('Axios has environment-specific adapters. Options such as Node redirect control, agents, proxies, streaming, and decompression do not behave like browser-only cookie and progress options. Do not paste server-only configuration into a browser client and assume it works.') + p('The BFF examples use <code>maxRedirects: 0</code> on the Node server to keep authenticated upstream calls on their fixed route. If your backend requires redirects, review destinations and credential handling explicitly. Browser redirects are managed by the browser.')),
    section('Record installed versions', c`npm ls axios express next @tanstack/react-start @tanstack/react-query` + p('Run this in the relevant project; it is normal for packages from the other frontend to be absent. Commit the package lockfile. The guide was researched on 9 December 2026 using Context7’s current available documentation. Retrieved branches include Axios v1.x, Next.js current docs, and Start latest docs; this is not a claim that every upstream example matches every older installed release.')),
    section('Try it yourself', list('Write a reproduction with one failed request and its execution environment.', 'Test two concurrent logged-in users against SSR routes.', 'Review logs and confirm tokens, passwords, and cookies are redacted.')),
  ], sources: [axiosSource, nextCookies, startFns, source('Express: production security', 'https://expressjs.com/en/advanced/best-practice-security/')]
});

add({ slug: '19-practice-reference', title: 'Practice plan and quick reference', group: 'Practice & reference', minutes: 10,
  description: 'Build confidence in stages and keep the everyday request patterns close.',
  sections: [
    section('Build this in five stages', table(['Stage', 'Build', 'You are done when…'], [
      ['1 · Basic HTTP', 'A product list and search.', 'You can explain params, response.data, and failed requests.'],
      ['2 · Authenticated writes', 'Cookie login and product CRUD.', 'You can reload, restore /me, handle expiry, and log out.'],
      ['3 · Compare token transport', 'Repeat with an in-memory bearer token.', 'You understand why reloading clears that session.'],
      ['4 · Framework server boundary', 'Choose Next.js or Start and implement the BFF chapter.', 'Direct URL loads and client navigation both show the correct user.'],
      ['5 · Advanced behavior', 'Cancellation, cache invalidation, then a designed refresh extension.', 'Errors settle, retries are bounded, and accounts remain isolated.'],
    ])),
    section('Everyday Axios patterns', c`// Read
const { data } = await api.get('/products');

// Query string
await api.get('/products', { params: { q: 'pen' } });

// JSON body
await api.post('/products', { name: 'Pen', price: 20 });

// Request-specific header
await api.get('/me', { headers: { Authorization: 'Bearer ' + token } });

// Cancel
const controller = new AbortController();
await api.get('/products', { signal: controller.signal });
// Call controller.abort() from the owning UI's cancellation/cleanup path.`),
    section('Choose your authentication path', table(['Backend behavior / product need', 'Start here'], [
      ['Backend sets a cookie; browser-only authenticated calls are enough.', '<a href="08-cookie-auth.html">Chapter 08: cookie client</a>.'],
      ['Backend returns a token; temporary browser memory is acceptable.', '<a href="09-response-token.html">Chapter 09: bearer client</a>.'],
      ['Need authenticated SSR and tokens outside page JavaScript.', '<a href="12-nextjs-bff.html">Chapter 12: Next.js BFF</a> or <a href="13-tanstack-start.html">chapter 13: Start BFF</a>.'],
      ['Need automatic renewal.', 'Design backend refresh sessions first, then <a href="15-refresh-retry.html">chapter 15</a>.'],
    ])),
    section('Answer these without looking', list('Why does POST take data as its second argument while GET takes config?', 'Why can a browser use an API cookie that a Server Component cannot see?', 'Why does withCredentials not create a Node.js cookie jar?', 'Why does HttpOnly not replace CSRF protection?', 'Why must a server not store one user’s token in global defaults?', 'Why might a timed-out POST have already succeeded?', 'Why does a JSON token not become an HttpOnly cookie automatically?', 'What stops one user from reading another user’s records?')),
    section('Suggested answers', p('POST has a body argument; GET uses configuration for query parameters and headers. Cookie delivery follows host and browser rules. A server Axios call has no browser cookie store. HttpOnly blocks direct cookie reading, while CSRF concerns automatic authenticated requests. Server globals can be shared across concurrent users. An interrupted response does not undo server work. Only an HTTP server response can set HttpOnly. Finally, the backend must enforce resource permissions for the authenticated identity.')),
  ], sources: [axiosSource]
});

add({ slug: '20-sources', title: 'Sources and guide scope', group: 'Practice & reference', minutes: 5,
  description: 'See what was checked, what is runnable, and how to keep the guide current.',
  sections: [
    section('Research record', p('Researched on <strong>9 December 2026</strong>. Context7 was used to resolve and query Axios, Express, Next.js, TanStack Start, jsonwebtoken, and TanStack Query. Queries focused on individual topics such as cancellation, cookie access, CORS, server functions, refresh, and Query integration. Official web documentation was also checked for browser cookie rules and current Start server-function syntax.') + p('No frontend package versions were supplied. Examples follow the current documentation returned by Context7 rather than claiming compatibility with every version. Check your installed package types and release notes when adapting to an older project.')),
    section('Primary documentation', list(
      '<a href="https://github.com/axios/axios/blob/v1.x/README.md">Axios v1.x README and API reference</a>',
      '<a href="https://github.com/axios/axios/tree/v1.x/docs/pages/advanced">Axios advanced documentation</a>',
      '<a href="https://expressjs.com/en/5x/api/">Express 5 API</a> and <a href="https://expressjs.com/en/resources/middleware/cors/">CORS middleware</a>',
      '<a href="https://expressjs.com/en/resources/middleware/cookie-parser/">cookie-parser</a> and <a href="https://github.com/auth0/node-jsonwebtoken#readme">jsonwebtoken</a>',
      '<a href="https://nextjs.org/docs/app/api-reference/functions/cookies">Next.js cookies</a> and <a href="https://nextjs.org/docs/app/guides/backend-for-frontend">BFF guide</a>',
      '<a href="https://tanstack.com/start/latest/docs/framework/react/guide/server-functions">Start server functions</a> and <a href="https://tanstack.com/start/latest/docs/framework/react/guide/authentication-server-primitives">authentication primitives</a>',
      '<a href="https://tanstack.com/query/latest/docs/framework/react/overview">TanStack Query React guide</a>',
      '<a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie">MDN Set-Cookie</a> and <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS">CORS</a>'
    ) + p('Each chapter links its relevant references at the bottom. The explanations and application code are written for this guide; upstream snippets were used to check API behavior.')),
    section('Verified local example versions', p('The practice API and runnable interceptor example passed 24 integration checks with <strong>Express 5.3.0</strong>, <strong>cors 2.8.6</strong>, <strong>cookie-parser 1.4.7</strong>, <strong>jsonwebtoken 9.0.3</strong>, and the client’s <strong>Axios 1.22.0</strong>. The included lockfiles record those installations. The Next.js and Start integration snippets were checked against documentation, not compiled inside scaffolded frontend apps.')),
    section('What runs as supplied', table(['Artifact', 'Status'], [
      ['This documentation site', 'Static HTML, CSS, and JavaScript; open index.html directly. No build step needed to read.'],
      ['Express practice API', 'Runnable after npm install and setting its environment variables.'],
      ['first-request.mjs', 'Runnable after installing Axios in the examples folder and starting Express.'],
      ['interceptors.mjs', 'Runnable request/response interceptor example with success and error output.'],
      ['Next.js / Start snippets', 'Integration examples for your existing frontend app; no scaffolded frontend is included.'],
      ['Refresh and file endpoints', 'Extension contracts. Not implemented in the practice API.'],
    ])),
    section('Reading local files', p('Open <code>index.html</code> directly to read the complete guide. Navigation, full-text search, and code examples use local files and need no internet connection. Official source links open external websites. Browser storage rules for file URLs vary, so saved themes and progress may not carry across chapter files in every browser. A localhost static server gives them a consistent origin.')),
    section('Edit or regenerate the guide', p('Chapter content lives in <code>src/chapters.mjs</code>. Shared appearance and behavior live in <code>assets/styles.css</code> and <code>assets/app.js</code>. Run the dependency-free build script after editing chapter content or the page shell.') + c`node _docs/build.mjs
node _docs/check.mjs` + p('The build recreates index.html, chapter pages, and the search data. The check verifies local links and anchors. Neither command contacts the internet or updates research automatically. Re-check the sources and update the research date when changing version-sensitive examples.')),
  ], sources: [axiosSource, nextCookies, startFns]
});
