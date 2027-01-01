"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, Reorder, motion } from "motion/react";
import { useRef, useState } from "react";
import { Counter, ease, spring, time } from "./motion-kit";

// #region sidebar
const pages = [
  { name: "Orders", icon: "▤" },
  { name: "Customers", icon: "◎" },
  { name: "Settings", icon: "✲" },
];

function Sidebar() {
  const [open, setOpen] = useState(true);
  const [page, setPage] = useState("Orders");

  return (
    // Width changes layout, but only here and only on click. That is fine.
    <motion.aside initial={false} animate={{ width: open ? 208 : 72 }} transition={{ duration: 0.3, ease: ease.out }} className="sticky top-0 h-screen shrink-0 overflow-hidden bg-slate-900 p-4 text-slate-200 max-sm:hidden">
      <button aria-expanded={open} aria-label="Toggle sidebar" onClick={() => setOpen(!open)} className="mb-8 size-10 rounded-lg hover:bg-slate-800">☰</button>
      <nav aria-label="Main" className="space-y-1">
        {pages.map(({ name, icon }) => (
          <button key={name} aria-label={name} aria-current={page === name ? "page" : undefined} onClick={() => setPage(name)} className="relative flex h-10 w-full items-center gap-4 px-3 text-left">
            {page === name && <motion.span layoutId="page-pill" transition={spring.snappy} style={{ borderRadius: 8 }} className="absolute inset-0 bg-slate-700" />}
            <span className="relative w-4 text-center" aria-hidden>{icon}</span>
            <motion.span animate={{ opacity: open ? 1 : 0 }} transition={{ duration: time.fast }} className="relative whitespace-nowrap">{name}</motion.span>
          </button>
        ))}
      </nav>
    </motion.aside>
  );
}
// #endregion

// #region chart
const sales = {
  "This week": [42, 58, 51, 73, 66, 88, 61],
  "Last week": [38, 44, 60, 49, 71, 64, 52],
};
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
type Range = keyof typeof sales;
const MAX = 100;

function SalesChart() {
  const [range, setRange] = useState<Range>("This week");
  const [active, setActive] = useState<number | null>(null);
  const data = sales[range];
  const total = data.reduce((sum, value) => sum + value, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-medium">Orders per day</h2>
          <p className="text-sm text-slate-500" aria-live="polite">{active === null ? `${total} in total` : `${days[active]}: ${data[active]} orders`}</p>
        </div>
        <div className="flex rounded-lg bg-slate-100 p-1 text-sm">
          {(Object.keys(sales) as Range[]).map((name) => (
            <button key={name} aria-pressed={range === name} onClick={() => setRange(name)} className="relative px-3 py-1.5">
              {range === name && <motion.span layoutId="range" transition={spring.snappy} style={{ borderRadius: 6 }} className="absolute inset-0 bg-white shadow-sm" />}
              <span className="relative">{name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex h-48 border-b border-slate-300" onPointerLeave={() => setActive(null)}>
        {data.map((value, i) => (
          // The full column is the hover and focus target, not only the thin bar
          <button key={days[i]} aria-label={`${days[i]}: ${value} orders`} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} className="flex h-full flex-1 justify-center">
            <span className="relative block h-full w-6 overflow-hidden">
              {/* Move a full-height bar up from below. No height animation needed. */}
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: `${100 - (value / MAX) * 100}%`, opacity: active === null || active === i ? 1 : 0.4 }}
                transition={{ y: { ...spring.soft, delay: i * 0.03 }, opacity: { duration: 0.15 } }}
                className="absolute inset-0 rounded-t bg-blue-600"
              />
            </span>
          </button>
        ))}
      </div>
      <div className="mt-2 flex text-xs text-slate-500" aria-hidden>{days.map((day) => <span key={day} className="flex-1 text-center">{day}</span>)}</div>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-slate-500">Show as table</summary>
        <table className="mt-2 w-full text-left"><tbody>{data.map((value, i) => <tr key={days[i]}><th className="font-normal">{days[i]}</th><td className="tabular-nums">{value}</td></tr>)}</tbody></table>
      </details>
    </section>
  );
}
// #endregion

// #region tasks
function Tasks({ onDone }: { onDone: (task: string) => void }) {
  const [tasks, setTasks] = useState(["Pack order 1042", "Call Blue Bakery", "Refund order 1031", "Print labels"]);

  function finish(task: string) {
    setTasks((list) => list.filter((item) => item !== task));
    onDone(task);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="mb-4 font-medium">Today <span className="text-sm font-normal text-slate-500">(drag to sort)</span></h2>
      <Reorder.Group axis="y" values={tasks} onReorder={setTasks} className="space-y-2">
        <AnimatePresence initial={false}>
          {tasks.map((task) => (
            <Reorder.Item key={task} value={task} exit={{ opacity: 0, x: 40, transition: { duration: time.fast } }} whileDrag={{ scale: 1.03 }} className="flex cursor-grab items-center gap-3 rounded-lg bg-slate-100 px-4 py-3 text-sm select-none">
              <button aria-label={`Finish: ${task}`} onClick={() => finish(task)} className="size-5 shrink-0 rounded-full border-2 border-slate-400 hover:border-blue-600" />
              {task}
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {tasks.length === 0 && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-slate-500">All done. Nice work.</motion.p>}
    </section>
  );
}
// #endregion

// #region toasts
type Toast = { id: number; text: string };

function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div role="status" className="pointer-events-none fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            transition={spring.snappy}
            className="rounded-xl bg-slate-900 px-5 py-3 text-sm text-white shadow-lg"
          >
            {toast.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
// #endregion

const stats = [
  { label: "Orders", value: 439, prefix: "" },
  { label: "Income", value: 21840, prefix: "$" },
  { label: "New customers", value: 57, prefix: "" },
];

export default function Dashboard() {
  const nextId = useRef(0);
  const [toasts, setToasts] = useState<Toast[]>([]);

  function notify(text: string) {
    const id = nextId.current++;
    setToasts((list) => [...list, { id, text }]);
    setTimeout(() => setToasts((list) => list.filter((toast) => toast.id !== id)), 2500);
  }

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <div className="flex min-h-screen bg-slate-50 text-slate-900">
          <Sidebar />
          <main className="min-w-0 flex-1 space-y-6 p-5 sm:p-8">
            <h1 className="text-2xl font-semibold">Good morning, Ada</h1>
            <dl className="grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <dt className="text-sm text-slate-500">{stat.label}</dt>
                  <dd className="mt-1 text-3xl font-semibold"><Counter to={stat.value} prefix={stat.prefix} /></dd>
                </div>
              ))}
            </dl>
            <div className="grid items-start gap-6 lg:grid-cols-3">
              <SalesChart />
              <Tasks onDone={(task) => notify(`Finished: ${task}`)} />
            </div>
          </main>
          <Toasts toasts={toasts} />
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
