## Install the final core together

This is where we switch from early experiments to the final account-based model. Use a fresh development database if you created starter records with a different Users shape. Never reset a database containing real data; migrate it instead.

Copy `access`, `collections`, `endpoints`, and `scripts` from [the reference example](../examples/studiodesk/README.md) into your generated app's `src`. Merge the settings from [reference-config.ts](../examples/studiodesk/src/reference-config.ts) into its existing config. Keep generated routes, aliases, and import-map settings. Regenerate types after all five collections are registered.

## The protected Users collection

<!-- include: examples/studiodesk/src/collections/Users.ts -->

`auth` enables Payload's auth behavior. The `role` field is our application policy, not a special Payload administrator flag. `admin: adminOnly` limits who may open the Admin Panel. Members will use our custom dashboard.

Self-update is allowed for a user's own document, but both `role` and `active` have create/update field access restricted to platform admins. A member cannot promote themselves or reactivate their disabled profile by sending extra fields. Verify both paths directly through REST.

Deactivation has two layers. `beforeLogin` refuses a new login for an inactive user. Our policy helper also checks fresh `active` state on protected operations, so an already-open session loses application access. Built-in auth responses may still behave differently; deactivation is not a claim that every existing token has been revoked.

## Create the first platform admin from a trusted terminal

The protected collection does not allow anonymous user creation. Create the first admin before exposing the empty app to the internet. The supplied script refuses to run when any user already exists; it is not an account-recovery backdoor.

<!-- include: examples/studiodesk/src/scripts/bootstrap.ts -->

Set `BOOTSTRAP_EMAIL` and `BOOTSTRAP_PASSWORD` privately in your terminal environment. Use a unique password of at least 16 characters. Then run from the generated app folder:

```powershell
pnpm payload generate:types
pnpm payload run ./src/scripts/bootstrap.ts
```

Remove those two bootstrap environment variables after success. Do not store them in source control or production build logs. Use your host's secret manager for an actual deployment. Run a single bootstrap process, with public traffic blocked, to avoid a race between empty-database checks.

## Build it

1. Integrate the core into a fresh learning app and generate types.
2. Bootstrap the first admin and sign in at `/admin`.
3. Attempt to run bootstrap again; it must refuse.
4. As admin, create a member with a name and verify the default role is member.

## Check your work

The admin can open the Admin Panel. The member can authenticate through `/api/users/login`, but cannot use the Admin Panel. Anonymous user creation is denied in your normal API flow.

## If you get stuck

If the initial user has role member, you may still have the starter's user from chapter 02. For disposable development data, use a separate fresh database and bootstrap there. For real data, use a reviewed, trusted recovery procedure rather than exposing a promotion endpoint.
