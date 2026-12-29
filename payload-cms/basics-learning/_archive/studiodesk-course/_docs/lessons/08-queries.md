## Ask a small, clear question

A good query asks for the records and fields a screen needs. For our dashboard: “Give me page one of active projects, newest first.” The server's access rule will further limit the result to allowed accounts.

```ts
// Inside a Payload handler where req is available.
const result = await req.payload.find({
  collection: 'projects',
  where: { status: { equals: 'active' } },
  sort: '-updatedAt',
  page: 1,
  limit: 20,
  depth: 0,
  req,
  user: req.user,
  overrideAccess: false,
})

// result.docs holds this page; result.totalPages describes navigation.
```

This filter is a screen preference. It is not the permission rule. A malicious user can remove `status` from a REST request. Your account boundary must still be enforced by access control.

## Combine conditions

Use `and` when every condition must match. Use `or` when any condition may match. `equals` compares a value; `in` accepts values from a list. Check the field type before choosing an operator. A relationship ID and a project's title are different kinds of data.

```text
/api/projects?where[status][equals]=active&limit=20&page=1&depth=0&sort=-updatedAt
```

Use URL encoding when constructing filters from real user input. Do not concatenate arbitrary JSON into URLs. Also bound allowed limits on custom endpoints so a caller cannot ask for an unlimited export.

## Build it

1. Create 25 projects in your development app.
2. Mark some active and some planned.
3. Fetch active projects with a limit of 10 and navigate to page two.
4. Compare response size at depth zero and a higher depth once relationships exist.

## Check your work

Each page contains at most 10 results. A Green viewer never receives Blue projects, regardless of filters, page number, or requested depth after chapter 21's access rules are installed.

## If you get stuck

An empty result can mean no matching data, a wrong status value, or access restrictions. Compare a platform-admin request with the same member request. Do not “fix” a member query by bypassing access control.
