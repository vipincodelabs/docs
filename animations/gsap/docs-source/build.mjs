// Builds ../docs from content/*.md and examples/**/*.tsx.   Run: npm run build
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import hljs from "highlight.js";
import { Marked } from "marked";

const root = dirname(fileURLToPath(import.meta.url));
process.chdir(root);
const out = process.env.OUT ?? join(root, "../docs");
mkdirSync(join(out, "assets"), { recursive: true });
const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------- live demos ----------
const files = readdirSync("examples", { withFileTypes: true }).filter((d) => d.isDirectory())
  .flatMap((d) => readdirSync(`examples/${d.name}`).map((f) => `${d.name}/${f.replace(".tsx", "")}`))
  .filter((id) => id !== "projects/motion-kit");
writeFileSync(".registry.ts", `import type { ComponentType } from "react";\n${files.map((f, i) => `import D${i} from "./examples/${f}";`).join("\n")}\nexport const demos: Record<string, ComponentType> = {\n${files.map((f, i) => `  "${f}": D${i},`).join("\n")}\n};\n`);
await build({ entryPoints: ["demo-host.tsx"], bundle: true, minify: true, format: "iife", jsx: "automatic", target: "es2022", outfile: join(out, "assets/demos.js"), define: { "process.env.NODE_ENV": '"production"' }, legalComments: "none", logOverride: { "ignored-bare-import": "silent" } });
const tw = spawnSync(process.execPath, ["node_modules/@tailwindcss/cli/dist/index.mjs", "-i", "demos.css", "-o", join(out, "assets/demos.css"), "--minify"], { encoding: "utf8" });
if (tw.status !== 0) throw new Error(tw.stderr);
writeFileSync(join(out, "demo.html"), `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>GSAP demo</title><link rel="stylesheet" href="assets/demos.css"></head><body><div id="root"></div><script src="assets/demos.js"></script></body></html>\n`);
writeFileSync(join(out, "assets/docs.css"), read("assets/base.css") + read("assets/extra.css"));
writeFileSync(join(out, "assets/docs.js"), read("assets/base.js").replace("database-notebook-progress-v1", "gsap-notebook-progress-v1") + read("assets/extra.js"));

// ---------- pages ----------
const used = new Set();
const usedNext = new Set();
const slug = (s) => s.toLowerCase().replace(/<[^>]+>|&\w+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const codeBlock = (label, code, lang = "tsx") => {
  const l = hljs.getLanguage(lang) ? lang : "plaintext";
  return `<div class="code-block"><div class="code-label"><span>${esc(label)}</span></div><pre tabindex="0"><code>${hljs.highlight(code.trimEnd(), { language: l }).value}</code></pre></div>\n`;
};
const cleanRegions = (code) => code.replace(/^\s*\/\/ #(end)?region.*\n/gm, "");
const region = (code, name) => {
  const m = code.match(new RegExp(`// #region ${name}\\n([\\s\\S]*?)// #endregion`));
  if (!m) throw new Error(`No region ${name}`);
  return m[1];
};
const demoBox = (id, height, full) => {
  if (!files.includes(id)) throw new Error(`Unknown demo ${id}`);
  used.add(id);
  const url = `demo.html?d=${id}${full ? "&amp;full" : ""}`;
  return `<div class="demo"><div class="demo-bar"><strong>Live demo${full && id.split("/")[0] !== "projects" ? ": scroll or move inside the box" : ""}</strong><button type="button">Play again</button><a href="${url}" target="_blank" rel="noopener">Open full page</a></div><iframe src="${url}" title="Live demo: ${id.split("/")[1].replace(/-/g, " ")}" loading="lazy" style="height:${height}px"></iframe></div>\n`;
};
const md = new Marked({
  renderer: {
    code({ text, lang }) {
      const [language, ...label] = (lang ?? "").split(" ");
      return codeBlock(label.join(" ") || { tsx: "React", ts: "TypeScript", bash: "Terminal", css: "CSS", text: "Plan" }[language] || "Code", text, language);
    },
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens);
      return `<h${depth} id="${slug(html)}">${html}</h${depth}>\n`;
    },
    table(token) {
      const row = (cells, tag) => `<tr>${cells.map((c) => `<${tag}${tag === "th" ? ' scope="col"' : ""}>${this.parser.parseInline(c.tokens)}</${tag}>`).join("")}</tr>`;
      return `<div class="table-wrap"><table><thead>${row(token.header, "th")}</thead><tbody>${token.rows.map((r) => row(r, "td")).join("")}</tbody></table></div>\n`;
    },
  },
});
const names = { build: "What we build", use: "Where it is useful", props: "Important GSAP parts", how: "How the timeline works", custom: "How to change it", mistake: "Common mistakes and fixes", task: "Your task" };

