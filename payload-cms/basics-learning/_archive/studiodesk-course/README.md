# Payload Fieldnotes

Open [index.html](index.html) for the course. It links to 36 separate HTML chapters in `_docs/chapters/`, in learning order. The layout includes a chapter sidebar, search, light/dark themes, copyable code, previous/next navigation, print styles, and browser-local progress when storage is available.

The project-based course uses simple English and follows StudioDesk, a team workspace with users, accounts, memberships, projects, and tasks. Eleven chapters focus on authentication and permissions. The later chapters cover production structure, migrations, services, builds, deployment, testing, and operations.

The course works offline by opening index.html. Browser rules for direct file URLs can limit shared progress or automatic clipboard access; lessons and links remain usable. For consistent browser storage, optionally serve this folder with an HTTP server you already use. Do not expose app secrets if serving a larger workspace.

## Files

- `index.html`: main course homepage.
- `_docs/chapters/*.html`: finished chapter pages.
- `_docs/assets/`: shared local styles and behavior.
- `_docs/lessons/*.md`: editable authoring sources, compiled into HTML.
- `_docs/course.json`: chapter metadata and official source links.
- `_docs/examples/studiodesk/`: reference core to integrate into a generated Payload app.
- `tools/build-course.cjs`: dependency-free HTML generator.
- `tools/validate-course.cjs`: structure, navigation, and local-link checks.

## Rebuild and validate

```powershell
node tools/build-course.cjs
node tools/validate-course.cjs
```

Research checked 9 December 2026 using Context7 `/payloadcms/payload` and official Payload documentation. Each chapter has official reading links. Package compatibility follows the app scaffold and its lockfile. The reference code is a documentation example, not a scaffolded, runtime-tested application; its README lists integration steps and extension boundaries.
