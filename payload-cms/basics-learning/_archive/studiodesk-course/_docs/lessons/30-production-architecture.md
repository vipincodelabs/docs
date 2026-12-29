## Organize by responsibility

Keep permission decisions easy to find. A production app can start as one deployable application, with external managed services for the database, object storage, and email. Split services only when there is a concrete operational reason.

```text
studiodesk/
  src/
    app/
      (payload)/                 # generated admin and API wiring
      (frontend)/
        login/
        dashboard/
        projects/
    access/                      # actor and account permission policy
    collections/                 # Users, Accounts, Memberships, Projects, Tasks
    globals/                     # public site settings only
    endpoints/                   # HTTP boundary: validate inputs, call services
    services/
      invitations/               # send, accept, revoke
      memberships/               # controlled role changes
      audit/                     # server-constructed permission events
    hooks/                       # data invariants and limited lifecycle glue
    jobs/                        # notification/report tasks
    components/                  # shared frontend/admin UI where appropriate
    migrations/                  # generated and reviewed database changes
    scripts/                     # trusted bootstrap and maintenance
    payload.config.ts
    payload-types.ts
  tests/
    integration/                 # actual API and database boundaries
    e2e/                         # browser journeys
  .env.example                   # names and placeholders, no real secrets
  package.json
  pnpm-lock.yaml
```

The reference core provides the collections, access helpers, one endpoint, and bootstrap script. The service, job, and UI folders are the extension work from the lessons. Do not assume a folder exists because this target architecture lists it.

## Merge the final config

<!-- include: examples/studiodesk/src/reference-config.ts -->

Keep your scaffold's generated TypeScript output settings, admin import-map base directory, route wiring, and Next configuration. This file demonstrates the core settings to merge. It is not a replacement for every generated option.

## Define an environment contract

| Variable | Meaning | Browser-visible? |
| --- | --- | --- |
| DATABASE_URL | Environment-specific database connection | No |
| PAYLOAD_SECRET | Stable, high-entropy Payload secret | No |
| APP_URL | Our trusted absolute app origin | The URL itself may be public |
| Email credentials | Adapter/provider secrets | No |
| Storage credentials | Bucket access limited to required operations | No |
| BOOTSTRAP_EMAIL/PASSWORD | One-time trusted admin setup | No; remove after use |

Use separate development, test, staging, and production databases and buckets. Do not let a preview deployment send real password-reset emails from production data. The reference config fails when required variables are missing, which catches a broken deployment early.

Keep the secret stable across instances of the same environment. Rotating it is an operational event with authentication consequences; plan and test the installed version's behavior.

## Build it

Place each existing file in the tree by responsibility. Add a placeholder `.env.example` containing names only. Document which process owns migrations, email jobs, file storage, and backups.

## Check your work

A new developer can locate the permission policy, deploy without reading secrets from source code, and explain which environment every service belongs to.

## If you get stuck

If a collection file becomes a long chain of network calls and workflow code, move the multi-step action into a service and keep a narrow entry point. Avoid moving simple field definitions into a complex abstraction just to create more folders.
