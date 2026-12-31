// Compiles an example and returns its App component. Shared by the playground and the example checker.
globalThis.compileExample = function (code, Babel, modules, console) {
  const plain = code
    .replace(/^import\s+(\w+)\s*,\s*\{([^}]*)\}\s*from\s*["']([^"']+)["'];?/gm, 'const $1 = __m["$3"]; const {$2} = __m["$3"];')
    .replace(/^import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["'];?/gm, (_, names, mod) => `const {${names.replace(/ as /g, ": ")}} = __m["${mod}"];`)
    .replace(/^import\s+(\w+)\s+from\s*["']([^"']+)["'];?/gm, 'const $1 = __m["$2"];');
  const js = Babel.transform(plain, { presets: [["react", { runtime: "classic", pragma: "__r.createElement", pragmaFrag: "__r.Fragment" }]] }).code;
  return new Function("__m", "__r", "console", js + "\nreturn App;")(modules, modules.react, console);
};
