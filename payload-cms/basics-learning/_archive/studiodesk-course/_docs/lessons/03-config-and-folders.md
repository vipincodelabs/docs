## Find the application blueprint

Open the generated `src/payload.config.ts`. This is where you register collections and configure the database, editor, and admin identity. Keep the starter's route wiring and config aliases; our examples are additions to that working app.

```text
basics-learning/
  index.html                     ← start the course here
  _docs/                         ← lessons and reference examples
  studiodesk/                    ← create this with the CLI
    src/
      app/
        (payload)/               ← generated Admin Panel and API routes
        (frontend)/              ← your website and dashboard
      access/                    ← reusable permission rules
      collections/               ← one file per collection
      globals/                   ← single settings documents
      endpoints/                 ← custom server operations
      scripts/                   ← trusted maintenance commands
      payload.config.ts
      payload-types.ts           ← generated; do not hand-edit
```

The generated route group names may differ. Parentheses group routes in the source tree; follow the scaffold instead of moving its admin routes into your own page folder. Keep Payload code on the server.

## Trace one feature

When adding Projects, you create a collection file, import it into the config, and add it to `collections`. The config is read by Payload, which uses it to build the editing and API behavior. Registering a file is necessary: merely creating it on disk does not add a feature.

```ts
// Add to the existing config; keep its other imports and settings.
import { Projects } from './collections/Projects'

// Inside buildConfig:
// collections: [Users, Projects],
// admin: { user: 'users' },
```

These commented lines show where settings belong, not a replacement config. The final merged example is in chapter 30. A collection's `slug` is its API name. The admin's configured `user` must match an auth-enabled collection slug.

## Where should business logic live?

Collections describe data and connect hooks and access functions. Put shared permission rules in `access`. Put a multi-step action such as accepting an invitation in a service. Put browser display code in the frontend. This makes it easier to inspect which code decides permissions.

## Build it

1. Find the generated config, Users collection, Admin Panel routes, and frontend route.
2. Create `src/access`, `src/collections`, and `src/endpoints` if needed.
3. Draw the path from `Projects.ts` to the config to the Admin Panel.

## Check your work

You can find the file that registers each collection. The generated app still runs after your folder additions.

## If you get stuck

A missing config alias is usually a scaffold or TypeScript configuration problem. Compare with the generated files before introducing custom aliases. A circular import often means an access helper imports a config that already imports that helper; pass `req.payload` instead.
