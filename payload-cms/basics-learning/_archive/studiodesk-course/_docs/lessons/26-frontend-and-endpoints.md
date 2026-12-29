## Build one complete screen

Start with a login screen and a projects screen. The projects screen needs four visible states: loading, data, empty, and error. A blank screen is not a useful error message.

The HTML below is a small browser exercise. Put it inside a frontend page served by your running app, or adapt the same behavior to that app's UI framework. It is not meant to run inside this static documentation site.

```html
<section aria-labelledby="projects-heading">
  <h1 id="projects-heading">My projects</h1>
  <p id="state" role="status">Loading projects…</p>
  <ul id="projects"></ul>
</section>
<script>
async function loadProjects() {
  const state = document.querySelector('#state')
  const list = document.querySelector('#projects')
  list.replaceChildren()
  try {
    const response = await fetch('/api/my-projects', {
      credentials: 'include', cache: 'no-store',
    })
    if (response.status === 401) {
      state.textContent = 'Please sign in to view your projects.'
      return
    }
    if (!response.ok) throw new Error('Request failed')
    const result = await response.json()
    state.textContent = result.docs.length ? 'Your latest projects' : 'No projects yet.'
    for (const project of result.docs) {
      const item = document.createElement('li')
      item.textContent = project.title
      list.append(item)
    }
  } catch {
    state.textContent = 'Projects could not load. Please retry.'
  }
}
loadProjects()
</script>
```

Using `textContent` avoids treating a project title as HTML. Add pagination for the full collection; this exercise shows the latest 20 records only.

## The complete endpoint

<!-- include: examples/studiodesk/src/endpoints/myProjects.ts -->

Register it in the root config's `endpoints` array. Its default public path is `/api/my-projects`. It uses the authenticated request, fresh active-user validation, bounded pagination, and explicit access enforcement. It does not return the privileged internal user lookup.

For ordinary create and update operations, you can use the generated collection endpoints. Keep the account and field restrictions in the collection itself.

```js
async function createProject(accountID, title) {
  const response = await fetch('/api/projects', {
    method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ account: accountID, title, status: 'planned' }),
  })
  if (!response.ok) throw new Error('Project could not be created.')
  return response.json()
}
```

The submitted account remains untrusted until `createInAccount` checks it. A custom endpoint is useful when an action involves business steps, such as accepting an invitation. It is not automatically safer than a generated endpoint.

## Build it

Add login, project list, create form, edit form, and account selector. Clear account-scoped frontend state when switching accounts or signing out. Disable edit controls for viewers for clarity, then prove the server also denies a direct viewer update.

## Check your work

A Green editor can create and update Green projects. A viewer sees a useful list but cannot persist an edit. Expired login produces a sign-in message instead of an unexplained empty screen.

## If you get stuck

A 404 suggests missing endpoint registration or an incorrect URL. A 401 suggests no active identity. A 403, empty result, or hidden document may come from the collection's access rule. Check the server decision before changing the UI.
