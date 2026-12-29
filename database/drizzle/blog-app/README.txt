SMALL BLOG — A LOCAL LEARNING PROJECT

Start the course at ../index.html. Chapter 2 explains setup in detail.
Requires Node.js 22+ and PostgreSQL. Use a separate database: drizzle_blog.

PowerShell, from this folder:
  npm.cmd ci
  Copy-Item .env.example .env

Edit .env and set DATABASE_URL to your own PostgreSQL connection URL.
Then:
  npm.cmd run db:migrate
  npm.cmd run dev

Open http://localhost:3000. Register an account.
In a second terminal, from this folder:
  npm.cmd run admin -- your@email.com

Refresh the page, open Admin, create a post, and check Publish now.
Use another browser profile for an ordinary reader account.

After changing src/db/schema.ts:
  npm.cmd run db:generate
  Review the generated SQL.
  npm.cmd run db:migrate

Checks:
  npm.cmd run typecheck
  npm.cmd run build

Project versions: Next.js 16.5.1, React 19.3.1, Drizzle ORM 0.45.4,
Drizzle Kit 0.31.11. Use the included package-lock.json with npm ci.

This is a teaching app. Public deployment needs additional auth and abuse
protections. See chapters 14–16 for behavior checks and extension work.
No accounts or passwords are pre-seeded. Never commit your real .env.
