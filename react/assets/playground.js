{
  const $ = id => document.getElementById(id), log = $("log");
  const start = `import { useState } from "react";

function App() {
  const [count, setCount] = useState(0);
  console.log("render, count =", count);
  return <button onClick={() => setCount(count + 1)}>Clicked {count}</button>;
}`;
  const show = v => typeof v === "string" ? v : v instanceof Error ? v.message : typeof v === "object" ? (() => { try { return JSON.stringify(v); } catch { return String(v); } })() : String(v);
  const write = kind => (...a) => { const d = document.createElement("div"); d.className = kind; d.textContent = a.map(show).join(" "); log.append(d); log.scrollTop = log.scrollHeight; };
  const out = { ...console, log: write("log"), warn: write("warn"), error: write("error") };
  const real = console.error; console.error = (...a) => { real(...a); let i = 1; write("error")(typeof a[0] === "string" ? a[0].replace(/%s/g, () => a[i++] ?? "") : a[0]); };
  const { React, ReactDOM, ReactDOMClient } = window.ReactLab;
  let root;
  function run() {
    root?.unmount(); log.replaceChildren(); $("root").replaceChildren();
    try {
      const App = compileExample($("code").value, Babel, { react: React, "react-dom": ReactDOM, "react-dom/client": ReactDOMClient }, out);
      root = ReactDOMClient.createRoot($("root"), { onUncaughtError: e => write("error")(e) });
      const el = React.createElement(App);
      root.render($("strict").checked ? React.createElement(React.StrictMode, null, el) : el);
    } catch (e) { write("error")(e); }
  }
  const load = () => { let code = start; try { const h = location.hash.slice(1); if (h) code = new TextDecoder().decode(Uint8Array.from(atob(h.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))); } catch {} $("code").value = code; run(); };
  $("run").onclick = run; $("strict").onchange = run; $("clear").onclick = () => log.replaceChildren();
  $("code").onkeydown = e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } };
  window.onhashchange = load; load();
}
