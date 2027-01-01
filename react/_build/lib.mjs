// Turns one lesson (small Markdown dialect) into HTML. No dependencies.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const here = path.dirname(fileURLToPath(import.meta.url));
export const course = JSON.parse(fs.readFileSync(path.join(here, "course.json"), "utf8"));
export const lessons = course.phases.flatMap(p => p.lessons.map(([id, slug, title]) => ({ id, slug, title, phase: p, file: `phase-${String(p.n).padStart(2, "0")}/${slug}.html`, src: path.join(here, "content", id + ".md") })));
const sources = JSON.parse(fs.readFileSync(path.join(here, "source-lines.json"), "utf8"));
export const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fail = (id, m) => { throw new Error(`[${id}] ${m}`); };

const KW = "import|from|export|default|const|let|var|function|return|if|else|for|while|do|of|in|new|typeof|async|await|try|catch|finally|throw|switch|case|break|continue|class|extends|null|undefined|true|false|this|delete";
const TOK = new RegExp(String.raw`(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\x60(?:\\.|[^\x60\\])*\x60)|(<\/?[A-Za-z][\w.]*|<\/?>|(?<!=)\/?>(?=\s*(?:$|[\n<{]))|\/>)|\b(${KW})\b|\b(\d[\d_.]*)\b|([A-Za-z_$][\w$]*)(?=\()`, "gm");
export const highlight = code => { let out = "", at = 0; for (const m of code.matchAll(TOK)) { out += esc(code.slice(at, m.index)); const c = m[1] ? "c" : m[2] ? "s" : m[3] ? "g" : m[4] ? "k" : m[5] ? "n" : "f"; out += `<i class="${c}">${esc(m[0])}</i>`; at = m.index + m[0].length; } return out + esc(code.slice(at)); };

