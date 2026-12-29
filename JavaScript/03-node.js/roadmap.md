# Node.js Roadmap – From Prerequisites to Mastery

> **Goal:** master Node.js for backend development.
> **You already know:** JavaScript (Basics + OOP docs) and Git, so Git is not in this list.
>
> **How to use this file:** go stage by stage. Each stage has **topics**, **practice tasks**
> and a **"you're ready when"** checklist. Tick the boxes `[x]` as you go.

```
Stage 1: Linux & Command Line   ─┐
Stage 2: How the Web Works       ├─ BEFORE Node.js   (~3–4 weeks)
                                 ─┘
Stage 3: Node.js Core            ─┐
Stage 4: Express & REST APIs      │
Stage 5: Databases                ├─ WITH Node.js
Stage 6: Auth & Security          │
Stage 7: TypeScript & Testing    ─┘
Stage 8: Docker & Deployment     ─┐
Stage 9: Operating System Basics  ├─ MASTERING Node.js
Stage 10: Advanced Node & System Design ─┘
```

---

# Part A – Before Node.js

## Stage 1 – Linux and the Command Line

**Why:** most Node.js servers run on Linux, and you'll use the terminal every day.

**Setup first:** you're on Windows, so install **WSL 2 with Ubuntu** (`wsl --install` in an admin PowerShell) and do all of this stage inside it.

### Topics
1. What a shell is (bash, zsh) and how the terminal works
2. The Linux file system: `/`, `/home`, `/etc`, `/var`, `/usr`, absolute vs relative paths
3. Moving around: `pwd`, `cd`, `ls -la`
4. Working with files: `touch`, `mkdir -p`, `cp`, `mv`, `rm -r`, `cat`, `less`, `head`, `tail -f`
5. Searching: `grep`, `find`, `which`
6. Editing files in the terminal: `nano` (and basic `vim`: insert, save, quit)
7. Users and permissions: `chmod`, `chown`, `sudo`, what `rwx` and `755` mean
8. Processes: `ps`, `top`/`htop`, `kill`, foreground and background jobs (`&`, `Ctrl+Z`, `fg`)
9. Environment variables: `export`, `env`, `PATH`, `.bashrc`
10. Pipes and redirects: `|`, `>`, `>>`, `2>`, `&&`
11. Installing software: `apt` (and `nvm` to install Node.js later)
12. Networking commands: `curl`, `ping`, `ss -tulpn` / `lsof -i` (which program uses which port)
13. SSH: connecting to a server, SSH keys, `scp`
14. Basic shell scripts: variables, `if`, loops, running a `.sh` file

### Practice tasks
- [ ] Build a small folder tree for a fake project using only the terminal
- [ ] Find every `.js` file in a folder that contains the word `TODO`
- [ ] Watch a log file live with `tail -f` while another terminal writes to it
- [ ] Start a long process, send it to the background, find its PID and kill it
- [ ] Add a custom folder to your `PATH` and run your own script from anywhere
- [ ] Write a shell script that backs up a folder into a dated `.tar.gz` file

### You're ready when
- [ ] You can work for a full day in the terminal without opening File Explorer
- [ ] You can explain what `chmod 755 script.sh` does
- [ ] You can find which process is using port 3000 and stop it

---

## Stage 2 – How the Web Works (Networking Basics)

**Why:** Node.js is mostly used to build servers. You need to know what happens between a browser and a server.

### Topics
1. Client and server: who asks, who answers
2. IP addresses, ports and `localhost` (`127.0.0.1`)
3. DNS: how `google.com` becomes an IP address
4. TCP vs UDP (the simple version: reliable vs fast)
5. What happens when you type a URL and press Enter (step by step)
6. HTTP in depth
   - Request and response structure (start line, headers, body)
   - Methods: GET, POST, PUT, PATCH, DELETE (and which are safe and idempotent)
   - Status codes: 2xx, 3xx, 4xx, 5xx (know 200, 201, 204, 301, 304, 400, 401, 403, 404, 409, 422, 429, 500, 503)
   - Important headers: `Content-Type`, `Authorization`, `Cache-Control`, `Cookie`, `Set-Cookie`
