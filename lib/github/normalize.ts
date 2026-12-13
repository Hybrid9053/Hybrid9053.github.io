/**
 * Pure functions used by scripts/sync-github.ts and the site. No network access here,
 * so every rule (what is public, what is eligible, which links are trusted) is unit-tested.
 */
import { PORTFOLIO_TOPIC, STATUS_TOPICS, type RawRepo, type RepoStatus, type SnapshotRepo } from "./types";

export type DiscoveryConfig = {
  owner: string;
  /** Repositories never shown: profile README, this website, coursework, superseded sites. */
  exclude: readonly string[];
};

/** Parse the first recognised `status-*` topic. Unknown statuses are ignored, never guessed. */
export function parseStatus(topics: readonly string[]): RepoStatus | null {
  for (const t of topics) {
    if (!t.startsWith("status-")) continue;
    const s = t.slice("status-".length);
    if ((STATUS_TOPICS as readonly string[]).includes(s)) return s as RepoStatus;
  }
  return null;
}

/** Accept only absolute https URLs without credentials. Anything else is dropped. */
export function safeHttpsUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.trim();
  if (!v) return null;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" || u.username || u.password || !u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Is this repository public, original and owned by the configured account? */
export function isPublicOriginal(repo: RawRepo, config: DiscoveryConfig): boolean {
  if (repo.private || (repo.visibility && repo.visibility !== "public")) return false;
  if (repo.fork || repo.archived || repo.disabled) return false;
  if (repo.owner.login.toLowerCase() !== config.owner.toLowerCase()) return false;
  if (config.exclude.some((n) => n.toLowerCase() === repo.name.toLowerCase())) return false;
  return true;
}

/** Normalise one repository. `homepageVerified` is filled in later by the sync script. */
export function normalizeRepo(repo: RawRepo, languages: string[] = []): SnapshotRepo {
  const topics = [...(repo.topics ?? [])].map((t) => t.toLowerCase()).sort();
  return {
    name: repo.name,
    url: repo.html_url,
    description: repo.description?.trim() || null,
    language: repo.language,
    languages: languages.length ? languages : repo.language ? [repo.language] : [],
    topics,
    portfolio: topics.includes(PORTFOLIO_TOPIC),
    status: parseStatus(topics),
    homepage: safeHttpsUrl(repo.homepage),
    homepageVerified: false,
    license: repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION" ? repo.license.spdx_id : null,
    stars: repo.stargazers_count,
    createdAt: repo.created_at,
    updatedAt: repo.updated_at,
    pushedAt: repo.pushed_at,
  };
}

/** Filter + normalise, newest activity first. */
export function buildRepoList(raw: RawRepo[], config: DiscoveryConfig): SnapshotRepo[] {
  return raw
    .filter((r) => isPublicOriginal(r, config))
    .map((r) => normalizeRepo(r))
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));
}

/** The repository URL must belong to the configured owner on github.com. */
export function isOwnRepoUrl(url: string, owner: string): boolean {
  try {
    const u = new URL(url);
    const [account, name, ...rest] = u.pathname.split("/").filter(Boolean);
    return u.protocol === "https:" && u.hostname === "github.com" && account?.toLowerCase() === owner.toLowerCase() && !!name && rest.length === 0;
  } catch {
    return false;
  }
}