function render(source) {
  const html = [];
  let buffer = [];
  const flush = () => { if (buffer.length) html.push(md.parse(buffer.join("\n"))); buffer = []; };
  const lines = source.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^::(\w+)\s*(.*)$/);
    if (!m) { buffer.push(lines[i]); continue; }
    flush();
    const [, kind, rest] = m;
    const args = rest.split(" ");
    if (kind === "demo") html.push(demoBox(args[0], args[1], args[2] === "full"));
    else if (kind === "code") html.push(codeBlock(`${args[0].split("/").pop()}.tsx`, read(`examples/${args[0]}.tsx`)));
    else if (kind === "region") html.push(codeBlock(`${args[0].split("/").pop()}.tsx: ${args[1]}`, region(read(`examples/${args[0]}.tsx`), args[1])));
    else if (kind === "full") html.push(`<details class="code-file"><summary>Show the complete file: ${args[0].split("/").pop()}.tsx</summary>${codeBlock(`${args[0].split("/").pop()}.tsx`, cleanRegions(read(`examples/${args[0]}.tsx`)))}</details>\n`);
    else if (kind === "next") { usedNext.add(args[0]); html.push(codeBlock(args[0], read(`next-app/${args[0]}`), args[0].split(".").pop())); }
    else if (kind === "note") html.push(`<aside class="note">${md.parse(rest)}</aside>\n`);
    else if (kind === "svg") html.push(read(`content/${args[0]}.svg`));
    else if (kind === "qa") {
      const [q, a] = rest.split(" => ");
      if (!a) throw new Error(`Bad qa: ${rest}`);
      html.push(`<div class="exercise"><p>${md.parseInline(q)}</p><details><summary>Check your answer</summary>${md.parse(a)}</details></div>\n`);
    } else if (kind === "ex") { // full example: demo + code + seven parts
      const parts = [];
      while (lines[++i] !== "::end") {
        if (i >= lines.length) throw new Error(`Missing ::end for ${rest}`);
        const p = lines[i].match(/^(build|use|props|how|custom|mistake|task): ?(.*)$/);
        if (p) parts.push([p[1], p[2]]);
        else if (parts.length) parts.at(-1)[1] += `\n${lines[i]}`;
      }
      const missing = Object.keys(names).filter((k) => !parts.some((p) => p[0] === k));
      if (missing.length) throw new Error(`${args[0]} misses ${missing}`);
      const dl = (keys) => `<dl class="parts">${parts.filter((p) => keys.includes(p[0])).map(([k, v]) => `<div><dt>${names[k]}</dt><dd>${md.parse(v)}</dd></div>`).join("")}</dl>\n`;
      html.push(dl(["build", "use"]), demoBox(args[0], args[1], args[2] === "full"), codeBlock(`${args[0].split("/").pop()}.tsx`, read(`examples/${args[0]}.tsx`)), dl(["props", "how", "custom", "mistake", "task"]));
    } else throw new Error(`Unknown directive ::${kind}`);
  }
  flush();
  return html.join("");
}

const pages = readdirSync("content").filter((f) => f.endsWith(".md")).sort().map((file) => {
  const [, head, body] = read(`content/${file}`).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = Object.fromEntries(head.split("\n").map((l) => { const i = l.indexOf(": "); return [l.slice(0, i), l.slice(i + 2)]; }));
  return { ...meta, body, id: file.replace(".md", ""), href: file.replace(".md", ".html"), n: file.slice(0, 2) };
});
const shell = (title, description, inner, aside = "") => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(description)}">
<title>${esc(title)} · GSAP Notebook</title><link rel="stylesheet" href="assets/docs.css">
<script src="assets/docs.js" defer></script></head>
<body><a class="skip" href="#main">Skip to lesson</a>
<header class="topbar"><a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">g.</span> GSAP Notebook</a>
<nav aria-label="Shortcuts"><a href="05-basic-animations.html">Examples</a><a href="07-scrolltrigger.html">ScrollTrigger</a><a href="13-project-portfolio.html">Projects</a><a href="https://gsap.com/docs/v3/">Official docs</a></nav></header>
<div class="layout${aside ? "" : " no-sidebar"}">${aside}<main id="main">${inner}</main></div>
<footer class="site-footer">Watch it. Change one number. Explain what happened.<br><a href="index.html">Back to all chapters</a></footer>
</body></html>
`;
const sidebar = (current) => {
  let group = "";
  const items = pages.map((p) => {
    const head = p.group !== group ? `<li class="group">${esc((group = p.group))}</li>` : "";
    return `${head}<li><a${p === current ? ' aria-current="page"' : ""} href="${p.href}"><span>${p.n}</span>${esc(p.title)}</a></li>`;
  }).join("");
  return `<aside class="sidebar"><details open><summary>All chapters</summary><nav aria-label="Chapter navigation"><a class="course-home" href="index.html">Course index</a><ol>${items}</ol></nav></details></aside>`;
};

pages.forEach((page, i) => {
  const body = render(page.body);
  const toc = [...body.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => `<li><a href="#${m[1]}">${m[2].replace(/<[^>]+>/g, "").replace(/^\d+\. /, "")}</a></li>`).join("");
  const prev = pages[i - 1], next = pages[i + 1];
  const inner = `<div class="breadcrumb"><a href="index.html">Course index</a> / Chapter ${+page.n}</div><h1>${esc(page.title)}</h1><p class="lead">${md.parseInline(page.lead)}</p>
