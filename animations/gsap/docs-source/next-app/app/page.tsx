import { Reveal } from "@/components/animation/reveal";
import { SplitHeading } from "@/components/animation/split-heading";
import { getProjects } from "@/lib/projects";

// A Server Component: it can read data, and it sends the text as HTML.
export default async function HomePage() {
  const projects = await getProjects();

  return (
    <main className="mx-auto max-w-4xl px-6 py-24">
      <SplitHeading className="text-6xl font-semibold tracking-tight">We build small, useful things</SplitHeading>
      <Reveal className="mt-20 grid gap-5 sm:grid-cols-3">
        {projects.map((project) => (
          <article key={project.slug} className="rounded-2xl bg-stone-100 p-6">
            <h2 className="text-xl font-semibold">{project.title}</h2>
            <p className="mt-2 text-stone-600">{project.text}</p>
          </article>
        ))}
      </Reveal>
    </main>
  );
}
