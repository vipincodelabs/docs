"use client";

import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Group, Item, Lines, ease, spring } from "./motion-kit";

const projects = [
  { id: "harbor", title: "Harbor", role: "Booking app", year: "2026", art: "from-sky-200 to-blue-900", text: "A calm way to book small ferries. I designed the flow and built the front end." },
  { id: "field", title: "Field Notes", role: "Reading site", year: "2025", art: "from-lime-100 to-green-900", text: "A magazine about farming, made for slow phones and slow networks." },
  { id: "ember", title: "Ember", role: "Online shop", year: "2025", art: "from-amber-100 to-red-800", text: "A shop for hand-made stoves. Page load dropped from five seconds to one." },
  { id: "tone", title: "Tone", role: "Music tool", year: "2024", art: "from-violet-200 to-indigo-950", text: "A browser tool that helps singers find the right key." },
];
type Project = (typeof projects)[number];

// #region header
const sections = ["work", "about", "contact"];

function Header() {
  const [active, setActive] = useState("");

  useEffect(() => {
    // A thin line in the middle of the screen decides which section is active
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sections.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between bg-stone-50/90 px-6 py-4 backdrop-blur sm:px-12">
      <a href="#top" className="font-semibold">Mina Park</a>
      <nav aria-label="Main" className="flex">
        {sections.map((id) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined} className="relative px-3 py-2 text-sm capitalize">
            {active === id && <motion.span layoutId="section-pill" transition={spring.snappy} style={{ borderRadius: 99 }} className="absolute inset-0 bg-stone-200" />}
            <span className="relative">{id}</span>
          </a>
        ))}
      </nav>
    </header>
  );
}
// #endregion

// #region hero
function Hero() {
  return (
    <section id="top" className="flex min-h-screen flex-col justify-end px-6 pb-16 pt-32 sm:px-12">
      <h1 className="text-[clamp(3rem,10vw,8rem)] font-semibold leading-none tracking-tighter">
        <Lines lines={["I build quiet,", "careful websites."]} delay={0.1} />
      </h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.55, ease: ease.out }}
        className="mt-8 max-w-md text-lg text-stone-600"
      >
        Front-end developer in Busan. I work with small teams that care about details.
      </motion.p>
    </section>
  );
}
// #endregion

// #region work
function Work() {
  const [open, setOpen] = useState<Project | null>(null);

  return (
    <section id="work" className="px-6 py-28 sm:px-12">
      <h2 className="mb-12 text-3xl font-semibold tracking-tight">Selected work</h2>
      <Group className="grid gap-x-8 gap-y-14 sm:grid-cols-2">
        {projects.map((project) => (
          <Item key={project.id}>
            <button onClick={() => setOpen(project)} className="group block w-full text-left">
              <motion.div layoutId={`art-${project.id}`} transition={spring.soft} style={{ borderRadius: 16 }} className={`aspect-4/3 bg-linear-to-br ${project.art}`} />
              <span className="mt-4 flex justify-between">
                <span className="font-medium underline-offset-4 group-hover:underline">{project.title}</span>
                <span className="text-stone-500">{project.year}</span>
              </span>
              <span className="text-sm text-stone-500">{project.role}</span>
            </button>
          </Item>
        ))}
      </Group>
      <AnimatePresence>
        {open && <ProjectSheet key={open.id} project={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </section>
  );
}
// #endregion

// #region sheet
function ProjectSheet({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.documentElement.style.overflow = "hidden"; // stop the page behind
    return () => {
      document.documentElement.style.overflow = "";
      opener?.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={project.title}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-transparent p-4 sm:p-10"
    >
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-stone-50" />
      <article className="relative mx-auto max-w-4xl">
        <motion.div layoutId={`art-${project.id}`} transition={spring.soft} style={{ borderRadius: 24 }} className={`aspect-video bg-linear-to-br ${project.art}`} />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.4 } }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          className="mt-8 flex flex-wrap items-start justify-between gap-6"
        >
          <div className="max-w-lg">
            <h3 className="text-4xl font-semibold tracking-tight">{project.title}</h3>
            <p className="mt-3 text-lg text-stone-600">{project.text}</p>
          </div>
          <button onClick={onClose} className="rounded-full bg-stone-900 px-5 py-2.5 text-white">Close</button>
        </motion.div>
      </article>
    </dialog>
  );
}
// #endregion

// #region magnetic
function Magnetic({ children }: { children: ReactNode }) {
  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const x = useSpring(pullX, { stiffness: 220, damping: 18 });
  const y = useSpring(pullY, { stiffness: 220, damping: 18 });

  function move(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    pullX.set((event.clientX - box.left - box.width / 2) * 0.3);
    pullY.set((event.clientY - box.top - box.height / 2) * 0.3);
  }

  return (
    <span onPointerMove={move} onPointerLeave={() => { pullX.set(0); pullY.set(0); }} className="-m-6 inline-block p-6">
      <motion.span style={{ x, y }} className="inline-block">{children}</motion.span>
    </span>
  );
}
// #endregion

export default function Portfolio() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-stone-50 text-stone-900">
        <Header />
        <main>
          <Hero />
          <Work />
          <section id="about" className="bg-stone-200 px-6 py-28 sm:px-12">
            <Group className="grid gap-10 sm:grid-cols-2">
              <Item><h2 className="text-3xl font-semibold tracking-tight">Nine years of making the web feel simple</h2></Item>
              <Item className="space-y-4 text-lg text-stone-700">
                <p>I started as a print designer. That taught me to care about space, rhythm, and type.</p>
                <p>Today I write React and TypeScript, and I test everything on an old phone.</p>
              </Item>
            </Group>
          </section>
          <section id="contact" className="grid min-h-[80vh] content-center justify-items-start gap-10 px-6 sm:px-12">
            <h2 className="text-5xl font-semibold tracking-tighter sm:text-7xl"><Lines lines={["Have a project?", "Tell me about it."]} /></h2>
            <Magnetic><a href="mailto:hello@example.com" className="block rounded-full bg-stone-900 px-8 py-5 text-white">Write to me</a></Magnetic>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}
