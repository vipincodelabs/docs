import { p, code, s, file, table, note, exercise, sources, F, ul } from './helpers.mjs';
const integrationSections = [
    s('auth', 'Authentication and authorization are separate checks',
      p('Authentication establishes who a caller is. Authorization decides which action that identity may perform on a particular resource. A valid JWT does not mean its owner may edit every product. Common choices are @fastify/jwt for token verification and @fastify/secure-session or @fastify/session for sessions. These plugins do not supply your complete user system.') +
      code(`// Conceptual pattern after installing/configuring @fastify/jwt.
app.get('/private-profile', {
  onRequest: async request => { await request.jwtVerify(); }
}, async request => ({ user: request.user }));`, 'Pattern · requires JWT registration and typed claims') +
      ul(['Check token signature, issuer, audience, expiry and allowed algorithms through the chosen verifier.', 'Hash passwords with a suitable password hashing library; never store plaintext passwords.', 'Derive ownership from the verified identity. Never trust a body ownerId as authorization.', 'For multi-user products, include ownerId in every read/update/delete database predicate.', 'For cookie sessions, address CSRF; for tokens, design expiry, revocation and refresh behavior.']) +
      note('Starter scope', 'The runnable product API has no users or authentication. It binds locally by default. The production guide identifies the missing controls before exposing it publicly; the folder layout alone does not make it production ready.') + sources([['JWT plugin', 'https://github.com/fastify/fastify-jwt'], ['Secure sessions', 'https://github.com/fastify/fastify-secure-session']])),
    s('openapi', 'OpenAPI, uploads, and plugin selection',
      p('Register @fastify/swagger before the routes it should discover. It generates an OpenAPI description from route schemas. @fastify/swagger-ui serves an interactive browser for that description. The starter exposes /reference in development, while the generated specification is available through app.swagger() in code.') +
      p('Uploads need @fastify/multipart. Stream files to controlled storage, set part/file size limits, reject unexpected types, and never use an uploaded filename as a trusted filesystem path. A JSON body limit does not replace multipart limits. For URL-encoded forms, register @fastify/formbody. The ecosystem guide explains which integrations are core-maintained and which are community maintained.') +
      sources([['Swagger registration and compatibility', 'https://github.com/fastify/fastify-swagger'], ['Multipart', 'https://github.com/fastify/fastify-multipart'], ['Form bodies', 'https://github.com/fastify/fastify-formbody']])),
];

export const ecosystemConcepts = {
  slug: 'ecosystem-concepts', short: 'Cookies, identity and OpenAPI',
  label: 'OPTIONAL INTEGRATIONS / CONCEPTS', title: 'Add an integration for a reason.',
  description: 'Study cookies, authentication versus authorization, and OpenAPI separately from the core request lifecycle. Patterns identify the setup they require.',
  sections: [
    s('cookies', 'Cookies and browser behavior',
      code(`import cookie from '@fastify/cookie';
await app.register(cookie);

app.post('/preferences', async (_request, reply) => {
  return reply.setCookie('theme', 'dark', {
    path: '/', httpOnly: true, sameSite: 'lax',
    secure: false, // local HTTP exercise; use true with production HTTPS
    maxAge: 60 * 60 * 24
  }).send({ saved: true });
});
app.get('/preferences', async request => ({
  theme: request.cookies.theme ?? 'light'
}));
app.delete('/preferences', async (_request, reply) => {
  return reply.clearCookie('theme', { path: '/' }).code(204).send();
});`) +
      p('The browser stores Set-Cookie and sends matching cookies on later requests. <code>httpOnly</code> blocks JavaScript access, <code>secure</code> restricts transport to HTTPS, and <code>sameSite</code> influences cross-site delivery. Clear a cookie with the same path/domain settings used to set it. A signed cookie can detect tampering; signing does not encrypt its content.') +
      p('CORS controls whether browser scripts can read cross-origin responses. It is not authentication and does not prevent non-browser clients from calling the server. Cookie-authenticated writes need a CSRF design. For cross-origin cookies, browser fetch must use credentials and the server must allow the exact origin and credentials; SameSite=None cookies also require Secure.') +
      sources([['@fastify/cookie options and signing', 'https://github.com/fastify/fastify-cookie']])),
    ...integrationSections,
  ],
};
