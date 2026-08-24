export function getLastActivityIso(project) {
  const noteDates = (project.project_notes ?? []).map((note) => note.created_at)
  return [project.created_at, ...noteDates].sort().at(-1)
}
