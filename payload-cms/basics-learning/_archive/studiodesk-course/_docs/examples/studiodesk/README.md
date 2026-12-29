# StudioDesk reference core

These files are the final core examples for the course. They are not a scaffolded or independently runnable app. Chapters 02–04 explain how to generate the surrounding app. Copy the access, collections, endpoints, and scripts directories into that app's src directory. Merge reference-config.ts into its generated payload.config.ts; do not remove scaffold-generated settings.

Use the compatible package versions installed by create-payload-app. Select Postgres for this track. Regenerate types after registering all collections. The generated payload-types.ts must be included by the scaffold's TypeScript configuration.

This baseline includes admin-managed users and memberships, account-scoped projects and tasks, protected privilege fields, fresh authorization lookups, and a current-user endpoint. Members use the custom frontend; only platform admins can enter the Admin Panel. Deletes are intentionally restricted for users, accounts, projects, and tasks; archive/deactivate instead.

Invitations, audit events, private attachments, publishing, localization, jobs, and the complete frontend are learning extensions described in the chapters. They are not silently included in these core files. Complete the auth attack lab before deploying your extended app.

The policy's privileged reads are internal lookups constrained to the authenticated identity. Do not expose their raw results through an endpoint. Account membership queries load all of one user's memberships; replace this with an indexed, account-specific service for very large tenants. Recheck authorization inside transactions for highly sensitive writes because concurrent permission changes can race an in-flight request.

The snippets have been reviewed against Context7 and official documentation. They have not been compiled or integration-tested against an installed Payload app in this documentation workspace. Run type checking, migrations, integration tests, and a production build in your generated app.
