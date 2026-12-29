## In short

- Programs get an API key, not a person's password.
- Social login needs a custom strategy or a plugin.
- The provider says who someone is. Your database says what they may do.

## Machines need a login too

Suppose a warehouse program must read orders. Do not use a person's password for it. Give the program its own identity with an **API key**.

```ts src/collections/Integrations.ts
export const Integrations: CollectionConfig = {
  slug: 'integrations',
  auth: { useAPIKey: true, disableLocalStrategy: true }, // a key only, no password
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [{ name: 'name', type: 'text', required: true }],
}
```

The program sends the key in a header. It starts with the collection slug:

```text
Authorization: integrations API-Key 3f9c...
```

What to know in version 3.97:

- The key is shown **once**, when it is generated. Copy it then. `useAPIKey: { reveal: true }` changes this, but hiding it is safer.
- Only people with Admin Panel access can manage keys.
- Changing a password does not disable a key. Remove the key itself.
- Changing `PAYLOAD_SECRET` makes all keys invalid.

> IDs are unique only inside one collection. Without a check, integration number 3 could receive the rights of user number 3. That is why `getActor` accepts only the `users` collection. Integrations therefore start with no rights, and you add a separate small rule for each thing they need.

## Sign in with Google and others (SSO)

Payload does not include social login. It offers **custom strategies**: a function that looks at the request and returns a user.

```ts src/collections/Users.ts (custom strategy)
auth: {
  strategies: [
    {
      name: 'my-sso',
      authenticate: async ({ headers, payload }) => {
        // 1. verify the token from your provider: signature, issuer, audience, expiry
        // 2. find the local user by the provider's stable user ID
        // 3. return { user: { collection: 'users', ...user } }
        return { user: null }
      },
    },
  ],
},
```

This is only the connection point. Use a well-tested library for the login flow itself, or a maintained Payload plugin. Three rules protect you:

1. Never trust an email address that the provider has not marked as verified.
2. Link accounts by the provider's user ID, not by the email.
3. The provider says **who** someone is. Your database says what they **may do**.

## A second factor (MFA)

Multi-factor login is also not built in. The common solution is SSO with a provider that requires it. Start with the owner and staff accounts, because they can do the most harm. Check the other ways in as well: password reset and API keys must not go around the second factor.

## Build it

1. Create an integration and read orders with its key, using `curl` or a small script.
2. The request is refused at first. Add a rule on Orders that lets `req.user.collection === 'integrations'` read.
3. Remove the key and repeat the request.

## Check your work

The key can read orders and nothing else. After you remove it, the same request is refused.

## If you get stuck

| You see | What to do |
| --- | --- |
| The request is anonymous | Compare the slug in the header with your collection, and write `API-Key` exactly |
| The key is known, but refused | `getActor` accepts only `users`. Add the separate rule for integrations |
| You lost the key | It is shown once. Generate a new one |
