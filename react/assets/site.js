{
  const root = document.documentElement, theme = document.getElementById("theme"), menu = document.getElementById("menu"), side = document.getElementById("side");
  const store = { get: k => { try { return JSON.parse(localStorage[k] || "null"); } catch { return null; } }, set: (k, v) => { try { localStorage[k] = typeof v === "string" ? v : JSON.stringify(v); } catch {} } };
  const name = () => { theme.textContent = root.dataset.theme === "dark" ? "Light mode" : "Dark mode"; }; name();
  theme.onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; store.set("theme", root.dataset.theme); name(); };
  menu.onclick = () => menu.setAttribute("aria-expanded", side.classList.toggle("open"));
  const marks = () => { const d = store.get("hooks-done") || {}; document.querySelectorAll("a[data-id]").forEach(a => a.classList.toggle("ok", !!d[a.dataset.id])); return d; };
  const box = document.getElementById("done"), d = marks();
  if (box) { box.checked = !!d[box.dataset.id]; box.onchange = () => { store.set("hooks-done", { ...(store.get("hooks-done") || {}), [box.dataset.id]: box.checked }); marks(); }; }
  document.querySelectorAll(".copy").forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.closest(".code").querySelector("pre").textContent); b.textContent = "Copied"; } catch { b.textContent = "Press Ctrl+C"; getSelection().selectAllChildren(b.closest(".code").querySelector("pre")); } setTimeout(() => b.textContent = "Copy", 1500); });
  side.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
  const links = [...document.querySelectorAll(".toc a")];
  if (links.length) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id)); }), { rootMargin: "-10% 0px -75%" }); document.querySelectorAll("h2[id]").forEach(h => io.observe(h)); }
}