7. Cookies and sessions: how a server "remembers" you
8. HTTPS and TLS: what encryption protects (high level)
9. REST API design: resources, URLs, nouns not verbs, pagination, filtering
10. JSON as the language of APIs
11. CORS: why the browser blocks some requests
12. Other ways to talk to servers (just know they exist): WebSockets, GraphQL, gRPC
13. Tools: **Postman**, `curl`, and the DevTools **Network** tab

### Practice tasks
- [ ] Use `curl -v https://example.com` and explain every line of the output
- [ ] Look up a domain's IP with `nslookup` or `dig`
- [ ] Use a public API (for example JSONPlaceholder) in Postman: GET, POST, PUT, DELETE
- [ ] Open DevTools Network tab on any site and find a request with status 304
- [ ] Design (on paper) the REST URLs for a blog: posts, comments, users

### You're ready when
- [ ] You can explain, step by step, what happens when you open a website
- [ ] You know the difference between 401 and 403, and between PUT and PATCH
- [ ] You can design clean REST URLs for a simple app

---

# Part B – Learning Node.js

## Stage 3 – Node.js Core

### Topics
1. What Node.js is: V8 + libuv + built-in modules
2. Installing Node with `nvm`, LTS versions
3. Running files, the REPL, `node --watch`
4. Modules: CommonJS vs ES Modules in Node (`"type": "module"`)
5. npm in depth: `package.json`, scripts, dependencies vs devDependencies, `package-lock.json`, semantic versioning, `npx`
6. Global objects: `process`, `__dirname` / `import.meta.dirname`, `globalThis`
7. `process`: `argv`, `env`, `exit`, signals
8. The Node.js event loop (its phases) and how it differs from the browser
9. `fs` module: reading and writing files (callback, promise and sync versions)
10. `path` and `os` modules
11. `EventEmitter`
12. Buffers and binary data
13. Streams: readable, writable, transform, `pipeline`
14. Building a server with the raw `http` module (no framework)
15. Error handling: uncaught exceptions, unhandled rejections, graceful shutdown
16. Environment variables and `.env` files (`node --env-file`)
17. Debugging Node with Chrome DevTools (`node --inspect`)

### Practice tasks
- [ ] Build a CLI tool that counts lines, words and characters in a file
- [ ] Copy a 1 GB file using streams and watch memory stay low
- [ ] Build a tiny HTTP server with only the `http` module that serves JSON and HTML
- [ ] Build a file-watcher that logs every change in a folder

## Stage 4 – Express and REST APIs

### Topics
1. Why use a framework (Express, Fastify)
2. Routing and route parameters, query strings
3. Middleware: how it works, writing your own
4. Request body parsing, validation (Zod or Joi)
5. Error-handling middleware
6. Project structure: routes, controllers, services
7. Serving static files and file uploads
8. Logging (pino or morgan)
9. API documentation with OpenAPI / Swagger

### Practice tasks
- [ ] Build a full CRUD REST API for a "Notes" app (in-memory first)
- [ ] Add validation and a central error handler with proper status codes
- [ ] Rewrite one route in Fastify and compare

## Stage 5 – Databases

### Topics
1. **SQL with PostgreSQL** (learn first): tables, keys, relations, joins, indexes, transactions
2. Using SQL from Node: `pg`, then an ORM or query builder (Prisma or Drizzle)
3. Migrations and seeding
4. **MongoDB**: documents, collections, Mongoose; when to choose NoSQL
5. **Redis**: caching, sessions, rate limiting
6. Common problems: N+1 queries, connection pools, pagination

### Practice tasks
- [ ] Move the Notes API to PostgreSQL with users ↔ notes relation
- [ ] Add Redis caching to the slowest endpoint and measure the difference

## Stage 6 – Authentication and Security

