export type Project = { slug: string; title: string };

const projects: Project[] = [
  { slug: "harbor", title: "Harbor" },
  { slug: "field-notes", title: "Field Notes" },
  { slug: "ember", title: "Ember" },
];

export async function getProjects() {
  return projects; // later: read from your database
}

export async function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
