## In short

- Push is for learning. Migrations are for real data.
- Never mix both on one database.
- Read each migration before you run it, and look for `DROP`.

## Push while you learn, migrate when it is real

| | Push | Migrations |
| --- | --- | --- |
| How | Payload changes the database when the dev server starts | You create files and run them |
| Good for | Early development | Shared and production databases |
| Runs in production? | No | Yes |

A migration is a file with the exact SQL for one change. It is saved in Git, reviewed, and run once in each database.

```powershell
npx payload migrate:create add_product_weight
npx payload migrate:status
npx payload migrate
```

## Do not mix them on one database

This happened while we tested the example. A script ran in development mode and pushed the schema. Later, `payload migrate` stopped to ask a question, because the database was changed by push. In a deployment nobody can answer, so the migration was **not applied**, and the build failed with "column icon_id does not exist".

The rule: a database that uses migrations must never be opened in development mode. Set `NODE_ENV=production` for the commands you run against it. In PowerShell:

```powershell
$env:NODE_ENV = 'production'
npx payload migrate
npx payload run src/scripts/seed.ts
Remove-Item Env:NODE_ENV
```

If you want migrations everywhere, also set `push: false` in the Postgres adapter.

## Read the file before you run it

Open the new file in `src/migrations`. Look for `DROP COLUMN` and `DROP TABLE`. Payload cannot know that you **renamed** a field. It sees one field removed and one added, and the old data would be lost.

## Change a field without losing data

To rename `summary` to `shortText` on a running shop:

1. Add `shortText` and deploy. Both fields exist.
2. Copy the old values with a script or inside the migration.
3. Change the website to read `shortText`, and deploy.
4. Remove `summary` in a later release.

At each step the previous version of the app still works, so you can go back.

## Indexes

An index makes a search fast and each write a little slower. Add `index: true` to fields you filter or sort by often. In our shop those are `slug`, `category` and `customer`. For two fields together, use the `indexes` option of a collection:

```ts Example: an index for two fields together
indexes: [{ fields: ['customer', 'status'] }],
```

## Which database?

- **Postgres**: our choice. Transactions work without extra setup.
- **MongoDB**: good if you know it. Transactions need a replica set.
- **SQLite**: small projects and tests. Transactions are off by default.

Choose before you begin. Moving to another type later means exporting and importing everything.

## Build it

1. Create a new database and use only migrations with it.
2. Create and run the first migration, then the seed, in production mode.
3. Add a `weight` field, create a second migration and read it.
4. Run `migrate:status` before and after.

## Check your work

An empty database becomes a complete shop with only `migrate` and the seed. Both migrations show "Yes" in the status.

## If you get stuck

| You see | What to do |
| --- | --- |
| `migrate` waits for an answer | Push has touched this database. For practice, create a new one |
| This happens with real data | Stop. Make a backup and compare the schema first |
| You want to delete an old migration file | Do not, if it has already run in production |
