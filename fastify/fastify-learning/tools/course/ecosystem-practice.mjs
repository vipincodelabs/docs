import { p, code, s, table, note, exercise, sources } from './helpers.mjs';

export const ecosystemPractice = {
  slug: 'ecosystem-practice', short: 'Ecosystem · Hands-on',
  edition: 'Fastify 5 · Plugin labs · Reviewed 13 November 2026',
  label: 'ECOSYSTEM / LEARN BY TRYING',
  title: 'Forms, files and public pages.',
  description: 'Three small plugin lessons in simple words. Learn when to use each plugin, run a request, and check the result.',
  sections: [
    s('setup', 'Make a small practice project',
      p('A plugin adds a feature to Fastify. You already use plugins for cookies, security headers and API docs. These lessons add three features that were only mentioned or linked in the earlier course. Each server below is a complete file; run one at a time and stop it with Ctrl+C before starting another.') +
      code(`mkdir fastify-plugin-lab
cd fastify-plugin-lab
npm.cmd init -y
npm.cmd pkg set type=module
npm.cmd install fastify@5 @fastify/formbody@8 @fastify/static@10 @fastify/multipart@10 json-schema-to-ts
npm.cmd install -D typescript tsx @types/node
mkdir public
'Hello from a public file' | Set-Content public/hello.txt`, 'PowerShell · separate practice folder') +
      p('Save the following examples in this new folder. Run TypeScript with node --import tsx; it runs the file but does not typecheck it. The plugin majors above target Fastify 5. Keep package-lock.json. The existing MongoDB application does not need any new dependency for these lessons.') +
      table(['Input or job', 'What handles it?'], [
        ['JSON: { "name": "Maya" }', 'Fastify already parses JSON.'],
        ['Form text: name=Maya', '@fastify/formbody parses URL-encoded fields.'],
        ['A file sent from a form or HTTP client', '@fastify/multipart reads file parts.'],
        ['A browser asks for /public/hello.txt', '@fastify/static serves a file you chose to make public.'],
      ])),
    s('formbody', 'Read a normal HTML form',
      p('Use formbody when the sender uses application/x-www-form-urlencoded. It turns encoded text into request.body. Your JSON Schema still checks which fields are allowed. Parsing means reading the format; validation means checking the values.') +
      code(`import Fastify from 'fastify';
import formbody from '@fastify/formbody';
import type { FromSchema } from 'json-schema-to-ts';

const body = {
  type: 'object', additionalProperties: false, required: ['name'],
  properties: { name: { type: 'string', minLength: 1, maxLength: 80 } },
} as const;
const app = Fastify({ ajv: { customOptions: { removeAdditional: false } } });
await app.register(formbody);
app.post<{ Body: FromSchema<typeof body> }>('/greet', {
  schema: { body },
}, async (request, reply) => {
  const name = request.body.name.trim();
  if (!name) return reply.code(400).send({ error: 'Name cannot be blank' });
  return { message: 'Hello, ' + name };
});
await app.listen({ host: '127.0.0.1', port: 3001 });`, 'form.ts · complete teaching server') +
      code(`node --import tsx form.ts
# In another terminal, in the same folder:
curl.exe -i -X POST http://127.0.0.1:3001/greet -H "Content-Type: application/x-www-form-urlencoded" --data "name=Maya"`, 'PowerShell · run and try') +
      p('Expect 200 and <code>{"message":"Hello, Maya"}</code>. Send name= with an empty value: expect 400. Add &amp;role=admin: expect 400 because extra fields are rejected. Without the plugin, this content type is unsupported (415). Nested names such as user[name] are not automatically nested objects in the default parser.') +
      exercise('Do you need formbody for a client that sends application/json?', 'No. Fastify already parses JSON. Choose the parser from the Content-Type, not from whether the sender is a browser.') +
      sources([['Formbody usage and Fastify compatibility', 'https://github.com/fastify/fastify-formbody']])),
    s('multipart', 'Receive one small file',
      p('Use multipart when a request carries a file. A multipart request has separate parts, such as a file and text fields. This lesson accepts one file, counts its bytes and discards it. It does not save an attachment or claim the file is safe.') +
      code(`import Fastify from 'fastify';
import multipart from '@fastify/multipart';

const app = Fastify();
await app.register(multipart, {
  limits: { fileSize: 100 * 1024, files: 1, fields: 0, parts: 1 },
});
app.post('/inspect-upload', async (request, reply) => {
  if (!request.isMultipart()) {
    return reply.code(415).send({ error: 'Send multipart/form-data' });
  }
  try {
    let bytes: number | undefined;
    for await (const part of request.parts()) {
      if (part.type === 'file') {
        const buffer = await part.toBuffer();
        bytes = buffer.length;
      }
    }
    if (bytes === undefined) {
      return reply.code(400).send({ error: 'Send one file' });
    }
    return { bytes };
  } catch (error) {
    const errors = app.multipartErrors;
    if (error instanceof errors.RequestFileTooLargeError ||
        error instanceof errors.FilesLimitError ||
        error instanceof errors.FieldsLimitError ||
        error instanceof errors.PartsLimitError) {
      return reply.code(413).send({ error: 'Upload limit exceeded' });
    }
    throw error;
  }
});
await app.listen({ host: '127.0.0.1', port: 3001 });`, 'upload.ts · complete teaching server') +
      code(`node --import tsx upload.ts
# Another terminal:
curl.exe -i -F "file=@public/hello.txt" http://127.0.0.1:3001/inspect-upload
# Make a file larger than the 100 KiB limit:
node -e "require('node:fs').writeFileSync('large.txt', 'x'.repeat(102401))"
curl.exe -i -F "file=@large.txt" http://127.0.0.1:3001/inspect-upload`, 'PowerShell · small and oversized uploads') +
      p('The small file returns 200 with its byte count; the large file returns 413. Let curl create the multipart Content-Type and its boundary. Do not manually set that header. The loop consumes every accepted part and detects extra parts before reporting success.') +
      note('Memory and storage', 'toBuffer keeps the entire file in memory, so this lesson uses a small limit. For larger files, stream to controlled storage, handle truncation and clean up failed writes. Never use the sender’s filename as a trusted storage path. A claimed MIME type or .png extension does not prove the file content. Keep private uploads outside the public static folder.') +
      exercise('Does Fastify’s JSON bodyLimit replace multipart fileSize?', 'No. Set multipart limits for file bytes and part counts. Also consume or deliberately discard each file stream; an unread stream can stop multipart processing from finishing.') +
      sources([['Multipart usage, limits and stream handling', 'https://github.com/fastify/fastify-multipart']])),
    s('static', 'Serve a file that everyone may read',
      p('Use static for public images, CSS, HTML or downloads. root is a folder on your computer. prefix is the URL path that points to it. Here public/hello.txt becomes /public/hello.txt.') +
      code(`import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { fileURLToPath } from 'node:url';

const app = Fastify();
await app.register(fastifyStatic, {
  root: fileURLToPath(new URL('./public/', import.meta.url)),
  prefix: '/public/',
});
await app.listen({ host: '127.0.0.1', port: 3001 });`, 'static.ts · complete teaching server') +
      code(`node --import tsx static.ts
# Another terminal:
curl.exe -i http://127.0.0.1:3001/public/hello.txt
curl.exe -i http://127.0.0.1:3001/public/missing.txt`, 'PowerShell · existing and missing files') +
      p('Expect 200 and your text for hello.txt, then 404 for missing.txt. The root path is absolute and based on this file’s location, so it does not depend on the terminal’s current directory. In a compiled app, copy the public folder to the location your emitted code expects, or configure an explicit asset path.') +
      note('Choose the public folder carefully', 'Only put files there that every caller may read. Never point root at your repository, .env directory, or private upload storage. A static file route does not enforce who owns an attachment; private downloads need an authorization check before sending a file.') +
      exercise('Why does GET /hello.txt return 404 in this example?', 'The configured prefix is /public/. The URL must include it. The filesystem root and URL prefix are different things.') +
      sources([['Static usage, root, prefix and compatibility', 'https://github.com/fastify/fastify-static']])),
    s('next', 'Bring one feature back to your app',
      p('First make the request work in the lab. Then add only the plugin your actual feature needs to buildApp, before routes that use it. Keep the HTTP parsing and reply in the route. Put business rules in the service and persistence in the repository. Use app.inject to check valid input, invalid input and the failure limit you chose.') +
      p('For Task Desk these are optional exercises after the core project. A real attachment feature needs a migration, storage ownership, cleanup and authorized downloads. Counting bytes in this lab does not implement those requirements. Return to the <a href="ecosystem.html#coverage">coverage map</a> to choose another topic.')),
  ],
};
