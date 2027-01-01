import { CurtainLink } from "@/components/motion/route-curtain";
import { RevealItem, RevealList } from "@/components/motion/reveal";
import { getProjects } from "@/lib/projects";

// Server Component: data loading stays on the server.
export default async function WorkPage() {
  const projects = await getProjects();

  return (
    <main className="p-6">
      <h1 className="mb-8 text-5xl font-semibold">Work</h1>
      <RevealList className="space-y-4">
        {projects.map((project) => (
          <RevealItem key={project.slug}>
            <CurtainLink href={`/work/${project.slug}`} className="text-2xl underline">
              {project.title}
            </CurtainLink>
          </RevealItem>
        ))}
      </RevealList>
    </main>
  );
}
