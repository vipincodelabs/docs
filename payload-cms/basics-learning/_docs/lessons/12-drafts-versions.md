## In short

- Drafts let you prepare changes, but they are **not hidden** by default. You add the rule.
- `draft: true` chooses which copy to read. It gives no permission.
- Check the new status in a hook, or a writer can publish through the API.

## Work on a page without showing it

```ts src/collections/Products.ts (versions)
versions: { drafts: true },
```

This adds a `_status` field (`draft` or `published`), a Save Draft button, a Publish button and a version history. Options include `autosave`, `schedulePublish` to publish at a later time, and `validate` to check drafts too. By default, drafts skip required fields, so an author can save unfinished work.

## Drafts are visible until you hide them

This surprises many people: turning on drafts does **not** hide them from the API. You must add the rule yourself.

```ts src/collections/Products.ts (access)
read: async ({ req }) => {
  if (await can(req, 'products:write')) return true
  return { _status: { equals: 'published' } }
},
```

`can` is the permission helper from chapter 24. Until you build it, write `if (req.user) return true`.

Returning a **query** instead of true or false means "you may read the documents that match this".

> If you turn on drafts for a collection that already has documents, the old ones have no `_status` and will disappear from the public. Save them again, or also allow `{ _status: { exists: false } }`.

## Two copies of a published document

When you change a published product and press Save Draft, the public still sees the old version. The main table keeps the published data, and the draft waits in the versions table. Read the newest draft with `draft: true`:

```ts Server code: read the newest draft
await payload.findByID({ collection: 'products', id, draft: true })
```

That option only chooses **which copy** to read. It is not a permission.

## Who may publish?

The docs suggest an `update` rule that lets writers edit only documents whose status is `draft`. That is a good start, but it checks the **old** status. In our tests on 3.97.0, a writer with only that rule could still send this and publish a draft:

```text
PATCH /api/products/12   { "_status": "published" }
```

So the shop adds a hook that checks the **new** status:

```ts src/collections/Products.ts (hooks)
// import { Forbidden } from 'payload'
beforeChange: [
  async ({ data, req }) => {
    if (data._status === 'published' && req.user && !(await can(req, 'products:publish'))) {
      throw new Forbidden(req.t)
    }
    return data
  },
],
```

The hook covers create, update, bulk update, duplicate and restoring an old version. The test suite tries each of them.

## A warning about counters

A version is a full copy of a document. If stock were a field on Products, publishing a week-old draft would bring back last week's stock number. That is why stock has its own collection without drafts.

## Build it

1. Turn on drafts for Products and add the read rule.
2. Save a draft and open `/api/products` in a private window.
3. Publish it, change the title, press Save Draft, and check which title the public sees.
4. Restore an older version.

## Check your work

Visitors never see a draft, not in the list, not by ID, and not with `?draft=true`.

## If you get stuck

| You see | What to do |
| --- | --- |
| Drafts show on the website, but not in the API | The page uses the Local API without `overrideAccess: false` |
| Old products disappeared | They have no `_status`. Save them again |
| A writer can publish | The `beforeChange` hook is missing, or it checks the old status |
