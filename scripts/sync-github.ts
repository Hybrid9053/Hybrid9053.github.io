/**
 * Build-time GitHub sync: writes data/github-snapshot.json.
 *
 *   npm run sync:github            refresh the snapshot
 *   GITHUB_SYNC=off npm run build  skip the refresh (offline builds)
 *
 * Optional GITHUB_TOKEN (read-only, public data) raises the API rate limit. The token is
 * used only in this Node process; it is never written to the snapshot or sent to browsers.
 *
 * This script never fails the build: on any error it keeps the existing snapshot and exits 0.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildRepoList } from "../lib/github/normalize";
import type { RawRepo, Snapshot, SnapshotRepo } from "../lib/github/types";
import { githubDiscovery } from "../data/github";

const SNAPSHOT_PATH = resolve(__dirname, "../data/github-snapshot.json");
const API = "https://api.github.com";
const TIMEOUT_MS = 10_000;

function headers(): Record<string, string> {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "ibrahybrid.me-sync",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: headers(), signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${new URL(url).pathname}`);
  return (await res.json()) as T;
}

async function fetchAllRepos(owner: string): Promise<RawRepo[]> {
  const all: RawRepo[] = [];
  for (let page = 1; page <= 5; page++) {
    const batch = await getJson<RawRepo[]>(`${API}/users/${owner}/repos?type=owner&per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

async function fetchLanguages(owner: string, name: string): Promise<string[]> {
  try {
    const langs = await getJson<Record<string, number>>(`${API}/repos/${owner}/${name}/languages`);
    return Object.entries(langs)
      .sort((a, b) => b[1] - a[1])
      .map(([l]) => l)
      .slice(0, 6);
  } catch {
    return [];
  }
}

/** A homepage counts as verified only if it answers with a 2xx/3xx status over https. */
async function verifyHomepage(url: string): Promise<boolean> {
  for (const method of ["HEAD", "GET"] as const) {
    try {
      const res = await fetch(url, { method, redirect: "follow", signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (res.ok) return true;
      if (method === "GET") return false;
    } catch {
      if (method === "GET") return false;
    }
  }
  return false;
}

function readExisting(): Snapshot | null {
  try {
    return JSON.parse(readFileSync(SNAPSHOT_PATH, "utf8")) as Snapshot;
  } catch {
    return null;
  }
}

async function main() {
  if (process.env.GITHUB_SYNC === "off") {
    console.log("[sync-github] GITHUB_SYNC=off: keeping the existing snapshot.");
    return;
  }
  const { owner } = githubDiscovery;
  const raw = await fetchAllRepos(owner);
  const list = buildRepoList(raw, githubDiscovery);

  const repos: SnapshotRepo[] = [];
  for (const repo of list) {
    const languages = await fetchLanguages(owner, repo.name);
    const homepageVerified = repo.homepage ? await verifyHomepage(repo.homepage) : false;
    repos.push({ ...repo, languages: languages.length ? languages : repo.languages, homepageVerified });
  }

  const snapshot: Snapshot = { owner, generatedAt: new Date().toISOString(), source: "github-api", repos };
  const previous = readExisting();
  // Avoid rewriting the file when only the timestamp would change.
  if (previous && JSON.stringify(previous.repos) === JSON.stringify(repos)) {
    console.log(`[sync-github] ${repos.length} repositories, no changes.`);
    return;
  }
  writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + "\n");
  const eligible = repos.filter((r) => r.portfolio).length;
  console.log(`[sync-github] wrote ${repos.length} repositories (${eligible} with the portfolio topic).`);
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.warn(`[sync-github] sync skipped, keeping the existing snapshot: ${message}`);
  process.exitCode = 0;
});
