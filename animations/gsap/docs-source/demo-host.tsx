import { useState } from "react";
import { createRoot } from "react-dom/client";
import { demos } from "./.registry";

const params = new URLSearchParams(location.search);
const name = params.get("d") ?? "";
const Demo = demos[name];
document.title = `${name} · GSAP demo`;

function Host() {
  // GSAP does not follow the reduced motion setting by itself, so the demo waits until you ask for it.
  const [ready, setReady] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!Demo) return <p>Demo not found: {name}</p>;
  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center p-6">
        <button onClick={() => setReady(true)} className="rounded-lg bg-slate-900 px-5 py-3 text-white">This demo moves. Start it</button>
      </div>
    );
  }
  return params.has("full") ? <Demo /> : <div className="grid min-h-screen place-items-center p-6"><Demo /></div>;
}

createRoot(document.getElementById("root")!).render(<Host />);
