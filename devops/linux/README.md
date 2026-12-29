# Linux Lab

Open `index.html` in a browser. No install, web server, or build step is needed to read the guide.

The course has 16 linked lessons in simple English. It covers Linux skills useful before Docker, plus a command reference and a local web-server practice project. Every lesson links to the table of contents, the previous lesson, and the next lesson.

Read the setup lesson first. Linux exercises belong in the Linux terminal and use `~/linux-docker-lab`. Windows PowerShell commands are clearly labelled. Package installation examples are for Ubuntu and Debian. The course does not install Docker.

The HTML, CSS, and JavaScript are local and work offline. Official reference links need internet access. Search and optional copy buttons use JavaScript; the lessons and links work without it. Copy availability depends on browser permissions.

## Editing the course

Lesson content and HTML templates live in `tools/build.mjs`. Styles and browser enhancements live in `assets/`.

After editing the generator, run `node tools/build.mjs` from this folder. This requires Node.js only for rebuilding; readers do not need Node.js. The command rewrites the generated index, lesson pages, and command reference.

The examples were prepared against official documentation on 7 December 2026. Linux distribution differences and setup-specific steps are called out in the lessons.
