/* ==========================================================================
   TypeScript playground for the docs
   Load order on every page:  course.js → ts-playground.js → docs.js
   docs.js calls DOCS_CONFIG.prepare(code) before it runs a TypeScript box:
     1. type-check the code with the real TypeScript compiler (in this page)
     2. turn it into JavaScript (the types are removed)
     3. docs.js runs that JavaScript as a module, with a fake console
   The compiler (assets/vendor/typescript.js, ~9 MB) and the built-in type
   files (assets/vendor/ts-libs.js, ~3 MB) load only on the first ▶ Run.
   Options for one box:  <pre data-run data-ts='{"noUncheckedIndexedAccess": true}'>
   ========================================================================== */
(function () {
  const config = (window.DOCS_CONFIG = window.DOCS_CONFIG || {});
  const root = document.body ? document.body.dataset.root || "." : ".";

  /* the settings every box uses (like a strict "tsc --init" project) */
  const BASE_OPTIONS = {
    strict: true,
    target: "es2022",
    module: "esnext",
    moduleResolution: "bundler",
    moduleDetection: "force",          // every box is its own module
    allowImportingTsExtensions: true,  // `import "./x.ts"` is allowed in the playground
    skipLibCheck: true,
    noEmit: true,
  };

  /* ---------- load the compiler once ---------- */
  let loading = null;
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`could not load ${src}`));
      document.head.appendChild(s);
    });
  }
  function loadCompiler() {
    if (!loading) {
      loading = loadScript(`${root}/assets/vendor/typescript.js`)
        .then(() => loadScript(`${root}/assets/vendor/ts-libs.js`))
        .then(() => {
          if (!window.ts || !window.TS_LIB_FILES) throw new Error("the TypeScript compiler did not load");
          return window.ts;
        });
      loading.catch(() => { loading = null; });
    }
    return loading;
  }

  /* ---------- compiler options from tsconfig-style JSON ---------- */
  function readOptions(ts, extraJson, overrides) {
    let extra = {};
    if (extraJson) {
      try { extra = JSON.parse(extraJson); } catch (e) { throw new Error(`bad data-ts JSON: ${e.message}`); }
    }
    const json = Object.assign({}, BASE_OPTIONS, extra, overrides || {});
    const res = ts.convertCompilerOptionsFromJson(json, "/");
    if (res.errors.length) throw new Error(ts.flattenDiagnosticMessageText(res.errors[0].messageText, "\n"));
    return res.options;
  }

  /* ---------- a tiny in-memory "disk" for the compiler ---------- */
  const libCache = new Map(); // parsed lib files are reused between runs (much faster)
  let oldProgram;

  function makeHost(ts, files) {
    const libPath = (name) => name.startsWith("/lib/") ? name.slice(5) : null;
    return {
      getSourceFile(name, languageVersion) {
        const lib = libPath(name);
        if (lib) {
          if (!(lib in window.TS_LIB_FILES)) return undefined;
          if (!libCache.has(lib)) libCache.set(lib, ts.createSourceFile(name, window.TS_LIB_FILES[lib], languageVersion));
          return libCache.get(lib);
        }
        if (name in files) return ts.createSourceFile(name, files[name], languageVersion);
        return undefined;
      },
      getDefaultLibFileName: () => "/lib/lib.esnext.full.d.ts",
      getDefaultLibLocation: () => "/lib",
      writeFile() {},
      getCurrentDirectory: () => "/",
      getDirectories: () => [],
      fileExists: (name) => name in files || (libPath(name) !== null && libPath(name) in window.TS_LIB_FILES),
      readFile: (name) => (name in files ? files[name] : window.TS_LIB_FILES[libPath(name)]),
      getCanonicalFileName: (f) => f,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => "\n",
      directoryExists: (dir) => dir === "/" || dir === "/lib",
    };
  }

  /* ---------- type errors → lines for the output box ---------- */
  function toMessages(ts, diagnostics, multiFile) {
    const messages = diagnostics.map((d) => {
      const text = ts.flattenDiagnosticMessageText(d.messageText, "\n  ");
      let where = "";
      if (d.file && d.start !== undefined) {
        const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
        where = `${multiFile ? d.file.fileName.slice(1) + " " : ""}line ${line + 1}, col ${character + 1}`;
      }
      return { kind: "error", text: `✖ error TS${d.code}${where ? ` (${where})` : ""}: ${text}` };
    });
    if (messages.length) {
      messages.push({ kind: "info", text: `${messages.length} type error${messages.length > 1 ? "s" : ""}. tsc would report ${messages.length > 1 ? "them" : "it"} — but the JavaScript is still made, so it runs below (types are removed first):` });
    } else {
      messages.push({ kind: "ok", text: "✓ No type errors" });
    }
    return messages;
  }

  function transpile(ts, code, fileName, options) {
    const out = ts.transpileModule(code, {
      fileName,
      compilerOptions: Object.assign({}, options, { noEmit: false, allowImportingTsExtensions: false, declaration: false, sourceMap: false, inlineSourceMap: false }),
      reportDiagnostics: false,
    });
    return out.outputText;
  }

  /* ---------- one TypeScript box ---------- */
  config.compileLangs = ["ts"];
  config.prepare = async function (code, info = {}) {
    const ts = await loadCompiler();
    await new Promise((r) => setTimeout(r, 0)); // let the "Checking types…" line paint
    const options = readOptions(ts, info.options);
    const js = transpile(ts, code, "main.ts", options);
    if (info.emitOnly) return { js: js.replace(/^export \{\};\s*$/m, ""), messages: [] };

    const files = { "/main.ts": code };
    const program = ts.createProgram({ rootNames: ["/main.ts"], options, host: makeHost(ts, files), oldProgram });
    oldProgram = program;
    const diagnostics = [...program.getSyntacticDiagnostics(), ...program.getSemanticDiagnostics(), ...program.getOptionsDiagnostics()]
      .filter((d) => !d.file || d.file.fileName === "/main.ts");
    return { js, messages: toMessages(ts, diagnostics, false) };
  };

  /* ---------- a multi-file box (.files with data-run-files="esm") ---------- */
  config.prepareFiles = async function (sources, entry, info = {}) {
    const ts = await loadCompiler();
    await new Promise((r) => setTimeout(r, 0));
    const options = readOptions(ts, info.options);
    const files = {};
    for (const [name, src] of Object.entries(sources)) files["/" + name] = src;
    const roots = Object.keys(files).filter((n) => /\.([mc]?ts|tsx)$/.test(n));
    const program = ts.createProgram({ rootNames: roots, options, host: makeHost(ts, files) });
    const diagnostics = [...program.getSyntacticDiagnostics(), ...program.getSemanticDiagnostics(), ...program.getOptionsDiagnostics()]
      .filter((d) => !d.file || !d.file.fileName.startsWith("/lib/"));

    // TypeScript files become .js files; imports are pointed at the .js names
    const jsName = (n) => n.replace(/\.[mc]?ts$/, ".js");
    const out = {};
    for (const [name, src] of Object.entries(sources)) {
      if (/\.d\.[mc]?ts$/.test(name)) continue;          // only types: nothing to run
      if (!/\.[mc]?ts$/.test(name)) { out[name] = src; continue; }
      let js = transpile(ts, src, name, options);
      js = js.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])\.\/([\w.-]+)\2/g, (all, before, q, spec) => {
        let target = spec;
        if (/\.[mc]?ts$/.test(spec)) target = jsName(spec);
        else if (!/\.\w+$/.test(spec) && sources[spec + ".ts"] !== undefined) target = spec + ".js";
        return `${before}${q}./${target}${q}`;
      });
      out[jsName(name)] = js;
    }
    return { files: out, entry: jsName(entry), messages: toMessages(ts, diagnostics, true) };
  };
})();
