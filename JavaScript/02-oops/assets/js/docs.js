/* ==========================================================================
   JS OOP Deep Dive — shared docs engine
   - COURSE data (single source of truth for index + sidebar + pager)
   - theme toggle, sidebar, table of contents, scroll spy
   - JavaScript syntax highlighter
   - runnable code playgrounds with a fake console
   - quizzes and progress tracking (localStorage)
   To publish a new chapter: create chapters/0X-name.html and set
   `available: true` for it below.
   Other courses (for example ../01-basics) reuse this file: they load a
   small script first that sets  window.DOCS_CONFIG = { course: [...],
   progressKey: "..." }  and then this file uses their list instead.
   ========================================================================== */

const OOP_COURSE = [
  {
    id: "ch1", num: 1, file: "01-getting-started.html", available: true,
    title: "Getting Started", time: "~60 min",
    desc: "What OOP is, why it exists, the four pillars, how JavaScript does OOP, and your setup.",
    topics: [
      ["what-is-oop", "What is OOP?"],
      ["procedural-vs-oop", "Procedural vs OOP", true],
      ["four-pillars", "The Four Pillars of OOP"],
      ["js-oop", "How JavaScript Does OOP", true],
      ["stack-heap", "Under the Hood: Stack & Heap", true],
      ["setup", "Setting Up the Dev Environment"],
      ["structure", "Course Structure & Learning Path"],
      ["cheat-sheet", "Cheat Sheet"],
      ["quiz", "Quiz"],
      ["exercise", "Exercise"],
    ],
  },
  {
    id: "ch2", num: 2, file: "02-objects.html", available: true,
    title: "Objects", time: "~2 hrs",
    desc: "Creating objects in every way, value vs reference, privacy with closures, getters and setters.",
    topics: [
      ["object-literals", "Object Literals (shorthand & computed keys)"],
      ["factories", "Factory Functions"],
      ["constructors", "Constructor Functions & the new keyword"],
      ["constructor-property", "The constructor Property"],
      ["functions-are-objects", "Functions are Objects"],
      ["this-keyword", "The this Keyword: call, apply, bind & arrows", true],
      ["value-vs-reference", "Value vs Reference Types"],
      ["copying-objects", "Copying Objects: spread vs structuredClone", true],
      ["adding-removing", "Adding & Removing Properties (?. and ??)"],
      ["enumerating", "Enumerating Properties (keys, entries, hasOwn)"],
      ["abstraction", "Abstraction"],
      ["private-closures", "Private Properties with Closures"],
      ["getters-setters", "Getters & Setters (defineProperty)"],
      ["immutability", "Immutability: freeze, seal, preventExtensions", true],
      ["cheat-sheet", "Cheat Sheet"],
      ["quiz", "Quiz"],
      ["exercise", "Exercise: Stopwatch"],
    ],
  },
  {
    id: "ch3", num: 3, file: "03-prototypes.html", available: true,
    title: "Prototypes", time: "~1.5 hrs",
    desc: "The secret engine behind every JavaScript object: the prototype chain.",
    topics: [
      ["inheritance", "What is Inheritance?"],
      ["prototypes", "Prototypes & the Prototype Chain"],
      ["multilevel", "Multilevel Inheritance"],
      ["property-descriptors", "Property Descriptors"],
      ["constructor-prototypes", "Constructor Prototypes"],
      ["prototype-vs-instance", "Prototype vs Instance Members"],
      ["iterating", "Iterating Instance & Prototype Members"],
      ["object-create", "Object.create & Null-Prototype Objects", true],
      ["modern-apis", "getPrototypeOf, setPrototypeOf & instanceof", true],
      ["builtins", "Avoid Extending Built-ins & Prototype Pollution"],
      ["cheat-sheet", "Cheat Sheet"],
      ["quiz", "Quiz"],
      ["exercise", "Exercise: Prototype Stopwatch"],
    ],
  },
  {
    id: "ch4", num: 4, file: "04-prototypical-inheritance.html", available: true,
    title: "Prototypical Inheritance", time: "~2 hrs",
    desc: "Build inheritance by hand, override methods, polymorphism, and when NOT to inherit.",
    topics: [
      ["own-inheritance", "Creating Your Own Prototypical Inheritance"],
      ["reset-constructor", "Resetting the Constructor"],
      ["super-constructor", "Calling the Super Constructor"],
      ["intermediate-function", "Intermediate Function Inheritance"],
      ["method-overriding", "Method Overriding"],
      ["polymorphism", "Polymorphism"],
      ["when-to-use", "When to Use Inheritance"],
      ["composition", "Composition over Inheritance", true],
      ["mixins", "Mixins"],
      ["cheat-sheet", "Cheat Sheet"],
      ["quiz", "Quiz"],
      ["exercise", "Exercise 1: UI Widgets"],
      ["exercise-2", "Exercise 2: Abilities with Mixins"],
    ],
  },
  {
    id: "ch5", num: 5, file: "05-es6-classes.html", available: true,
    title: "ES6+ Classes", time: "~3 hrs",
    desc: "Modern class syntax, from the basics to private #fields and static blocks.",
    topics: [
      ["classes", "ES6 Classes"],
      ["hoisting", "Hoisting & the Temporal Dead Zone"],
      ["this-in-classes", "The this Keyword in Classes"],
      ["class-fields", "Class Fields & Arrow-Function Methods", true],
      ["getters-setters", "Getters & Setters"],
      ["static", "Static Methods, Static Fields & Static Blocks", true],
      ["private-symbols", "Private Members using Symbols"],
      ["private-weakmaps", "Private Members using WeakMaps"],
      ["private-fields", "True Private #fields and #methods", true],
      ["extends-super", "Inheritance: extends & super"],
      ["method-overriding", "Method Overriding (super & class mixins)"],
      ["abstract", "Abstract Classes & new.target", true],
      ["extending-builtins", "Extending Built-ins: Error & Array", true],
      ["cheat-sheet", "Cheat Sheet"],
      ["quiz", "Quiz"],
      ["exercise", "Exercise 1: Stack"],
      ["exercise-2", "Exercise 2: Private Stopwatch"],
    ],
  },
  {
    id: "ch6", num: 6, file: "06-modules-tooling.html", available: true,
    title: "Modules & Tooling", time: "~2.5 hrs",
    desc: "Split code into modules, and the tools that turn it into production code.",
    topics: [
      ["why-modules", "Why Modules?"],
      ["module-history", "A Short History: IIFE → CommonJS → AMD → ESM", true],
      ["commonjs", "CommonJS Modules"],
      ["es-modules", "ES Modules"],
      ["how-esm-works", "How ES Modules Work: Live Bindings & Loading", true],
      ["classes-in-modules", "Organizing Classes in Modules", true],
      ["dynamic-import", "Dynamic import() & Top-level await", true],
      ["esm-in-node", "ESM in Node.js & package.json \"type\"", true],
      ["tooling", "Tooling Overview: npm & the Build Step"],
      ["babel", "Babel"],
      ["webpack", "Webpack"],
      ["vite", "Vite & Modern Bundlers", true],
      ["cheat-sheet", "Cheat Sheet"],
      ["quiz", "Quiz"],
      ["exercise", "Exercise 1: Modular Shapes Library"],
      ["exercise-2", "Exercise 2: Build Your Own require()"],
    ],
  },
  {
    id: "ch7", num: 7, file: "07-advanced-objects.html", available: true, isNew: true,
    title: "Advanced Object Features", time: "~3 hrs",
    desc: "The power tools: Symbols, iterators, generators, Proxy, Reflect and weak references.",
    topics: [
      ["symbols", "Symbols: Unique Property Keys"],
      ["well-known-symbols", "Well-known Symbols (toPrimitive, toStringTag, species)", true],
      ["iterators", "The Iteration Protocol & Symbol.iterator", true],
      ["iterable-classes", "Making Your Own Classes Iterable", true],
      ["generators", "Generators: Functions That Pause", true],
      ["generators-in-classes", "Generators in Classes & yield*", true],
      ["async-iteration", "Async Iterators & for await", true],
      ["proxy", "Proxy: Intercepting Objects", true],
      ["proxy-recipes", "Proxy Recipes & Gotchas", true],
      ["reflect", "The Reflect API", true],
      ["weak-memory", "WeakMap, WeakRef & Memory", true],
      ["cheat-sheet", "Cheat Sheet"],
      ["quiz", "Quiz"],
      ["exercise", "Exercise 1: Validated Model"],
      ["exercise-2", "Exercise 2: Iterable Playlist"],
    ],
  },
  {
    id: "ch8", num: 8, file: "08-design-patterns.html", available: true, isNew: true,
    title: "SOLID & Design Patterns", time: "~3 hrs",
    desc: "Write OOP code that stays clean when the project grows: SOLID, classic patterns and dependency injection.",
    topics: [
      ["good-design", "Good Design: Coupling & Cohesion", true],
      ["srp", "S: Single Responsibility"],
      ["ocp", "O: Open/Closed"],
      ["lsp", "L: Liskov Substitution"],
      ["isp", "I: Interface Segregation"],
      ["dip", "D: Dependency Inversion"],
      ["patterns-intro", "What Is a Design Pattern?"],
      ["singleton", "Singleton & the Module Pattern"],
      ["factory", "Factory Pattern"],
      ["builder", "Builder Pattern", true],
      ["observer", "Observer / Event Emitter"],
      ["strategy", "Strategy Pattern"],
      ["decorator", "Decorator Pattern"],
      ["adapter", "Adapter & Facade", true],
      ["composite", "Composite & Iterator"],
      ["dependency-injection", "Dependency Injection"],
      ["when-not", "When NOT to Use Patterns (KISS, YAGNI)", true],
      ["cheat-sheet", "Cheat Sheet"],
      ["quiz", "Quiz"],
      ["exercise", "Exercise 1: Notification Center"],
      ["exercise-2", "Exercise 2: Refactor the Checkout"],
    ],
  },
  {
    id: "ch9", num: 9, file: "09-capstone.html", available: true, isNew: true,
    title: "Capstone Project", time: "~3 hrs",
    desc: "Plan, draw (UML), build, test and change a real multi-file app: Shelf, a mini library.",
    topics: [
      ["project-overview", "The Project: Shelf, a Mini Library"],
      ["requirements", "Requirements & User Stories"],
      ["uml", "UML Class Diagrams in 10 Minutes", true],
      ["design", "Designing Shelf: Classes & Relationships"],
      ["project-setup", "Project Structure & Modules"],
      ["step-items", "Step 1: Items (Abstract Class & Polymorphism)"],
      ["step-members", "Step 2: Members & Custom Errors"],
      ["step-catalog", "Step 3: The Catalog (Repository & Generators)"],
      ["step-loans", "Step 4: Loans & an Injected Clock"],
      ["step-fines", "Step 5: Fine Policies (Strategy & Decorator)"],
      ["step-events", "Step 6: The Event Bus (Observer)"],
      ["step-library", "Step 7: The Library (Facade with the Rules)"],
      ["step-run", "Step 8: Wire It Up & Run It"],
      ["testing", "Testing Your Classes", true],
      ["refactoring", "Change Requests & Refactoring with Patterns"],
      ["design-review", "Design Review: A SOLID Checklist"],
      ["next-steps", "What to Learn Next (TypeScript, testing)"],
      ["cheat-sheet", "Cheat Sheet"],
      ["quiz", "Quiz"],
      ["exercise", "Exercise 1: Loan Renewals"],
      ["exercise-2", "Exercise 2: Build a Task Board"],
    ],
  },
];