### Topics
1. Hashing passwords (bcrypt or argon2) — never store plain passwords
2. Sessions vs JWT, access and refresh tokens
3. OAuth login (Google / GitHub) basics
4. Roles and permissions (authorization)
5. OWASP Top 10 basics: injection, XSS, broken auth
6. CORS, Helmet, rate limiting, input validation
7. Keeping secrets safe (`.env`, never commit secrets)

### Practice tasks
- [ ] Add sign-up, login and logout to the Notes API
- [ ] Make notes private so users can only see their own
- [ ] Add rate limiting to the login route

## Stage 7 – TypeScript and Testing

### Topics
1. TypeScript basics: types, interfaces, generics, `tsconfig.json`
2. TypeScript in Node: `tsx`, Node's built-in type stripping, building with `tsc`
3. Unit tests with Vitest or `node:test`
4. API tests with Supertest
5. Mocking, test databases, test coverage

### Practice tasks
- [ ] Convert the Notes API to TypeScript
- [ ] Reach 80% test coverage on the services layer

---

# Part C – Mastering Node.js

## Stage 8 – Docker and Deployment

### Topics
1. Docker: images, containers, `Dockerfile`, volumes, `docker compose`
2. Running Node + PostgreSQL + Redis with Docker Compose
3. Process managers (PM2) and why containers often replace them
4. Nginx as a reverse proxy, HTTPS with Let's Encrypt
5. Deploying to a VPS and to a platform (Render, Railway, Fly.io)
6. CI/CD with GitHub Actions: lint, test, build, deploy
7. Logs, monitoring and health checks

### Practice tasks
- [ ] Dockerize the Notes API with Compose
- [ ] Deploy it to a Linux VPS behind Nginx with HTTPS
- [ ] Add a GitHub Actions pipeline that runs tests on every push

## Stage 9 – Operating System Basics

**Why:** to understand how Node really works under the hood (libuv, thread pool, memory).

### Topics
1. Processes vs threads
2. CPU-bound vs I/O-bound work
3. Blocking vs non-blocking I/O, how the OS notifies Node (epoll, kqueue, IOCP)
4. libuv and the Node thread pool (`UV_THREADPOOL_SIZE`)
5. Memory: stack, heap, garbage collection in V8
6. File descriptors and system limits (`ulimit`)
7. Signals (`SIGINT`, `SIGTERM`) and graceful shutdown

### Practice tasks
- [ ] Block the event loop with a heavy loop and measure how requests slow down
- [ ] Fix it with `worker_threads`

## Stage 10 – Advanced Node.js and System Design

### Topics
1. Scaling: `cluster`, `worker_threads`, horizontal scaling, load balancers
2. Performance: profiling (`--prof`, clinic.js), finding memory leaks, heap snapshots
3. Real-time apps: WebSockets, Socket.IO, Server-Sent Events
4. Background jobs and queues (BullMQ, RabbitMQ)
5. Caching strategies and CDNs
6. Microservices vs monolith, API gateways
7. GraphQL basics
8. System design basics: availability, consistency, rate limiting, designing a URL shortener / chat app
9. Reading Node.js source and docs, following Node release changes

### Final project
- [ ] Build and deploy a **real-time chat or task app** with: auth, PostgreSQL, Redis,
      WebSockets, background jobs, Docker, CI/CD, tests and monitoring.

---

## Suggested Timeline

| Stage | Time (about 1–2 hrs/day) |
| --- | --- |
| 1. Linux & Command Line | 1.5–2 weeks |
| 2. How the Web Works | 1.5–2 weeks |
| 3. Node.js Core | 3–4 weeks |
| 4. Express & REST APIs | 2–3 weeks |
| 5. Databases | 4 weeks |
| 6. Auth & Security | 2 weeks |
| 7. TypeScript & Testing | 3 weeks |
| 8. Docker & Deployment | 3 weeks |
| 9. OS Basics | 1–2 weeks |
| 10. Advanced & System Design | ongoing |

**Rule of thumb:** for every hour of reading, spend two hours building.
