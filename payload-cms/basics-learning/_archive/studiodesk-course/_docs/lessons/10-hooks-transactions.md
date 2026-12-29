## Put a rule at the right stage

A hook runs at a named point in an operation. A simple example trims spaces from a project title before validation. A hook should have one clear job. Access rules decide permission; hooks can maintain data rules that must also hold for trusted server writes.

```ts
// Add inside Projects.hooks, or use the final reference Projects file.
beforeValidate: [({ data }) => {
  if (typeof data?.title === 'string') data.title = data.title.trim()
  return data
}],
```

Read the specific hook's arguments before using it. A create hook has no previous document. An update may contain only the changed fields. For a partial update, use the incoming value when provided and the original document otherwise.

## Keep related writes together

Suppose an operation accepts an invitation and creates a membership. Either both changes should commit, or neither should. A transaction provides that boundary when supported and configured by your database adapter.

When calling the Local API from a hook, pass the same `req` to nested operations. This preserves the operation's request and transaction context. Set the access mode explicitly as well. A database transaction does not include an external email provider; an email can be sent even if the database later rolls back.

```ts
// Example nested operation inside a hook; audit-events is an extension.
// Keep this as a design example until that collection is registered.
await req.payload.create({
  collection: 'audit-events',
  data: { action: 'project.updated', resourceID: String(doc.id) },
  req,
  overrideAccess: true, // Trusted, server-constructed audit entry only.
})
```

This privileged write is appropriate only when the server controls the entire payload. Never spread caller input into it. Do not make the hook update the same document repeatedly: that can call the hook again and create an infinite loop.

## Build it

1. Add title trimming and save a title with spaces around it.
2. Test an update that changes only `status` and leaves the title untouched.
3. Sketch the invitation and membership transaction.
4. Explain why email delivery needs an outbox or retry design rather than relying on rollback.

## Check your work

Trimming happens through both the Admin Panel and REST. A status-only update keeps its title. Your transaction design contains no external network request inside the critical database write.

## If you get stuck

Repeated saves usually indicate a recursive hook. A nested write outside a transaction can indicate a missing `req` or unsupported transaction configuration. Check the adapter requirements; do not assume every database setup provides the same guarantees.
