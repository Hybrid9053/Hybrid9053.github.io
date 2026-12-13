/** Pure filtering for the projects explorer (shared by the client component and tests). */
import type { ProjectCategory, ProjectStatus } from "@/data/projects";

export type ExplorerFilter = {
  query: string;
  category: "all" | ProjectCategory;
  status: "all" | ProjectStatus;
};

type Filterable = {
  title: string;
  summary: string;
  categories: ProjectCategory[];
  status: ProjectStatus | null;
  languages: string[];
  topics: string[];
};

export function filterEntries<T extends Filterable>(entries: T[], f: ExplorerFilter): T[] {
  const terms = f.query.toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((e) => {
    if (f.category !== "all" && !e.categories.includes(f.category)) return false;
    if (f.status !== "all" && e.status !== f.status) return false;
    if (!terms.length) return true;
    const haystack = [e.title, e.summary, ...e.languages, ...e.topics].join(" ").toLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
}
