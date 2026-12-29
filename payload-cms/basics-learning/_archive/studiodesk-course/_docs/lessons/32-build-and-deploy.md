## Separate build, migration, and startup

The build compiles the application. A migration changes the database. Startup runs the built server. These can be linked by a deployment platform, but they have different permissions, failure modes, and rollback behavior.

Use the generated app's scripts. The usual development/build/start scripts wrap the Next application; keep the scaffold's package versions and configuration together. Review actual scripts before copying commands into CI.

## Verify a clean build

```powershell
# From the generated app, with the required build environment available.
pnpm install --frozen-lockfile
pnpm payload generate:types
pnpm payload generate:importmap
pnpm exec tsc --noEmit
pnpm build
```

Run your app's integration tests and lint script if configured. Do not assume a `test` or `lint` script exists in every starter. Generated types and import maps should be consistent with the committed source; investigate unexpected changes.

Some builds initialize Payload or render pages that query data. If so, the build environment needs the required configuration and appropriate database access. A compile error and a failed build-time database query need different fixes. Prevent private user dashboards from being generated as public static pages.

## A practical release sequence

1. Check out a reviewed commit and install from its lockfile.
2. Generate required artifacts, type-check, and run integration/auth tests.
3. Build an immutable artifact in a safe environment.
4. Verify a current database backup and migration compatibility.
5. Run reviewed migrations once through a controlled release process.
6. Start the compatible new application version and verify readiness.
7. Run smoke tests: login, project read, viewer-denied write, and health checks.
8. Monitor errors and rollback or fix forward according to the prepared plan.

```powershell
# Migration process, targeting the intended deployment database.
pnpm payload migrate:status
pnpm payload migrate

# Long-running host: use the scaffold's production start script.
pnpm start
```

If your build requires the new schema, run a backwards-compatible expansion migration before the build that needs it, or build against an appropriately migrated staging database. Do not pretend a single fixed order fits every build-time data dependency.

Avoid having every replica run migrations independently on startup. The docs describe startup migrations, but concurrency and host behavior need review. For a first production app, one controlled migration runner is easier to operate.

## Container build technique

Use a multi-stage container design: dependency stage, build stage, and a smaller runtime stage. The runtime needs the built server output, public assets, required generated files, and any runtime dependencies not included by the selected output mode. Follow the official deployment example for the exact generated Next/Payload configuration.

Run as a non-root user where your platform permits it. Inject runtime secrets through the host; do not bake them into image layers. Use durable external storage for uploads. Keep the migration command available in a controlled job, even if the normal runtime image uses standalone output.

For serverless deployment, verify connection pooling, request/file-size limits, execution duration, job scheduling, and temporary storage behavior. A successful frontend deployment does not prove those dependencies work.

## Rollback decisions

Code rollback is safe only if the current schema is compatible with the old code. A destructive migration may require a forward repair or a restore with downtime and possible data loss. Choose and rehearse that decision before applying it to real data.

## Build it

Deploy to staging from a clean checkout. Run the migration runner once, start the server, and execute the smoke tests. Then simulate a failed app release and practice the compatible rollback path.

## Check your work

The deployed artifact matches a known commit, database changes are recorded, bootstrap secrets are absent, and a viewer still cannot write. Document the rollback outcome rather than assuming it works.

## If you get stuck

Inspect the first failing phase: install, generation, type-check, build, migration, startup, or smoke test. Do not rerun migrations blindly to fix a missing environment variable.
