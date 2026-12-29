# Docker Lab

Open `index.html` in your browser. The guide needs no install or web server to read.

The 20 linked lessons use simple English and explain command parts, expected results, and practice tasks. They cover Docker basics, images, files, networking, settings, a Next.js + Express project, publishing images, a Linux server with HTTPS, operations, updates, rollback, and backups.

`project.html` lists the runnable source files in `examples/next-express`. `commands.html` links every lesson command example to its full explanation. Every lesson links back to the main table of contents and to adjacent lessons.

Use a Linux Bash terminal for examples. Windows PowerShell, container-shell, and remote-server examples have clear labels. For the local app, install Docker using the route appropriate to your existing Linux setup. Hosting needs your own Linux server, registry account, DNS, and domain; the guide does not deploy anything automatically.

## Maintain the docs

Content lives in `tools/course.mjs`; templates live in `tools/build.mjs`. `node tools/build.mjs` regenerates the HTML pages. Node is only needed for editing/building the docs, not reading them. Styles and small search/copy enhancements are in `assets/`.

The checked example uses Node 24, Next.js 16.5.1, React 19.3.1, and Express 5.3.0. Package lock files are included. Container base tags can move; plan regular rebuilds, test dependency updates, retain release tags, and record tested digests for exact releases.

## Verification

`node tools/check-site.mjs` checks page links, anchors, lesson navigation, and explanation counts. It makes no network calls.

For application verification, install each app's locked dependencies with `npm ci` in its folder, then run `npm run build` in `examples/next-express/frontend`. The install command reads the lock file; the build command creates the production Next.js output. From this Docker docs folder, `node tools/verify-app.mjs` starts temporary local application processes, verifies the production page/assets, full API path, outage response, and recovery, then stops those processes. It does not require Docker and does not replace a Docker image-build test.

The initial checks passed for the production Next.js build and native application integration. Compose files can be validated without a running engine using `docker compose config --quiet` (see the environment setup in lessons 12 and 16). The local Docker engine was unavailable during authoring, so container builds, container health behaviour, public TLS, and deployment were not run on this PC or a real server.

Prepared on 7 December 2026. Each lesson links to relevant official sources.
