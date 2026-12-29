## In short

- The Local API is for server code. REST and GraphQL are for the outside world.
- The Local API **skips access rules** unless you add `overrideAccess: false`.
- Passing a `user` alone does not turn the rules on.

## Three doors into the same app

| API | Use it from | Access rules |
| --- | --- | --- |
| Local API | Server code: pages, hooks, scripts | **Skipped by default** |
| REST | Browsers, mobile apps, other services | Always applied |
| GraphQL | Clients that want to shape the response | Always applied |

## The most important default in Payload

The Local API trusts you. It **skips access control unless you ask for it**. This is stated clearly in the official docs, and forgetting it is the most common Payload security mistake.

```ts Compare: three calls, three results
// Sees everything, even drafts and other people's orders.
await payload.find({ collection: 'orders' })

// Passing a user is NOT enough. Rules are still skipped.
await payload.find({ collection: 'orders', user })

// Correct: act as this user, with all rules applied.
await payload.find({ collection: 'orders', user, overrideAccess: false })
```

A simple habit keeps you safe:

- Showing data to a person? Write `overrideAccess: false`, and pass `user` if there is one.
- Doing trusted system work? Write `overrideAccess: true` so the reader sees it is on purpose.

The shop's tests include this exact case. The same query returns a draft product without the option, and nothing with `overrideAccess: false`.

## Using the Local API in a Next.js page

```tsx src/app/(frontend)/page.tsx (practice version)
import config from '@payload-config'
import { getPayload } from 'payload'

export default async function Page() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'products', overrideAccess: false })
  return <ul>{docs.map((p) => <li key={p.id}>{p.title}</li>)}</ul>
}
```

`getPayload` reuses one instance, so it is fine to call it in every page. There is no HTTP request, which makes this the fastest option for server pages.

## Using REST in the browser

```ts Browser code
const response = await fetch('/api/orders?limit=10', { credentials: 'include' })
if (!response.ok) throw new Error('Could not load your orders.')
const { docs } = await response.json()
```

`credentials: 'include'` sends the login cookie. On the same website the browser does this by default, but writing it makes the need clear.

## Do you need GraphQL?

It is useful when a mobile app wants to choose its own fields. If you do not use it, turn it off with `graphQL: { disable: true }`, as the official security page suggests. Our shop does this. If you keep it, set `graphQL.maxComplexity` so that one huge query cannot slow down your server.

## Build it

1. Read products with the Local API in a page, and with REST in the browser console.
2. Add a rule that visitors may not read a collection. Compare the Local API with and without `overrideAccess: false`.
3. Search your code for `payload.` and check that every call states its access mode.

## Check your work

You can say from memory what `payload.find({ collection, user })` does with access rules: it ignores them.

## If you get stuck

| You see | What to do |
| --- | --- |
| A page shows data it should not | `overrideAccess: false` is missing |
| A hook gets "not allowed" errors | It does trusted work, so it needs `overrideAccess: true` |
| The browser request is anonymous | Send `credentials: 'include'`, and use the same address as `APP_URL` |
