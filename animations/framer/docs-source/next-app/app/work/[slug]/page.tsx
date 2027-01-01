import { getProject } from "@/lib/projects";
import { notFound } from "next/navigation";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  return (
    <main className="p-6">
      <h1 className="text-5xl font-semibold">{project.title}</h1>
    </main>
  );
}