export function inline(s, id) {
  const keep = []; const hold = h => `\u0001${keep.push(h) - 1}\u0001`;
  s = s.replace(/\{\{src (\w+)\}\}/g, (_, n) => { const x = sources[n] ?? fail(id, `unknown source function ${n}`); return hold(`<a class="src" href="https://github.com/facebook/react/blob/v${course.version}/packages/${x[0]}#L${x[1]}"><code>${n}</code></a>`); });
  s = s.replace(/\{\{lesson ([\d.]+)(?: ([^}]+))?\}\}/g, (_, n, t) => { const l = lessons.find(l => l.id === n) ?? fail(id, `unknown lesson ${n}`); return hold(`<a href="../${l.file}">${esc(t ?? "Lesson " + n)}</a>`); });
  s = s.replace(/`([^`]+)`/g, (_, c) => hold(`<code>${esc(c)}</code>`));
  s = esc(s).replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[\s(“])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  for (let i = 0; i < 3; i++) s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => keep[i]);
  return s;
}

const strings = s => [...s.matchAll(/"([^"]*)"/g)].map(m => m[1].replace(/''/g, '"'));
export function diagram(body, id, n) {
  const boxes = {}, out = [], over = []; let w = 760, bottom = 0, caption = "", example = "", label = "";
  const T = (x, y, t, cls, anchor = "middle") => { const mono = /^`.*`$/.test(t); return `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}${mono ? " m" : ""}">${esc(mono ? t.slice(1, -1) : t)}</text>`; };
  const wide = (t, bold) => /^`/.test(t) ? (t.length - 2) * 7.75 : t.length * (bold ? 8 : 7.1);
  const bad = m => fail(id, `diagram ${n}: ${m}`);
  for (const line of body.split("\n").map(l => l.trim()).filter(Boolean)) {
    const [cmd, ...r] = line.split(/\s+/), q = strings(line);
    if (cmd === "caption") caption = line.slice(8); else if (cmd === "example") example = line.slice(8); else if (cmd === "title") label = line.slice(6);
    else if (cmd === "box" || cmd === "group") {
      const g = cmd === "group", [name, x, y, bw, h, tone] = g ? ["", ...r] : r, b = { x: +x, y: +y, w: +bw, h: +h, name };
      if ([b.x, b.y, b.w, b.h].some(Number.isNaN)) bad(`numbers wrong in: ${line}`);
      if (!["trigger", "render", "commit", "paint", "plain", "off", "bad"].includes(tone)) bad(`unknown tone ${tone} in: ${line}`);
      if (b.x < 4 || b.x + b.w > w - 4) bad(`outside canvas: ${line}`);
      bottom = Math.max(bottom, b.y + b.h);
      if (g) { out.unshift(`<rect class="g t-${tone}" x="${x}" y="${y}" width="${bw}" height="${h}" rx="12"/>` + T(b.x + 14, b.y + 23, q[0] ?? "", "gt", "start")); continue; }
      for (const o of Object.values(boxes)) if (b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h) bad(`boxes ${o.name} and ${name} overlap`);
      if (boxes[name]) bad(`duplicate box ${name}`); boxes[name] = b;
      const lines = (q[0] ?? "").split("|"); if (lines.length * 20 + 8 > b.h) bad(`box ${name} too low: needs h=${lines.length * 20 + 8}`);
      lines.forEach((t, i) => { if (wide(t, !i) > b.w - 10) bad(`text "${t}" too wide for box ${name}: needs w=${Math.ceil(wide(t, !i) + 10)}`); });
      const y0 = b.y + b.h / 2 - (lines.length - 1) * 10 + 5;
      out.push(`<rect class="b t-${tone}" x="${x}" y="${y}" width="${bw}" height="${h}" rx="8"/>` + lines.map((t, i) => T(b.x + b.w / 2, y0 + i * 20, t, i ? "l" : "h")).join(""));
    } else if (cmd === "text") { bottom = Math.max(bottom, +r[1] + 6); if (+r[0] + wide(q[0]) > w) bad(`text runs off: ${q[0]}`); over.push(T(+r[0], +r[1], q[0], "s", "start")); }
    else if (cmd === "arrow") {
      const end = s => { const [n, side] = s.split(":"); return [boxes[n] ?? bad(`arrow to unknown box ${n}`), side]; };
      const [a, sa0] = end(r[0]), [b, sb0] = end(r[1]); const rest = line.replace(/"[^"]*"/g, ""), curve = /\bcurve\b/.test(rest), dash = /\bdash\b/.test(rest);
      const hgap = Math.max(b.x - a.x - a.w, a.x - b.x - b.w), vgap = Math.max(b.y - a.y - a.h, a.y - b.y - b.h), hz = hgap >= vgap;
      const sa = sa0 ?? (hz ? (b.x > a.x ? "r" : "l") : (b.y > a.y ? "b" : "t")), sb = sb0 ?? (hz ? (b.x > a.x ? "l" : "r") : (b.y > a.y ? "t" : "b"));
      const at = (o, s) => { const k = s[0], d = +s.slice(1) || 0; return k === "r" ? [o.x + o.w, o.y + o.h / 2 + d, 1, 0] : k === "l" ? [o.x, o.y + o.h / 2 + d, -1, 0] : k === "t" ? [o.x + o.w / 2 + d, o.y, 0, -1] : [o.x + o.w / 2 + d, o.y + o.h, 0, 1]; };
      let [x1, y1, dx1, dy1] = at(a, sa), [x2, y2, dx2, dy2] = at(b, sb);
      if (!curve && !sa0 && !sb0) { if (dx1) { const lo = Math.max(a.y, b.y), hi = Math.min(a.y + a.h, b.y + b.h); if (hi - lo > 12) y1 = y2 = (lo + hi) / 2; } else { const lo = Math.max(a.x, b.x), hi = Math.min(a.x + a.w, b.x + b.w); if (hi - lo > 12) x1 = x2 = (lo + hi) / 2; } }
      const k = Math.max(34, Math.hypot(x2 - x1, y2 - y1) / 3.2); let d, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if (curve) { const c = [x1 + dx1 * k, y1 + dy1 * k, x2 + dx2 * k, y2 + dy2 * k]; d = `M${x1} ${y1}C${c.join(" ")} ${x2} ${y2}`; mx = (x1 + 3 * c[0] + 3 * c[2] + x2) / 8; my = (y1 + 3 * c[1] + 3 * c[3] + y2) / 8; bottom = Math.max(bottom, my + 6); } else d = `M${x1} ${y1}L${x2} ${y2}`;
      out.push(`<path class="a${dash ? " d" : ""}" d="${d}" marker-end="url(#h${n})"/>`);
      if (q[0]) { const tw = wide(q[0]), flat = Math.abs(y2 - y1) < 8; if (!curve && flat && tw > Math.abs(x2 - x1) - 6) bad(`label "${q[0]}" needs a gap of ${Math.ceil(tw + 6)}, has ${Math.abs(x2 - x1)}`);
        const ly = curve ? my + (dy1 >= 0 ? 18 : -9) : flat ? my - 9 : my + 5, vert = !curve && Math.abs(x2 - x1) < 8; if (vert && mx + 9 + tw > w) bad(`label "${q[0]}" runs off right side`); bottom = Math.max(bottom, ly + 6); over.push(T(vert ? mx + 9 : mx, ly, q[0], "al", vert ? "start" : "middle")); }
    } else bad(`unknown command: ${line}`);
  }
  if (!caption || !example || !label) bad("needs title, caption and example");
  return `<figure><div class="scroll"><svg viewBox="0 0 ${w} ${Math.ceil(bottom + 18)}" role="img" aria-label="${esc(label)}"><defs><marker id="h${n}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0 0L10 5L0 10z"/></marker></defs>${out.join("")}${over.join("")}</svg></div><figcaption><b>Diagram ${n}. ${inline(label, id)}</b><p>${inline(caption, id)}</p><p><strong>Example:</strong> ${inline(example, id)}</p></figcaption></figure>`;
}

const LABELS = { bad: "Wrong", good: "Correct", simple: "Simplified teaching code", source: "React source (shortened)", output: "Output" };
export function render(md, id) {
  const lines = md.replace(/\r/g, "").split("\n"), toc = [], runs = []; let i = 0, figs = 0;
  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function block(stop) {
    let html = "";
    while (i < lines.length) {
      const l = lines[i]; if (stop && l.trim() === stop) { i++; return html; }
      let m; if (!l.trim()) { i++; continue; }
      if ((m = l.match(/^```(\w*)\s*(.*)$/))) {
        const code = []; i++; while (i < lines.length && lines[i] !== "```") code.push(lines[i++]); if (i >= lines.length) fail(id, "unclosed code fence"); i++;
        const body = code.join("\n"), lang = m[1], q = strings(m[2]), flags = m[2].replace(/"[^"]*"/g, "").split(/\s+/).filter(Boolean);
        if (lang === "diagram") { html += diagram(body, id, ++figs); continue; }
        const run = flags.includes("run"), tone = lang === "output" ? "output" : ["bad", "good", "simple", "source"].find(t => flags.includes(t)) ?? "";
        if (run) { if (!/function App\(/.test(body)) fail(id, "run block needs function App()"); runs.push({ code: body, allowError: flags.includes("allow-error"), outputs: [] }); }
        if (lang === "output" && (flags[0] === "load" || flags[0] === "click")) { if (!runs.length) fail(id, "output without run block"); runs.at(-1).outputs.push({ when: flags[0], text: body }); }
        const cap = q[0] ?? (tone === "output" ? { load: "Output on first load", click: "Output after one click" }[flags[0]] ?? "Output" : LABELS[tone] ?? "");
        const prefix = q[0] && ["bad", "good", "simple", "source"].includes(tone) ? `${LABELS[tone]}: ` : "";
        html += `<div class="code ${tone}"><div class="bar"><span>${inline(prefix + cap, id)}</span>${run ? `<a href="../labs/playground.html#${Buffer.from(body).toString("base64url")}">Run it</a>` : ""}${tone === "output" ? "" : '<button class="copy">Copy</button>'}</div><pre><code>${tone === "output" || lang === "text" ? esc(body) : highlight(body)}</code></pre></div>`; continue;
      }
      if ((m = l.match(/^:::(\w+)\s*(.*)$/))) { i++; const inner = block(":::"); const t = inline(m[2], id);
        if (m[1] === "details") html += `<details><summary>${t}</summary>${inner}</details>`;
        else if (["key", "note", "warn", "practice"].includes(m[1])) html += `<aside class="${m[1]}">${t ? `<b>${t}</b>` : ""}${inner}</aside>`; else fail(id, `unknown block :::${m[1]}`); continue; }
      if ((m = l.match(/^(#{2,3}) (.+)$/))) { const h = m[1].length, s = slug(m[2]); if (h === 2) toc.push([s, m[2]]); html += `<h${h} id="${s}">${inline(m[2], id)}</h${h}>`; i++; continue; }
      if (l.startsWith("|")) { const rows = []; while (lines[i]?.startsWith("|")) rows.push(lines[i++].trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|")));
        const [head, , ...body] = rows; if (body.some(r => r.length !== head.length)) fail(id, `table column mismatch near: ${l}`);
        html += `<div class="scroll"><table><thead><tr>${head.map(c => `<th>${inline(c, id)}</th>`).join("")}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${inline(c, id)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; continue; }
      if ((m = l.match(/^(-|\d+\.) /))) { const ol = m[1] !== "-", start = parseInt(m[1]) || 1, items = []; const re = ol ? /^\d+\. / : /^- /;
        while (i < lines.length && (re.test(lines[i]) || /^ {2,}\S/.test(lines[i]))) { if (re.test(lines[i])) items.push(lines[i].replace(re, "")); else items[items.length - 1] += " " + lines[i].trim(); i++; }
        html += `<${ol ? `ol start="${start}"` : "ul"}>${items.map(t => `<li>${inline(t, id)}</li>`).join("")}</${ol ? "ol" : "ul"}>`; continue; }
      const p = []; while (i < lines.length && lines[i].trim() && !/^(```|:::|#{2,3} |\||- |\d+\. )/.test(lines[i])) p.push(lines[i++]); if (!p.length) fail(id, `cannot parse line: ${l}`);
      html += `<p>${inline(p.join(" "), id)}</p>`;
    }
    if (stop) fail(id, "unclosed ::: block"); return html;
  }
  while (!lines[i].trim()) i++; let lead = ""; while (lines[i]?.trim()) lead += (lead ? " " : "") + lines[i++];
  return { lead: inline(lead, id), html: block(), toc, runs, figs, words: md.split(/\s+/).length };
}
