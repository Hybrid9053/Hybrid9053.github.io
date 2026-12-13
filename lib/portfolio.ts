/**
 * Combines curated case studies (data/projects.ts) with the GitHub snapshot.
 * Server-only data shaping; the browser receives plain serialisable objects.
 */
import snapshotJson from "@/data/github-snapshot.json";
import { projects, repoUrl, type IndexedProject, type ProjectCategory, type ProjectStatus } from "@/data/projects";
import type { Snapshot, SnapshotRepo } from "@/lib/github/types";

export const snapshot = snapshotJson as Snapshot;

export function findRepo(name: string | null, snap: Snapshot = snapshot): SnapshotRepo | undefined {
  if (!name) return undefined;
  return snap.repos.find((r) => r.name.toLowerCase() === name.toLowerCase());
}

/** A project card/listing entry; serialisable for the client-side explorer. */
export type PortfolioEntry = {
  key: string;
  kind: "case-study" | "repository";
  title: string;
  summary: string;
  href: string;
  external: boolean;
  status: ProjectStatus | null;
  categories: ProjectCategory[];
  languages: string[];
  topics: string[];
  repoUrl: string | null;
  demoUrl: string | null;
  updatedAt: string | null;
  featured: boolean;
  index: string | null;
};

function fromCaseStudy(p: IndexedProject, snap: Snapshot): PortfolioEntry {
  const repo = findRepo(p.repo, snap);
  return {
    key: p.slug,
    kind: "case-study",
    title: p.title,
    summary: p.summary,
    href: `/projects/${p.slug}`,
    external: false,
    status: p.status,
    categories: p.categories,
    languages: repo?.languages.length ? repo.languages.slice(0, 4) : [],
    // Searchable keywords: repository topics plus the curated technology stack.
    topics: [...(repo?.topics ?? []), ...p.stack],
    repoUrl: repo ? repo.url : null,
    demoUrl: p.demoUrl,
    updatedAt: repo?.pushedAt ?? null,
    featured: p.featured,
    index: p.index,
  };
}

/** Topic → category guesses for automatically discovered repositories. */
const topicCategories: [RegExp, ProjectCategory][] = [
  [/^(ai|ml|machine-learning|deep-learning|llm|computer-vision|nlp)$/, "ai"],
  [/^(android|ios|mobile|kotlin|flutter|react-native)$/, "mobile"],
  [/^(web|website|nextjs|react|html|frontend)$/, "web"],
  [/^(security|cybersecurity|infosec|networking)$/, "security"],
  [/^(fintech|payments|trading)$/, "fintech"],
];

export function categoriesFromTopics(topics: string[]): ProjectCategory[] {
  const found = new Set<ProjectCategory>();
  for (const t of topics) for (const [re, c] of topicCategories) if (re.test(t)) found.add(c);
  return found.size ? [...found] : ["software"];
}

function fromRepository(r: SnapshotRepo): PortfolioEntry {
  return {
    key: `repo:${r.name}`,
    kind: "repository",
    title: r.name,
    summary: r.description ?? "No description on GitHub yet.",
    href: r.url,
    external: true,
    status: r.status,
    categories: categoriesFromTopics(r.topics),
    languages: r.languages.slice(0, 4),
    topics: r.topics.filter((t) => t !== "portfolio" && !t.startsWith("status-")),
    repoUrl: r.url,
    demoUrl: r.homepage && r.homepageVerified ? r.homepage : null,
    updatedAt: r.pushedAt,
    featured: false,
    index: null,
  };
}

/** Repositories with the `portfolio` topic that are not already a curated case study. */
export function discoveredRepos(snap: Snapshot = snapshot): SnapshotRepo[] {
  const curated = new Set(projects.map((p) => p.repo?.toLowerCase()).filter(Boolean));
  return snap.repos.filter((r) => r.portfolio && !curated.has(r.name.toLowerCase()));
}

export function portfolioEntries(snap: Snapshot = snapshot): PortfolioEntry[] {
  return [...projects.map((p) => fromCaseStudy(p, snap)), ...discoveredRepos(snap).map(fromRepository)];
}

/** Repository link for a case study — only when the repo is present in the snapshot. */
export function verifiedRepoUrl(p: IndexedProject, snap: Snapshot = snapshot): string | null {
  const repo = findRepo(p.repo, snap);
  return repo ? repoUrl(repo.name) : null;
}

export function relatedProjects(p: IndexedProject): IndexedProject[] {
  return p.related.map((slug) => projects.find((x) => x.slug === slug)).filter((x): x is IndexedProject => !!x);
}

/** Format an ISO date as e.g. "10 Dec 2026" (fixed locale/timezone for stable output). */
export function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
}
