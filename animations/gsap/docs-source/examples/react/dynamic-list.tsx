"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

export default function DynamicList() {
  const root = useRef<HTMLDivElement>(null);
  const nextId = useRef(3);
  const [items, setItems] = useState([{ id: 1, text: "Buy bread" }, { id: 2, text: "Water plants" }]);
  const { contextSafe } = useGSAP({ scope: root });

  // Enter: animate only rows that we have not seen
  useGSAP(() => {
    const fresh = gsap.utils.toArray<HTMLElement>(".row:not([data-seen])");
    fresh.forEach((row) => { row.dataset.seen = "true"; });
    if (fresh.length) gsap.from(fresh, { height: 0, opacity: 0, duration: 0.35, ease: "power2.out" });
  }, { scope: root, dependencies: [items] });

  // Exit: animate first, then remove from state
  const remove = contextSafe((id: number, row: HTMLElement) => {
    gsap.to(row, { height: 0, opacity: 0, duration: 0.25, overwrite: true, onComplete: () => setItems((list) => list.filter((item) => item.id !== id)) });
  });

  return (
    <div ref={root} className="min-h-72 w-72">
      <button onClick={() => setItems([...items, { id: nextId.current, text: `Task ${nextId.current++}` }])} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Add a task</button>
      <ul className="mt-4">
        {items.map((item) => (
          <li key={item.id} className="row overflow-hidden">
            <div className="mb-2 flex justify-between rounded-xl bg-slate-100 px-4 py-3">
              {item.text}
              <button aria-label={`Remove ${item.text}`} onClick={(event) => remove(item.id, event.currentTarget.closest("li")!)}>×</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
