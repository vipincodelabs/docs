# GitHub Actions, one lesson at a time

Open **index.html** in a browser. No install or build is needed to read the course.

The 12 lessons use simple English, a small shop app as a running example, copyable YAML, practice tasks, and answers you can reveal. Every lesson links back to the table of contents and to the next lesson. Search and progress tracking use plain JavaScript. Progress stays in your browser when storage is available; browsers may handle storage differently when opening local files.

This directory is a static learning site, not a Next.js or TanStack Start app. Those app workflows are templates in `examples/` and are explained in lessons 6 and 7.

## Start here

1. Open `index.html` and read lesson 1.
2. Follow lesson 3 to create a GitHub repository and push these files.
3. Open the repository's **Actions** tab to see the two included workflows.
4. Follow the app lessons in a separate Next.js or TanStack Start repository.

## Included workflows

- `.github/workflows/first-workflow.yml` prints two messages after a push, or when manually started.
- `.github/workflows/check-learning-site.yml` checks the lesson pages and local links on pushes and pull requests, or when manually started.

A local commit alone does not trigger these workflows. They start after a matching event reaches GitHub. Nothing has been pushed or deployed for you.

## Check the site locally

With Node.js installed, run:

```sh
node scripts/check-site.mjs
```

This checks local links and lesson structure. It does not check external websites or run a Next.js or TanStack build.

## Edit the course

- `index.html`: main table of contents
- `lessons/`: 12 standalone HTML lessons
- `assets/styles.css`: layout and colors
- `assets/app.js`: search, copy buttons, and progress
- `examples/`: app CI templates; remove `.example` after copying into an app's `.github/workflows/` folder
- `scripts/check-site.mjs`: the same check used locally and by GitHub Actions

The lessons link to official GitHub, Next.js, and TanStack documentation. Action tags were checked on 7 December 2026. The examples use GitHub-hosted runners, npm, Node.js 24, and actions/checkout and actions/setup-node v7. Match Node.js to your app's supported version. For a production repository, consider pinning reviewed actions to full commit SHAs.
