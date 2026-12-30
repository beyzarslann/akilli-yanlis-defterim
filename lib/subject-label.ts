/** "AYT Matematik": the name alone is ambiguous between TYT and AYT. */
export function subjectLabel({ section, name }: { section: string | null; name: string }): string {
  return section ? `${section} ${name}` : name;
}
