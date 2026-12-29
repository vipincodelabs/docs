## Three ways to use the app

The Local API runs inside your server. REST uses HTTP endpoints. GraphQL uses a schema and queries. They should enforce the same business policy when operating for a user.

| API | Use it when | Main responsibility |
| --- | --- | --- |
| Local | Code already runs inside the app server | Pass the authenticated user and explicit access options |
| REST | A browser, mobile client, or external service calls the app | Authenticate the request and use generated endpoints |
| GraphQL | A client needs a chosen response shape | Inspect the generated schema and preserve access rules |

## Local API on behalf of a user

```ts
const projects = await req.payload.find({
  collection: 'projects',
  user: req.user,
  req,
  overrideAccess: false,
  depth: 0,
  limit: 20,
})
```

Always choose the access mode intentionally. Context7's indexed material and the published Local API guide currently differ about the omitted default. The examples in this course explicitly set `overrideAccess: false` for user work, which avoids relying on that default. Passing `user` alone must not be treated as proof that permissions are enforced.

## REST in a same-origin browser

```js
const response = await fetch('/api/projects?limit=20&depth=0', {
  credentials: 'include',
  cache: 'no-store',
})
if (!response.ok) throw new Error('Could not load projects.')
const page = await response.json()
console.log(page.docs)
```

Run this in your app's browser context, not in the static course page. The relative URL points to the app hosting the current page.

## GraphQL

Inspect your generated schema for exact names and ID types. With the Projects collection, a read query normally has this shape:

```graphql
query ProjectList {
  Projects(limit: 20) {
    docs { id title status }
    totalDocs
  }
}
```

Send the same auth cookie or supported authorization header as you would for REST. Asking for more nested fields must not grant permission to them.

## Build it

Read the same project list using all three APIs. After chapter 21, repeat as a viewer and as a signed-out visitor. Compare the actual records, not just the status code.

## Check your work

All three paths obey the same account boundary. The Local API does not reveal extra records simply because it runs on the server.

## If you get stuck

If only Local API leaks data, inspect `overrideAccess` and the authenticated user. If only GraphQL fails, inspect the generated schema before changing your collection names.