<div class="motion-warning" hidden><p><strong>Your computer asks for reduced motion.</strong> GSAP does not follow that setting by itself, so each demo waits until you start it. Some big demos stay still on purpose. To see them move on Windows, open Settings, Accessibility, Visual effects, and turn on Animation effects. Then reload.</p></div>
<h3>On this page</h3><ol class="toc">${toc}</ol><article class="lesson">${body}</article>
<div class="lesson-end"><button type="button" class="mark-done" data-lesson="${page.id}" aria-pressed="false">Mark lesson complete</button><span class="progress-note">Progress is saved in this browser.</span><span class="progress-status" role="status"></span></div>
<nav class="pager" aria-label="Lesson pages">${prev ? `<a href="${prev.href}"><small>← Previous</small>${esc(prev.title)}</a>` : `<a href="index.html"><small>← Overview</small>Course index</a>`}${next ? `<a href="${next.href}"><small>Next →</small>${esc(next.title)}</a>` : `<a href="index.html"><small>Finished</small>Course index</a>`}</nav>`;
  writeFileSync(join(out, page.href), shell(page.title, page.lead, inner, sidebar(page)));
});

const cards = pages.map((p) => `<li class="chapter-card" data-search="${esc([p.title, p.lead, ...[...p.body.matchAll(/^## (.*)$/gm)].map((m) => m[1])].join(" ").toLowerCase())}" data-lesson="${p.id}"><a href="${p.href}"><span class="chapter-number">${p.n}</span><span><h3>${esc(p.title)}</h3><p>${md.parseInline(p.lead)}</p></span><span class="completion" aria-label="Completed"></span></a></li>`).join("");
writeFileSync(join(out, "index.html"), shell("Learn GSAP", "Learn GSAP with React and Next.js in simple English with live examples.", `<h1>Learn GSAP, from first tween to full website</h1><p class="lead">GSAP is a JavaScript animation library that is very good at timelines and scroll effects. This course uses simple English, live demos, and code you can copy into a Next.js project.</p>
<div class="meta"><span>${pages.length} chapters</span><span>${files.length} live demos</span><span>GSAP 3.15, React 19, Next.js 16, Tailwind 4</span></div>
<div class="motion-warning" hidden><p><strong>Your computer asks for reduced motion.</strong> GSAP does not follow that setting by itself, so each demo waits until you start it. Some big demos stay still on purpose. To see them move on Windows, open Settings, Accessibility, Visual effects, and turn on Animation effects. Then reload.</p></div>
<div class="callout"><strong>How to use this course</strong><p>Watch the demo first. Guess which property makes it move. Then read the code, change one number, and look again. Do the task before you open the answer.</p></div>
<h2>Chapters</h2><label class="search-label" for="chapter-search">Find a chapter</label><input class="chapter-search" id="chapter-search" type="search" placeholder="Try modal, pin, stagger, cleanup…" autocomplete="off"><p id="search-status" class="muted" aria-live="polite">${pages.length} chapters</p><ol class="chapter-list">${cards}</ol>`));

// ---------- checks ----------
const unused = files.filter((f) => !used.has(f));
if (unused.length) console.warn("Demos not shown on any page:", unused.join(", "));
for (const page of [...pages.map((p) => p.href), "index.html"]) {
  const html = read(join(out, page));
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(href)) continue;
    const [path, hash] = href.split("#");
    const target = path.split("?")[0] || page;
    if (!existsSync(join(out, target))) console.warn(`${page}: broken link ${href}`);
    else if (hash && !read(join(out, target)).includes(`id="${hash}"`)) console.warn(`${page}: missing anchor ${href}`);
  }
}
console.log(`Built ${pages.length} pages and ${files.length} demos into ${out}`);