/* a page can plug in another course (see the note at the top) */
const DOCS_CONFIG = globalThis.DOCS_CONFIG || {};
const COURSE = DOCS_CONFIG.course || OOP_COURSE;
const DEFAULT_LANG = DOCS_CONFIG.defaultLang || "js";

/* ---------------- helpers ---------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ROOT = document.body.dataset.root || ".";
const CURRENT = document.body.dataset.chapter || "";
const chapterHref = (c) => `${ROOT}/chapters/${c.file}`;

/* ---------------- progress (localStorage) ---------------- */
const Progress = {
  key: DOCS_CONFIG.progressKey || "js-oop-docs-progress",
  read() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch { return {}; } },
  isDone(id) { return !!this.read()[id]; },
  set(id, done) { const p = this.read(); if (done) p[id] = Date.now(); else delete p[id]; localStorage.setItem(this.key, JSON.stringify(p)); },
};

/* ---------------- theme ---------------- */
function initTheme() {
  const btn = $("#theme-btn");
  const apply = (t) => {
    document.documentElement.dataset.theme = t;
    if (btn) btn.textContent = t === "light" ? "🌙" : "☀️";
  };
  apply(document.documentElement.dataset.theme || "dark");
  btn?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem("js-oop-theme", next);
    apply(next);
  });
}

