## In short

- One Users collection holds admins, staff and customers.
- Field access stops people from making themselves admin.
- Create the owner with a script, not with the open first-user screen.

## One collection, three types of people

<!-- include: examples/shop/src/collections/Users.ts -->

`auth: { ... }` adds the email and password fields, the login endpoints and the sessions. `type` is **our own** field. Payload has no built-in "admin" role; you decide what the word means.

## The attack this file must stop

Sign-up is public, so anyone can send this:

```text
POST /api/users
{ "name": "Mallory", "email": "m@example.com", "password": "...", "type": "admin" }
```

The answer is **field access**. `adminOnlyField` on `type`, `staffRoles` and `active` means that Payload removes these values when a non-admin sends them. The account is created, but `type` falls back to its default, `customer`. The same rule on `update` stops a customer from promoting themselves later.

> Payload does not return an error for a removed field. When you test, always read the saved document. A status of 200 alone proves nothing.

Read the access rules once more:

- `create: anyone` allows sign-up.
- `read` shows customers only themselves.
- `update` lets people edit themselves, and admins edit everyone.
- `admin` decides who can open `/admin`. Customers cannot.

`anyone` for sign-up also lets robots create accounts. Before you launch, turn on email verification (chapter 26) and add rate limiting in front of the app.

## Disabling an account

Setting `active` to false works in two places. `beforeLogin` refuses new logins. And `getActor` in the permission helper returns `null` for an inactive user, so a session that is already open loses its rights on the next request.

## The first admin

On an empty database, Payload's `/admin` shows a form to create the first user. In our shop that form would be risky, because the first visitor could take it. Worse, field access would save that person as a customer who cannot open the panel. So we create the owner from the terminal, before the app is public:

```powershell
npx payload run src/scripts/seed.ts
```

The Local API skips access rules, so it may set `type: 'admin'`. Delete `SEED_ADMIN_PASSWORD` from the environment afterwards.

## Build it

1. Replace the starter's Users collection and create Roles as a simple collection for now, or use the finished file.
2. Seed a new database.
3. Send the attack request above to your own shop and look at the saved user.
4. Sign in as that customer and open `/admin`.

## Check your work

The attacker is saved as `customer`. The customer sees "Unauthorized" at `/admin`. The owner sees everything.

## If you get stuck

| You see | What to do |
| --- | --- |
| Nobody can open the Admin Panel | The first user was saved as a customer. Seed a new, empty database |
| You are locked out | Wait ten minutes, or let another admin unlock the user |
| The attack gets status 200 or 201 | Look at the saved `type`. Payload removed the value without an error |
