export type Project = { slug: string; title: string; text: string };

const projects: Project[] = [
  { slug: "harbor", title: "Harbor", text: "A timetable for small boats." },
  { slug: "field-notes", title: "Field Notes", text: "A diary for farmers." },
  { slug: "ember", title: "Ember", text: "A shop for old lamps." },
];

export async function getProjects() {
  return projects; // later: read from your database
}