/* ---------------- sidebar ---------------- */
function buildSidebar() {
  const el = $("#sidebar");
  if (!el) return;
  let html = `<div class="side-title">Course</div>`;
  html += `<div class="side-chapter"><a href="${ROOT}/../index.html"><span class="side-num">←</span>All topics</a></div>`;
  html += `<div class="side-chapter"><a href="${ROOT}/index.html"><span class="side-num">⌂</span>Home</a></div>`;
  for (const c of COURSE) {
    const cls = ["side-chapter", c.id === CURRENT ? "current" : "", c.available ? "" : "locked", Progress.isDone(c.id) ? "done" : ""].join(" ");
    const num = Progress.isDone(c.id) ? "✓" : c.num;
    const newBadge = c.isNew ? ` <span class="badge new">new</span>` : "";
    if (c.available) {
      html += `<div class="${cls}"><a href="${chapterHref(c)}"><span class="side-num">${num}</span><span>${esc(c.title)}${newBadge}</span></a>`;
      if (c.id === CURRENT) {
        html += `<ul class="side-sub">` + c.topics.filter((t) => t[0]).map((t) =>
          `<li><a href="#${t[0]}" data-spy="${t[0]}">${esc(t[1])}</a></li>`).join("") + `</ul>`;
      }
      html += `</div>`;
    } else {
      html += `<div class="${cls}"><span title="Coming soon"><span class="side-num">${num}</span><span>${esc(c.title)}${newBadge}</span></span></div>`;
    }
  }
  el.innerHTML = html;
  $("#menu-btn")?.addEventListener("click", () => document.body.classList.toggle("nav-open"));
  el.addEventListener("click", (e) => { if (e.target.closest("a")) document.body.classList.remove("nav-open"); });
}

/* ---------------- headings, TOC, scroll spy ---------------- */
function slug(text) { return text.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60); }

