import type { CatalogSubject } from "@/lib/catalog";

/** "AYT Matematik": the name alone is ambiguous between TYT and AYT. */
export function subjectLabel({ section, name }: CatalogSubject): string {
  return section ? `${section} ${name}` : name;
}
