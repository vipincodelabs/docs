## In short

- Payload needs a supported Node version, so check that first.
- The starter creates the app. Docker runs the database on port 5433.
- You are done when you can sign in at `/admin`.

## Check your tools first

Payload 3.97 is strict about versions. Check yours before you install anything.

```powershell
node -v
npm -v
```

| Tool | Accepted versions for Payload 3.97 |
| --- | --- |
| Node.js | `^22.23.5`, `^24.22.3`, or `>=26.13.1` |
| Next.js | 15.2.9+, 15.3.9+, 15.4.11+ within each of those lines, or 16.4.5+ below 17 |
| pnpm (if you use it) | 9, 10 or 11 for the blank template |
| Database | Postgres, MongoDB or SQLite |

> An older Node 24 release, such as 24.15, may appear to work but is outside the supported range. Install the newest Node 24 before you start. The caret in `^24.22.3` means "24.22.3 or later, but not 25".

If you use nvm, switch with `nvm install 24.24.0` and `nvm use 24.24.0`, then open a new terminal and check `node -v` again.

This course uses npm, because it comes with Node. If you prefer pnpm, use a version from the table.

## Create the app

Open a terminal in the parent folder of this course, so that `shop` and the course sit next to each other.

```powershell
npx create-payload-app@latest -n shop -t blank --use-npm
```

It asks a few questions:

- **Database:** choose Postgres.
- **Connection string:** enter `postgresql://postgres:postgres@localhost:5433/shop`. You start this database in the next step.
- **Coding agent:** this adds help files for AI tools. You can skip it.

The command creates a `shop` folder with Next.js and Payload already connected. Keep the generated lockfile, because it records the exact versions that work together.

## Start a database

The easiest local Postgres is a Docker container. Start Docker Desktop first.

```powershell
docker run --name shop-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=shop -p 127.0.0.1:5433:5432 -v shop-db-data:/var/lib/postgresql/data -d postgres:17
```

- `127.0.0.1:5433` is the address on your computer. Postgres normally uses 5432, but we use 5433 so that it cannot clash with a Postgres you already have. Only your own computer can reach it.
- `-v shop-db-data` keeps the data when the container is removed.

After a restart of your computer, start the database again with `docker start shop-db`.

Now check `shop/.env`. The first two lines already exist. Add `APP_URL`:

```dotenv
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/shop
PAYLOAD_SECRET=replace-with-a-long-random-value
APP_URL=http://localhost:3000
```

`PAYLOAD_SECRET` signs login tokens. Make a random one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Never commit `.env`, and never put these names behind `NEXT_PUBLIC_`, because that prefix sends a value to every browser.

> Why not SQLite? It is fine for experiments. But Payload turns transactions **off** by default for SQLite, and our order code depends on them. Postgres has them on.

## Run it

```powershell
cd shop
npm run dev
```

Open `http://localhost:3000/admin` and create the first user. This is a practice user. In chapter 20 we replace this open first-user screen with a safer method.

## Build it

1. Install a supported Node version and create the app.
2. Start Postgres and fill in `.env`.
3. Sign in at `/admin`, refresh, and confirm you stay signed in.
4. Open `package.json` and note the `payload` version. All `@payloadcms/*` packages must have the same version.

## Check your work

The terminal shows no errors, the Admin Panel opens, and `.env` is listed in `.gitignore`.

## If you get stuck

| You see | What to do |
| --- | --- |
| Unsupported engine, or strange install errors | Run `node -v` in the same terminal. It is probably the wrong version |
| Connection refused | Start Docker Desktop, then `docker start shop-db`. Check the port in `DATABASE_URL` |
| Password authentication failed | `DATABASE_URL` does not match the container, or it points to another Postgres on port 5432 |
| Peer dependency errors | Run `npm install --legacy-peer-deps`. The official guide suggests this too |
| Port 3000 is in use | Stop the other program, or run `npm run dev -- -p 3001` and change `APP_URL` to match |
