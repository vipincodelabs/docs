## In short

- Attack your own shop before somebody else does.
- Check the saved data, not only the status code.
- A test that never failed proves nothing. Break the rule once and watch.

## Try to break your own shop

A rule that you never attacked is only a hope. The example has automatic tests that send real requests through Payload's REST code. This is the whole auth suite:

<!-- include: examples/shop/tests/int/auth.int.spec.ts -->

## How to read a security test

Look at this pattern, used again and again:

```ts The pattern: attack, then look at the database
await api('PATCH', `/users/${me.user.id}`, { token: me.token, body: { type: 'admin' } })
const saved = await payload.findByID({ collection: 'users', id: me.user.id })
expect(saved.type).toBe('customer')
```

It attacks as the customer, then checks the **database** with trusted access. The status code may be 200, because Payload removes the forbidden field and saves the rest. Only the saved value tells the truth.

## Run the tests

They need a Postgres server and three databases. Each file uses its own, so they can run at the same time.

```powershell
docker exec shop-db createdb -U postgres shop_auth
docker exec shop-db createdb -U postgres shop_orders
docker exec shop-db createdb -U postgres shop_s3
npx vitest run --config ./vitest.config.mts
```

If your server is somewhere else, set `TEST_DATABASE_SERVER`, for example `postgresql://postgres:postgres@localhost:5432`.

> Never run tests against a database with real customers.

## Your attack list

| Attack | Expected result |
| --- | --- |
| Sign up with `type: "admin"` | Saved as customer |
| PATCH your own `type` or `staffRoles` | No change |
| Read another customer by ID | 404 |
| Read `/api/roles` as a customer | 403 |
| Open `/admin` as a customer | Unauthorized |
| Writer publishes a draft with PATCH, bulk PATCH, duplicate or restore | Still a draft |
| Use an old token after a role is removed | Refused |
| Use an old token after the account is disabled | Refused |
| Read a draft with `?draft=true` | 404 |
| Read `/api/orders?where[customer][equals]=<other id>` | Empty list |

## Prove that the test works

A test that can never fail is useless. Remove `access` from the `type` field and run the suite. The first two tests must turn red. Put it back and they turn green. Do this once for every rule that protects money or personal data.

## Build it

1. Run the suite and make it pass.
2. Break one rule on purpose, and watch the right test fail.
3. Add two tests: a customer cannot create an order directly, and a support member cannot change settings.
4. Write a test for every new permission you add.

## Check your work

All tests pass, and you have seen at least one fail for the right reason.

## If you get stuck

| You see | What to do |
| --- | --- |
| Every test fails at the start | The database is not reachable. Run `docker start shop-db` |
| "Database does not exist" | Create the three test databases with the commands above |
| One test fails | Run it alone with `-t "part of its name"` |
| The first run is slow | Payload creates the tables. The next run is faster |
