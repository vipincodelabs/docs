import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

const script = readFileSync("assets/app.js", "utf8");

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.theme = "light";
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  document.body.dataset.chapter = "01-fundamentals";
  document.body.innerHTML = `
    <button id="theme-toggle">Theme</button>
    <button id="menu-toggle" aria-expanded="false">Chapters</button>
    <aside id="sidebar"><input id="chapter-search"><p id="search-status"></p>
      <div class="nav-group"><a href="chapters/01-fundamentals.html">Form fundamentals</a></div>
      <div class="nav-group"><a href="chapters/11-file-uploads.html">Images and uploads</a></div>
    </aside>
    <button class="mark-complete" aria-pressed="false">Mark as learned</button>
    <a data-card="01-fundamentals" href="chapters/01-fundamentals.html"><span class="learned-badge" hidden>Learned</span></a>
    <p id="learning-progress"></p><div id="toast"></div>`;
  new Function(script)();
});

describe("offline documentation controls", () => {
  it("filters chapters and announces the result", () => {
    const search = document.querySelector<HTMLInputElement>("#chapter-search")!;
    search.value = "uploads";
    search.dispatchEvent(new Event("input"));
    expect(document.querySelector("#search-status")).toHaveTextContent("1 matching chapter");
    expect(document.querySelectorAll<HTMLElement>(".nav-group")[0].hidden).toBe(true);
  });
  it("stores learned state and carries it to navigation links", () => {
    document.querySelector<HTMLButtonElement>(".mark-complete")!.click();
    expect(document.querySelector(".mark-complete")).toHaveAttribute("aria-pressed", "true");
    expect(document.querySelector("#learning-progress")).toHaveTextContent("1 / 23 learned");
    expect(document.querySelector("a")!.href).toContain("learned=01-fundamentals");
  });
  it("switches theme and opens the mobile chapter menu", () => {
    document.querySelector<HTMLButtonElement>("#theme-toggle")!.click();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.querySelector("a")!.href).toContain("theme=dark");
    document.querySelector<HTMLButtonElement>("#menu-toggle")!.click();
    expect(document.querySelector("#menu-toggle")).toHaveAttribute("aria-expanded", "true");
    expect(document.querySelector("#sidebar")).toHaveClass("is-open");
  });
});