function buildToc() {
  const main = $(".content");
  const toc = $("#toc");
  if (!main) return;
  const heads = $$("h2, h3", main);
  heads.forEach((h) => {
    if (!h.id) h.id = slug(h.textContent);
    const a = document.createElement("a");
    a.href = `#${h.id}`; a.className = "anchor"; a.textContent = "#"; a.setAttribute("aria-hidden", "true");
    h.appendChild(a);
  });
  if (toc) {
    toc.innerHTML = `<div class="toc-title">On this page</div><ul>` + heads.map((h) => {
      const text = [...h.childNodes].filter((n) => !(n.classList && (n.classList.contains("anchor") || n.classList.contains("sec-num") || n.classList.contains("badge")))).map((n) => n.textContent).join("").trim();
      return `<li class="${h.tagName.toLowerCase()}"><a href="#${h.id}" data-spy="${h.id}">${esc(text)}</a></li>`;
    }).join("") + `</ul>`;
  }
  // scroll spy: highlight the heading closest to the top
  const links = $$("[data-spy]");
  const onScroll = () => {
    let current = heads[0]?.id;
    for (const h of heads) { if (h.getBoundingClientRect().top < 140) current = h.id; else break; }
    // for the sidebar, map h3 to its parent h2
    let currentH2 = null;
    for (const h of heads) { if (h.tagName === "H2" && h.getBoundingClientRect().top < 140) currentH2 = h.id; }
    links.forEach((a) => {
      const id = a.dataset.spy;
      a.classList.toggle("active", id === current || (a.closest("#sidebar") && id === currentH2));
    });
    const bar = $("#read-progress");
    if (bar) {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------------- syntax highlighter ---------------- */
const JS_KW = new Set("as async await break case catch class const continue debugger default delete do else export extends finally for from function get if import in instanceof let new of return set static super switch this throw try typeof var void while with yield".split(" "));
const JS_LIT = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);
const JS_BUILTIN = new Set("parseInt parseFloat isNaN isFinite Intl performance console Object Array Function String Number Boolean Symbol BigInt Map Set WeakMap WeakSet WeakRef Promise Math JSON Date Error TypeError RangeError SyntaxError ReferenceError Reflect Proxy window document globalThis require module exports process structuredClone setTimeout setInterval clearInterval clearTimeout localStorage".split(" "));
const JS_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(\b0[xX][\da-fA-F]+\b|\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?\b)|(#?[A-Za-z_$][\w$]*)|(=>|\.{3}|[{}()[\];,.<>!=+\-*/%&|^~?:]+)/g;

/* extra words for TypeScript (used when data-lang="ts") */
const TS_KW = new Set("abstract accessor asserts declare enum implements infer interface is keyof namespace override private protected public readonly satisfies type unique using".split(" "));
const TS_TYPES = new Set("any unknown never string number boolean bigint symbol object void".split(" "));

function highlightJS(src, ts = false) {
  let out = "", last = 0, prevTok = "", m;
  JS_RE.lastIndex = 0;
  while ((m = JS_RE.exec(src))) {
    out += esc(src.slice(last, m.index));
    last = JS_RE.lastIndex;
    const [tok, com, str, num, word, punc] = m;
    let cls = "";
    if (com) cls = "com";
    else if (str) cls = "str";
    else if (num) cls = "num";
    else if (word) {
      const after = src.slice(last).match(/^\s*(\S)/);
      const nextCh = after ? after[1] : "";
      if (prevTok === "." || word[0] === "#") cls = nextCh === "(" ? "fn" : "prop";
      else if (JS_KW.has(word)) cls = "kw";
      else if (ts && TS_KW.has(word) && nextCh !== ":" && nextCh !== "(") cls = "kw";
      else if (ts && TS_TYPES.has(word)) cls = "cls";
      else if (JS_LIT.has(word)) cls = "lit";
      else if (JS_BUILTIN.has(word)) cls = "builtin";
      else if (nextCh === "(") cls = "fn";
      else if (/^[A-Z]/.test(word)) cls = "cls";
    } else if (punc) cls = "punc";
    out += cls ? `<span class="tok-${cls}">${esc(tok)}</span>` : esc(tok);
    prevTok = punc ? punc.slice(-1) : tok;
  }
  return out + esc(src.slice(last));
}

function highlightHTML(src) {
  return esc(src)
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tok-com">$1</span>')
    .replace(/(&lt;\/?)([a-zA-Z][\w-]*)([\s\S]*?)(\/?&gt;)/g, (all, open, tag, attrs, close) =>
      `<span class="tok-punc">${open}</span><span class="tok-tag">${tag}</span>` +
      attrs.replace(/([\w-]+)(=)("[^"]*")/g, '<span class="tok-attr">$1</span><span class="tok-punc">$2</span><span class="tok-str">$3</span>') +
      `<span class="tok-punc">${close}</span>`);
}

function highlightShell(src) {
  return src.split("\n").map((line) => {
    if (/^\s*#/.test(line)) return `<span class="tok-com">${esc(line)}</span>`;
    const m = line.match(/^(\$ )(.*)$/);
    if (m) {
      const [cmd, ...rest] = m[2].split(" ");
      return `<span class="tok-prompt">$ </span><span class="tok-fn">${esc(cmd)}</span> ${esc(rest.join(" "))}`;
    }
    return `<span class="tok-com">${esc(line)}</span>`;
  }).join("\n");
}

function highlightJSON(src) {
  return esc(src)
    .replace(/(&quot;|")([^"\n]*?)("|&quot;)(\s*:)/g, '<span class="tok-prop">"$2"</span>$4')
    .replace(/:\s*("[^"\n]*")/g, ': <span class="tok-str">$1</span>');
}

function highlight(code, lang) {
  if (lang === "html") return highlightHTML(code);
  if (lang === "bash" || lang === "shell") return highlightShell(code);
  if (lang === "json") return highlightJSON(code);
  if (lang === "text") return esc(code);
  return highlightJS(code, lang === "ts" || lang === "tsx");
}

const LANG_NAMES = { js: "JavaScript", ts: "TypeScript", tsx: "TSX", json: "JSON", bash: "Terminal", shell: "Terminal", html: "HTML", text: "Text" };

/* Another course can compile code before it runs (TypeScript does this):
   DOCS_CONFIG.prepare(code, info) → Promise<{ js, messages: [{ kind, text }] }>
   DOCS_CONFIG.prepareFiles(files, entry, info) → Promise<{ files, entry, messages }>
   DOCS_CONFIG.compileLangs: the languages that need it, e.g. ["ts"]. */
const needsCompile = (lang) => !!DOCS_CONFIG.prepare && (DOCS_CONFIG.compileLangs || []).includes(lang);

/* ---------------- value formatter for the fake console ---------------- */
function fmt(v, depth = 0, seen = new WeakSet(), top = true) {
  const t = typeof v;
  if (v === null) return `<span class="v-lit">null</span>`;
  if (t === "undefined") return `<span class="v-dim">undefined</span>`;
  if (t === "string") return top ? esc(v) : `<span class="v-str">'${esc(v)}'</span>`;
  if (t === "number" || t === "bigint") return `<span class="v-num">${esc(String(v))}${t === "bigint" ? "n" : ""}</span>`;
  if (t === "boolean") return `<span class="v-lit">${v}</span>`;
  if (t === "symbol") return `<span class="v-str">${esc(v.toString())}</span>`;
  if (t === "function") {
    const src = Function.prototype.toString.call(v);
    if (/^class[\s{]/.test(src)) return `<span class="v-cls">[class ${esc(v.name || "(anonymous)")}]</span>`;
    return `<span class="v-fn">[Function: ${esc(v.name || "(anonymous)")}]</span>`;
  }
  if (seen.has(v)) return `<span class="v-dim">[Circular]</span>`;
  if (v instanceof Error) return `<span class="v-lit">${esc(v.name)}: ${esc(v.message)}</span>`;
  if (v instanceof Date) return `<span class="v-cls">${esc(v.toISOString())}</span>`;
  if (v instanceof RegExp) return `<span class="v-str">${esc(String(v))}</span>`;
  if (typeof Node !== "undefined" && v instanceof Node) return `<span class="v-cls">&lt;${esc(v.nodeName.toLowerCase())}&gt;</span>`;
  if (depth > 2) return `<span class="v-dim">${Array.isArray(v) ? "[Array]" : "[Object]"}</span>`;
  seen.add(v);
  let res;
  if (Array.isArray(v)) {
    const items = v.slice(0, 50).map((x) => fmt(x, depth + 1, seen, false));
    if (v.length > 50) items.push(`<span class="v-dim">… ${v.length - 50} more</span>`);
    res = `[ ${items.join(", ")} ]`;
    if (!v.length) res = "[]";
  } else if (v instanceof Map) {
    res = `<span class="v-cls">Map(${v.size})</span> { ${[...v].map(([k, x]) => `${fmt(k, depth + 1, seen, false)} => ${fmt(x, depth + 1, seen, false)}`).join(", ")} }`;
  } else if (v instanceof Set) {
    res = `<span class="v-cls">Set(${v.size})</span> { ${[...v].map((x) => fmt(x, depth + 1, seen, false)).join(", ")} }`;
  } else if (v instanceof WeakMap || v instanceof WeakSet) {
    res = `<span class="v-cls">${v.constructor.name}</span> { <span class="v-dim">&lt;items unknown&gt;</span> }`;
  } else if (v instanceof Promise) {
    res = `<span class="v-cls">Promise</span> { <span class="v-dim">&lt;pending or settled&gt;</span> }`;
  } else {
    const proto = Object.getPrototypeOf(v);
    let name = "";
    if (proto === null) name = "[Object: null prototype] ";
    else if (proto !== Object.prototype) {
      const ctorName = proto.constructor && proto.constructor.name;
      if (ctorName && ctorName !== "Object") name = ctorName + " "; // plain parent objects print like {}
    }
    const keys = [...Object.keys(v), ...Object.getOwnPropertySymbols(v).filter((s) => Object.getOwnPropertyDescriptor(v, s).enumerable)];
    const parts = keys.map((k) => {
      const d = Object.getOwnPropertyDescriptor(v, k);
      const key = typeof k === "symbol" ? `[${esc(k.toString())}]` : /^[A-Za-z_$][\w$]*$/.test(k) ? esc(k) : `'${esc(k)}'`;
      const val = d.get || d.set ? `<span class="v-fn">[Getter${d.set ? "/Setter" : ""}]</span>` : fmt(v[k], depth + 1, seen, false);
      return `<span class="v-key">${key}</span>: ${val}`;
    });
    res = `${name ? `<span class="v-cls">${esc(name)}</span>` : ""}${parts.length ? `{ ${parts.join(", ")} }` : "{}"}`;
  }
  seen.delete(v);
  return res;
}

function tableHTML(data) {
  if (data === null || typeof data !== "object") return fmt(data);
  const rows = Object.keys(data);
  const cols = new Set();
  let hasValues = false;
  rows.forEach((r) => {
    const v = data[r];
    if (v !== null && typeof v === "object") Object.keys(v).forEach((c) => cols.add(c));
    else hasValues = true;
  });
  const colList = [...cols];
  let h = `<table><tr><th>(index)</th>${colList.map((c) => `<th>${esc(c)}</th>`).join("")}${hasValues ? "<th>Values</th>" : ""}</tr>`;
  rows.forEach((r) => {
    const v = data[r];
    const isObj = v !== null && typeof v === "object";
    h += `<tr><td>${esc(r)}</td>${colList.map((c) => `<td>${isObj && c in v ? fmt(v[c], 1, new WeakSet(), false) : ""}</td>`).join("")}${hasValues ? `<td>${isObj ? "" : fmt(v, 1, new WeakSet(), false)}</td>` : ""}</tr>`;
  });
  return h + "</table>";
}

/* ---------------- code blocks & playgrounds ---------------- */
function initCode() {
  $$("pre > code").forEach((code) => {
    const pre = code.parentElement;
    if (pre.closest(".files, .files-box")) return; // multi-file playgrounds are built by initFiles()
    if (pre.closest(".cheat")) { // small blocks inside cheat sheet: just highlight
      code.innerHTML = highlight(code.textContent.replace(/^\n/, "").replace(/\s+$/, ""), code.dataset.lang || DEFAULT_LANG);
      return;
    }
    const lang = code.dataset.lang || DEFAULT_LANG;
    const source = code.textContent.replace(/^\n/, "").replace(/\s+$/, "");
    const runnable = pre.hasAttribute("data-run");
    const title = pre.dataset.title || LANG_NAMES[lang] || lang.toUpperCase();

    const wrap = document.createElement("div");
    wrap.className = "code";
    wrap.innerHTML = `
      <div class="code-head">
        <span class="dots"><i></i><i></i><i></i></span>
        <span class="title">${esc(title)}</span>
        ${runnable ? `<button class="code-btn edit" title="Edit this code">✎ Edit</button><button class="code-btn reset" title="Restore original code" hidden>↺ Reset</button>` : ""}
        <button class="code-btn copy" title="Copy code">Copy</button>
        ${runnable && needsCompile(lang) ? `<button class="code-btn js" title="Show the JavaScript that this TypeScript turns into">⇄ JS</button>` : ""}
        ${runnable ? `<button class="code-btn run" title="Run (Ctrl+Enter while editing)">▶ Run</button>` : ""}
      </div>`;
    pre.replaceWith(wrap);
    wrap.appendChild(pre);
    code.innerHTML = highlight(source, lang);

    let current = source;
    let textarea = null;
    const output = document.createElement("div");
    output.className = "output";
    if (runnable) wrap.appendChild(output);

    const getCode = () => (textarea ? textarea.value : current);

    $(".copy", wrap).addEventListener("click", (e) => {
      navigator.clipboard?.writeText(getCode());
      e.target.textContent = "Copied!";
      setTimeout(() => (e.target.textContent = "Copy"), 1200);
    });

    if (!runnable) return;

    const editBtn = $(".edit", wrap);
    const resetBtn = $(".reset", wrap);

    const closeEditor = () => {
      if (!textarea) return;
      current = textarea.value;
      code.innerHTML = highlight(current, lang);
      textarea.replaceWith(pre);
      textarea = null;
      editBtn.textContent = "✎ Edit";
      resetBtn.hidden = current === source;
    };
    editBtn.addEventListener("click", () => {
      if (textarea) return closeEditor();
      textarea = document.createElement("textarea");
      textarea.className = "editor";
      textarea.spellcheck = false;
      textarea.value = current;
      textarea.style.height = Math.max(160, pre.offsetHeight) + "px";
      pre.replaceWith(textarea);
      textarea.focus();
      editBtn.textContent = "✓ Done";
      resetBtn.hidden = false;
      textarea.addEventListener("keydown", (e) => {
        if (e.key === "Tab") {
          e.preventDefault();
          const s = textarea.selectionStart;
          textarea.setRangeText("  ", s, textarea.selectionEnd, "end");
        } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault(); run();
        }
      });
    });
    resetBtn.addEventListener("click", () => {
      if (textarea) textarea.value = source;
      current = source;
      if (!textarea) { code.innerHTML = highlight(source, lang); resetBtn.hidden = true; }
      output.innerHTML = "";
    });

    let runId = 0;
    const run = () => {
      const myRun = ++runId;
      output.innerHTML = `<div class="out-label">Console output</div>`;
      let placeholder = null;
      let indent = 0;
      const counts = {}, timers = {};
      const write = (kind, args) => {
        if (myRun !== runId) return; // ignore late logs from an older run
        if (placeholder) { placeholder.remove(); placeholder = null; } // real (async) output arrived
        const line = document.createElement("div");
        line.className = `line ${kind}`;
        if (indent) line.style.paddingLeft = `${14 + indent * 20}px`; // console.group
        line.innerHTML = args.map((a) => fmt(a)).join(" ");
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
      };
      const fakeConsole = {
        log: (...a) => write("", a),
        debug: (...a) => write("", a),
        info: (...a) => write("info", a),
        warn: (...a) => write("warn", a),
        error: (...a) => write("error", a),
        dir: (...a) => write("", a),
        group: (...a) => { write("", a.length ? ["▼", ...a] : ["▼ console.group"]); indent++; },
        groupCollapsed: (...a) => { write("", a.length ? ["▼", ...a] : ["▼ console.group"]); indent++; },
        groupEnd: () => { indent = Math.max(0, indent - 1); },
        count: (label = "default") => { counts[label] = (counts[label] || 0) + 1; write("", [`${label}: ${counts[label]}`]); },
        countReset: (label = "default") => { counts[label] = 0; },
        time: (label = "default") => { timers[label] = performance.now(); },
        timeEnd: (label = "default") => {
          if (!(label in timers)) return write("warn", [`Timer '${label}' does not exist`]);
          write("", [`${label}: ${(performance.now() - timers[label]).toFixed(3)} ms`]);
          delete timers[label];
        },
        assert: (ok, ...a) => { if (!ok) write("error", ["Assertion failed:", ...(a.length ? a : ["console.assert"])]); },
        table: (data) => {
          if (myRun !== runId) return;
          if (placeholder) { placeholder.remove(); placeholder = null; }
          const line = document.createElement("div");
          line.className = "line";
          line.innerHTML = tableHTML(data);
          output.appendChild(line);
        },
        clear: () => { output.innerHTML = `<div class="out-label">Console output</div>`; },
      };
      const waitNote = () => {
        if (myRun === runId && output.children.length === 1) {
          write("info", ["(no output yet — waiting for timers, or the code doesn't call console.log)"]);
          placeholder = output.lastElementChild;
        }
      };
      if (needsCompile(lang)) {
        // compile first (TypeScript → JavaScript), show type errors, then run as a module
        write("info", ["⏳ Checking types…"]);
        const busy = output.lastElementChild;
        DOCS_CONFIG.prepare(getCode(), { lang, title, options: pre.dataset.ts || "" }).then(({ js, messages }) => {
          if (myRun !== runId) return;
          busy.remove();
          (messages || []).forEach((m) => write(m.kind || "", [m.text]));
          const start = output.children.length;
          return runESM({ "main.js": js }, "main.js", fakeConsole)
            .catch((err) => write("error", [`Uncaught ${err && err.name ? `${err.name}: ${err.message}` : err}`]))
            .then(() => setTimeout(() => {
              if (myRun === runId && output.children.length === start && pre.dataset.quiet === undefined) {
                write("info", ["(no console output — waiting for timers, or the code doesn't call console.log)"]);
                placeholder = output.lastElementChild;
              }
            }, 150));
        }).catch((err) => { busy.remove(); write("error", [`Could not compile: ${err && err.message ? err.message : err}`]); });
        return;
      }
      try {
        const result = new Function("console", getCode())(fakeConsole);
        if (result && typeof result.then === "function") result.catch((err) => write("error", [`Uncaught (in promise) ${err && err.name ? `${err.name}: ${err.message}` : err}`]));
      } catch (err) {
        write("error", [`Uncaught ${err.name}: ${err.message}`]);
      }
      waitNote();
    };
    $(".run", wrap).addEventListener("click", run);

    // "⇄ JS": show the JavaScript that the TypeScript compiler writes
    $(".js", wrap)?.addEventListener("click", () => {
      output.innerHTML = `<div class="out-label">JavaScript output (what actually runs — the types are gone)</div><div class="line info">⏳ Compiling…</div>`;
      DOCS_CONFIG.prepare(getCode(), { lang, title, options: pre.dataset.ts || "", emitOnly: true }).then(({ js }) => {
        output.innerHTML = `<div class="out-label">JavaScript output (what actually runs — the types are gone)</div><pre class="js-out"><code>${highlight(js.trim() || "// (nothing left: this code only had types)", "js")}</code></pre>`;
      }).catch((err) => { output.innerHTML = `<div class="line error">Could not compile: ${esc(err && err.message ? err.message : err)}</div>`; });
    });
  });
}

/* ---------------- multi-file playgrounds (modules) ----------------
   <div class="files" data-run-files="esm|cjs" data-entry="main.js" data-title="…">
     <pre data-file="math.js" data-lang="js"><code>…</code></pre>
     <pre data-file="main.js"><code>…</code></pre>
   </div>
   Without data-run-files the box only shows the files as tabs.
   esm: every file becomes a real ES module (a data: URL), so imports, live
        bindings, "runs once" and top-level await behave exactly like the real thing.
   cjs: a tiny Node-style loader: each file is wrapped in
        function (exports, require, module, __filename, __dirname) { … }  */
let filesRunCounter = 0;

function runESM(files, entry, fakeConsole) {
  const key = `__playground${++filesRunCounter}`;
  globalThis[key] = fakeConsole;
  const urls = {}, building = new Set();
  const build = (name) => {
    if (urls[name]) return urls[name];
    if (!(name in files)) throw new Error(`Cannot find module './${name}'`);
    if (building.has(name)) throw new Error(`Circular import involving './${name}'. Real ES modules allow cycles, but this playground can't run them.`);
    building.add(name);
    const body = files[name].replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])\.\/([\w.-]+)\2/g,
      (all, before, q, file) => before + JSON.stringify(build(file)));
    building.delete(name);
    const src = `const console = globalThis.${key};\n${body}\n// ${key}`;
    urls[name] = "data:text/javascript;charset=utf-8," + encodeURIComponent(src);
    return urls[name];
  };
  const clean = (err) => {
    let msg = err && err.message ? err.message : String(err);
    for (const [name, url] of Object.entries(urls)) msg = msg.split(url).join(`./${name}`);
    return { name: (err && err.name) || "Error", message: msg };
  };
  let url;
  try { url = build(entry); } catch (err) { return Promise.reject(clean(err)); }
  return new Function("u", "return import(u)")(url).catch((err) => { throw clean(err); });
}

function runCJS(files, entry, fakeConsole) {
  const cache = {};
  const resolve = (spec) => {
    let name = String(spec).replace(/^\.\//, "");
    if (!(name in files) && (name + ".js") in files) name += ".js"; // Node tries ".js" for you
    if (!(name in files)) {
      const e = new Error(`Cannot find module '${spec}'`);
      e.code = "MODULE_NOT_FOUND";
      throw e;
    }
    return name;
  };
  const load = (spec) => {
    const name = resolve(spec);
    if (cache[name]) return cache[name].exports;           // 2nd require: from the cache
    const module = { id: name, filename: `/project/${name}`, exports: {}, loaded: false };
    cache[name] = module;                                   // cached BEFORE it runs (cycles!)
    if (name.endsWith(".json")) module.exports = JSON.parse(files[name]);
    else {
      const wrapper = new Function("exports", "require", "module", "__filename", "__dirname", "console", files[name]);
      wrapper.call(module.exports, module.exports, require, module, module.filename, "/project", fakeConsole);
    }
    module.loaded = true;
    return module.exports;
  };
  function require(spec) { return load(spec); }
  require.cache = cache;
  load(entry);
}

function langOfFile(name) {
  if (/\.json$/.test(name)) return "json";
  if (/\.html?$/.test(name)) return "html";
  if (/\.tsx$/.test(name)) return "tsx";
  if (/\.[mc]?ts$/.test(name)) return "ts";
  if (/\.[mc]?js$/.test(name)) return "js";
  if (/\.(sh|bash)$/.test(name)) return "bash";
  return "text"; // .md, .txt, .yml, .env, .gitignore …
}

function initFiles() {
  $$(".files").forEach((box) => {
    const mode = box.dataset.runFiles || "";
    const entry = box.dataset.entry || "main.js";
    const files = $$("pre[data-file]", box).map((pre) => {
      const code = $("code", pre) || pre;
      const source = code.textContent.replace(/^\n/, "").replace(/\s+$/, "");
      const name = pre.dataset.file;
      const lang = pre.dataset.lang || langOfFile(name);
      return { name, lang, source, current: source, pre, code, textarea: null };
    });
    if (!files.length) return;

    const wrap = document.createElement("div");
    wrap.className = "code files-box";
    wrap.innerHTML = `
      <div class="code-head">
        <span class="dots"><i></i><i></i><i></i></span>
        <span class="title">${esc(box.dataset.title || (mode ? `${mode === "cjs" ? "CommonJS" : "ES modules"} · runs ${entry}` : "project files"))}</span>
        ${mode ? `<button class="code-btn edit" title="Edit these files">✎ Edit</button><button class="code-btn reset" title="Restore original code" hidden>↺ Reset</button>` : ""}
        <button class="code-btn copy" title="Copy this file">Copy</button>
        ${mode ? `<button class="code-btn run" title="Run ${esc(entry)} (Ctrl+Enter while editing)">▶ Run</button>` : ""}
      </div>
      <div class="file-tabs" role="tablist"></div>`;
    box.replaceWith(wrap);
    const tabs = $(".file-tabs", wrap);
    let active = files.find((f) => f.name === entry) ? files.findIndex((f) => f.name === entry) : 0;

    files.forEach((f, i) => {
      f.code.innerHTML = highlight(f.source, f.lang);
      f.pre.removeAttribute("data-file");
      wrap.appendChild(f.pre);
      const tab = document.createElement("button");
      tab.className = "file-tab";
      tab.setAttribute("role", "tab");
      tab.innerHTML = `${esc(f.name)}${mode && f.name === entry ? ' <span class="entry-dot" title="entry file: Run starts here">▶</span>' : ""}`;
      tab.addEventListener("click", () => show(i));
      tabs.appendChild(tab);
      f.tab = tab;
    });
    const output = document.createElement("div");
    output.className = "output";
    if (mode) wrap.appendChild(output);

    function show(i) {
      active = i;
      files.forEach((f, j) => {
        const el = f.textarea || f.pre;
        el.hidden = j !== i;
        f.tab.classList.toggle("active", j === i);
        f.tab.setAttribute("aria-selected", String(j === i));
      });
    }
    show(active);

    const getCode = (f) => (f.textarea ? f.textarea.value : f.current);
    $(".copy", wrap).addEventListener("click", (e) => {
      navigator.clipboard?.writeText(getCode(files[active]));
      e.target.textContent = "Copied!";
      setTimeout(() => (e.target.textContent = "Copy"), 1200);
    });
    if (!mode) return;

    const editBtn = $(".edit", wrap), resetBtn = $(".reset", wrap);
    let editing = false;
    const closeEditor = () => {
      files.forEach((f) => {
        if (!f.textarea) return;
        f.current = f.textarea.value;
        f.code.innerHTML = highlight(f.current, f.lang);
        f.textarea.replaceWith(f.pre);
        f.textarea = null;
      });
      editing = false;
      editBtn.textContent = "✎ Edit";
      resetBtn.hidden = files.every((f) => f.current === f.source);
      show(active);
    };
    editBtn.addEventListener("click", () => {
      if (editing) return closeEditor();
      editing = true;
      const height = Math.max(160, files[active].pre.offsetHeight);
      files.forEach((f) => {
        const ta = document.createElement("textarea");
        ta.className = "editor";
        ta.spellcheck = false;
        ta.value = f.current;
        ta.style.height = height + "px";
        ta.addEventListener("keydown", (e) => {
          if (e.key === "Tab") {
            e.preventDefault();
            ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end");
          } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
        });
        f.pre.replaceWith(ta);
        f.textarea = ta;
      });
      show(active);
      files[active].textarea.focus();
      editBtn.textContent = "✓ Done";
      resetBtn.hidden = false;
    });
    resetBtn.addEventListener("click", () => {
      files.forEach((f) => {
        f.current = f.source;
        if (f.textarea) f.textarea.value = f.source;
        else f.code.innerHTML = highlight(f.source, f.lang);
      });
      if (!editing) resetBtn.hidden = true;
      output.innerHTML = "";
    });

    let runId = 0;
    const run = () => {
      const myRun = ++runId;
      output.innerHTML = `<div class="out-label">Console output</div>`;
      let placeholder = null;
      const addLine = (kind, html) => {
        if (myRun !== runId) return;
        if (placeholder) { placeholder.remove(); placeholder = null; }
        const line = document.createElement("div");
        line.className = `line ${kind}`;
        line.innerHTML = html;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
      };
      const write = (kind, args) => addLine(kind, args.map((a) => fmt(a)).join(" "));
      const fakeConsole = {
        log: (...a) => write("", a), info: (...a) => write("info", a),
        warn: (...a) => write("warn", a), error: (...a) => write("error", a),
        dir: (...a) => write("", a), table: (data) => addLine("", tableHTML(data)),
        clear: () => { output.innerHTML = `<div class="out-label">Console output</div>`; },
      };
      const sources = Object.fromEntries(files.map((f) => [f.name, getCode(f)]));
      const fail = (err) => write("error", [`Uncaught ${err && err.name ? `${err.name}: ${err.message}` : err}`]);
      if (DOCS_CONFIG.prepareFiles && files.some((f) => needsCompile(f.lang))) {
        addLine("info", "⏳ Checking types…");
        const busy = output.lastElementChild;
        DOCS_CONFIG.prepareFiles(sources, entry, { options: box.dataset.ts || "" }).then((res) => {
          if (myRun !== runId) return;
          busy.remove();
          (res.messages || []).forEach((m) => write(m.kind || "", [m.text]));
          return runESM(res.files, res.entry, fakeConsole).catch(fail);
        }).catch((err) => { busy.remove(); fail(err); });
        return;
      }
      if (mode === "cjs") {
        try { runCJS(sources, entry, fakeConsole); } catch (err) { fail(err); }
      } else {
        runESM(sources, entry, fakeConsole).catch(fail);
      }
      setTimeout(() => {
        if (myRun === runId && output.children.length === 1) {
          write("info", ["(no output yet — waiting for timers, or the code doesn't call console.log)"]);
          placeholder = output.lastElementChild;
        }
      }, 150);
    };
    $(".run", wrap).addEventListener("click", run);
  });
}

/* ---------------- quiz ---------------- */
function initQuiz() {
  $$(".quiz").forEach((quiz) => {
    const qs = $$(".q", quiz);
    let answered = 0, correct = 0;
    const score = document.createElement("div");
    score.className = "quiz-score";
    quiz.appendChild(score);
    qs.forEach((q, i) => {
      const title = $(".q-title", q);
      if (title) title.insertAdjacentHTML("afterbegin", `<span class="q-num">Q${i + 1}.</span>`);
      const opts = $$("button.opt", q);
      opts.forEach((btn) => btn.addEventListener("click", () => {
        if (q.classList.contains("answered")) return;
        q.classList.add("answered");
        const ok = btn.hasAttribute("data-correct");
        btn.classList.add(ok ? "correct" : "wrong");
        opts.forEach((o) => { o.disabled = true; if (o.hasAttribute("data-correct")) o.classList.add("correct"); });
        answered++; if (ok) correct++;
        if (answered === qs.length) {
          const pct = Math.round((correct / qs.length) * 100);
          score.textContent = `Your score: ${correct} / ${qs.length} (${pct}%) ${pct === 100 ? "🏆 Perfect!" : pct >= 70 ? "👏 Great job!" : "📚 Read the sections again and retry."}`;
        }
      }));
    });
  });
}

/* ---------------- chapter footer: complete + pager ---------------- */
function initChapterFooter() {
  const idx = COURSE.findIndex((c) => c.id === CURRENT);
  if (idx < 0) return;
  const btn = $("#complete-btn");
  if (btn) {
    const paint = () => {
      const done = Progress.isDone(CURRENT);
      btn.className = done ? "btn done" : "btn primary";
      btn.textContent = done ? "✓ Chapter completed (click to undo)" : "Mark this chapter as complete";
    };
    btn.addEventListener("click", () => { Progress.set(CURRENT, !Progress.isDone(CURRENT)); paint(); buildSidebar(); });
    paint();
  }
  const pager = $("#pager");
  if (pager) {
    const prev = COURSE[idx - 1], next = COURSE[idx + 1];
    const cell = (c, dir) => {
      if (!c) return dir === "prev" ? `<a class="prev" href="${ROOT}/index.html"><small>← Back to</small>Course Home</a>` : `<span></span>`;
      const label = `${dir === "prev" ? "← Previous" : "Next →"}`;
      return c.available
        ? `<a class="${dir}" href="${chapterHref(c)}"><small>${label}</small>${c.num}. ${esc(c.title)}</a>`
        : `<span class="${dir}"><small>${label} (coming soon)</small>${c.num}. ${esc(c.title)}</span>`;
    };
    pager.innerHTML = cell(prev, "prev") + cell(next, "next");
  }
}

/* ---------------- home page ---------------- */
function initHome() {
  const grid = $("#chapter-grid");
  if (!grid) return;
  grid.innerHTML = COURSE.map((c) => {
    const done = Progress.isDone(c.id);
    const cls = ["ch-card", c.available ? "available" : "locked", done ? "done" : ""].join(" ");
    const tag = c.available ? "a" : "div";
    const href = c.available ? ` href="${chapterHref(c)}"` : "";
    const topics = c.topics.map((t) => `<li>${esc(t[1])}${t[2] ? ' <span class="badge new">new</span>' : ""}</li>`).join("");
    const status = done ? `<span class="badge">✓ completed</span>` : c.available ? `<span class="badge">available</span>` : `<span class="badge soon">coming soon</span>`;
    return `<${tag} class="${cls}"${href}>
      <div class="ch-top"><div class="ch-num">${done ? "✓" : c.num}</div>
        <div><h3>${esc(c.title)} ${c.isNew ? '<span class="badge new">new chapter</span>' : ""}</h3></div></div>
      <p class="ch-desc">${esc(c.desc)}</p>
      <ul>${topics}</ul>
      <div class="ch-foot"><span>⏱ ${esc(c.time)} · ${c.topics.length} topics</span>${status}</div>
    </${tag}>`;
  }).join("");

  const total = COURSE.length;
  const doneCount = COURSE.filter((c) => Progress.isDone(c.id)).length;
  const bar = $("#home-progress");
  if (bar) bar.style.width = `${(doneCount / total) * 100}%`;
  const label = $("#home-progress-label");
  if (label) label.textContent = `${doneCount} of ${total} chapters completed`;
  const topicCount = $("#topic-count");
  if (topicCount) topicCount.textContent = COURSE.reduce((n, c) => n + c.topics.length, 0);
  const newCount = $("#new-count");
  if (newCount) newCount.textContent = COURSE.reduce((n, c) => n + c.topics.filter((t) => t[2]).length, 0);
  const firstOpen = COURSE.find((c) => c.available && !Progress.isDone(c.id)) || COURSE[0];
  const cta = $("#continue-btn");
  if (cta) { cta.href = chapterHref(firstOpen); cta.textContent = doneCount ? `Continue: Chapter ${firstOpen.num} →` : "Start Chapter 1 →"; }
}

/* ---------------- boot ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  buildSidebar();
  buildToc();
  initFiles();
  initCode();
  initQuiz();
  initChapterFooter();
  initHome();
});
