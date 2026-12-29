## Make editing easier

Start with built-in collection settings before writing custom React components. A useful document title and clear list columns often solve the immediate problem.

```ts
// Inside Projects.admin
admin: {
  useAsTitle: 'title',
  defaultColumns: ['title', 'account', 'status', 'updatedAt'],
  group: 'Workspace',
},
```

Field descriptions and grouped fields can explain what an editor should enter. A read-only admin field or hidden menu item improves the interface, but server access rules still determine what an API caller may do.

## Custom components and the import map

Payload supports replacing or adding admin components through config references. Keep the generated import-map setup. When adding or moving a custom component, regenerate the map with the scaffold's Payload command.

```powershell
pnpm payload generate:importmap
```

The official guidance is under [Custom Components](https://payloadcms.com/docs/custom-components/overview). Follow the exact prop types and server/client component guidance for your installed release. This lesson avoids an unverified drop-in custom component because those contracts change.

## Live preview is a separate feature

Live preview can show content changes while editing. You still need a frontend that renders that content and an authorization path for private drafts. Design this sequence before implementing the integration:

1. An authenticated editor opens a preview for one article.
2. The preview server checks editor identity and article access.
3. It fetches draft content with a clear access decision.
4. The preview renderer displays it without making it publicly cacheable.

For cross-window preview messaging, restrict accepted origins. Never accept an arbitrary browser-supplied URL as a trusted preview destination. The [Live Preview guide](https://payloadcms.com/docs/live-preview/overview) covers the integration options.

## Build it

Improve the Projects list, add one helpful field description, and sketch your article preview route. Test the intended preview URL while signed out before adding any draft-fetch bypass.

## Check your work

An editor can identify projects without opening each record. A signed-out visitor cannot use preview to read drafts.

## If you get stuck

A missing admin component may mean a stale import map or a wrong component path. A blank preview may mean the frontend route is missing. An accessible draft preview while signed out is an access-control problem, not a rendering success.
