## Use one database track while learning

This course uses Postgres. Payload also documents MongoDB and SQLite adapters. Keep the data model and access policy independent of adapter-specific assumptions where possible. A relationship ID may be numeric or a string; the reference helper handles both.

For MongoDB, check its transaction requirements, including the required deployment topology. For SQLite, check concurrency and hosting constraints for your workload. Do not copy SQL migration assumptions into a different adapter without reading that adapter's documentation.

## Development push and reviewed migrations

The Postgres adapter can synchronize the schema during development. This is convenient for early experiments. Production should use reviewed migrations. Never experiment against the production database with a development server.

Choose a migration-first workflow before team development or deployment. Set `push: false` in your development config for that workflow and use a fresh migration-test database. Mixing automatic push and migrations against the same database can produce confusing schema histories; follow the official Postgres migration guidance for your installed release.

```powershell
# Run from the generated app; review each generated change.
pnpm payload migrate:create
pnpm payload migrate:status
pnpm payload migrate
```

Generation creates a migration file; applying runs it against the selected database. Confirm `DATABASE_URL` before every apply. Commit generated migrations with the matching config change. Test the full migration chain on an empty database as well as on realistic existing data.

## Add indexes for real queries

Our account relationships are indexed, and Memberships has a unique account/user pair. This supports common policy queries and rejects duplicate memberships. A useful index follows real query patterns; every extra index has write and storage cost.

Before introducing a unique constraint, inspect and clean existing duplicate records. A successful build does not prove that production data satisfies the new constraint.

## Expand and contract for safer releases

Suppose you rename `summary` to `description`:

1. Add the new field without removing the old one.
2. Deploy code that can read old and new data, and writes according to the transition plan.
3. Backfill existing records in a bounded, restartable process.
4. Verify completeness and deploy code using the new field.
5. Remove the old field only when the previous app version no longer needs it.

A code rollback after a destructive schema change may fail. Choose a recovery plan before the release. Backups are useful only when you have tested restoration.

## Build it

Create a migration for a small new field. Apply it to a disposable database, inspect the resulting schema, then test your old and new records. Practice the summary-to-description transition on test data.

## Check your work

Both an empty database and an existing-data database migrate successfully. The unique membership constraint exists in the actual database. No development push setting targets production.

## If you get stuck

If a column already exists, inspect whether push created it before the migration. Do not delete production migration history to silence an error. Reproduce the mismatch on a safe copy and prepare a reviewed repair.
