# Next.js + Express Docker example

Read `../../index.html` for the full course. The Docker guide's `project.html` lists all project files.

This sample has a Next.js frontend, an Express backend, and a fixed server-side API route connecting them. The browser requests `/api/message` from Next.js. Next.js reads its runtime `API_URL` and calls Express. The Docker hostname stays on the server side. No database, authentication, or uploads are included.

## Local use

Use a Linux terminal in this folder with a working Linux-container engine and current Compose plugin. No host Node installation is needed for the Docker workflow.

1. Run `docker compose config --quiet` to validate the local configuration without printing all resolved values.
2. Run `docker compose up -d --build --wait --wait-timeout 180` to build images, start the two services in the background, and wait for health. The timeout limits readiness waiting, not the image build.
3. Open `http://127.0.0.1:3000` and press **Ask Express**. Or run `curl --fail http://127.0.0.1:3000/api/message` to print the JSON; `--fail` reports an HTTP error as a command failure.
4. Run `docker compose logs --tail 30 frontend backend` to read recent messages from each service.
5. Run `docker compose down` to stop and remove this local stack and network. Images and source remain.

Optional `.env` defaults are shown in `.env.example`. Compose has usable defaults without copying that file. Only the frontend host port is published, on loopback. Do not use a Windows-built `node_modules` folder inside Linux; image builds install their own packages from the included lock files.

The Dockerfiles use non-root runtime users and Node-based health probes. The frontend image uses Next.js standalone output. The health route checks frontend liveness; `/api/message` checks the complete app path. Health status by itself does not restart a running container.

## Public hosting

Follow lessons 14–16 for the complete procedure. Publish versioned app images for your server platform, prepare a supported Linux server, and point a real domain at it. In the server deployment folder, use `compose.production.yaml` **by itself**, not merged with `compose.yaml`. Its only public ports are Caddy's 80 and 443. Use `Caddyfile` and a protected `.env.production` copied from `.env.production.example`, with real namespace, tag, and domain values.

Every server Compose command needs `--env-file .env.production -f compose.production.yaml`. These options select the server variables and the complete production file. Validate, pull, start, and test real public HTTPS as explained in lesson 16. Only a real external request proves DNS, TLS, proxying, and both apps work together.

Keep the Caddy data volume across recreation, retain old release images, and protect off-host backups. A single-server update can interrupt requests. Rollback and database migrations need their own plan. This is a learning sample, not a promise of high availability.
