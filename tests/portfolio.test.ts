import { describe, expect, it } from "vitest";
import { categoriesFromTopics, discoveredRepos, findRepo, formatDate, portfolioEntries, snapshot, verifiedRepoUrl } from "@/lib/portfolio";
import { getProject, projects } from "@/data/projects";
import type { Snapshot, SnapshotRepo } from "@/lib/github/types";

const repo = (over: Partial<SnapshotRepo>): SnapshotRepo => ({
  name: "x",
  url: "https://github.com/Hybrid9053/x",
  description: "d",
  language: "Go",
  languages: ["Go"],
  topics: [],
  portfolio: false,
  status: null,
  homepage: null,
  homepageVerified: false,
  license: null,
  stars: 0,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  pushedAt: "2026-01-01T00:00:00Z",
  ...over,
});

const snap = (repos: SnapshotRepo[]): Snapshot => ({ owner: "Hybrid9053", generatedAt: null, source: "seed", repos });

describe("snapshot", () => {
  it("is a valid committed snapshot with only public data fields", () => {
    expect(snapshot.owner).toBe("Hybrid9053");
    expect(Array.isArray(snapshot.repos)).toBe(true);
    for (const r of snapshot.repos) expect(r.url.startsWith("https://github.com/Hybrid9053/")).toBe(true);
  });
});

describe("discovery", () => {
  it("lists only portfolio-tagged repositories that are not curated", () => {
    const s = snap([
      repo({ name: "tagged", portfolio: true, topics: ["portfolio", "android"] }),
      repo({ name: "untagged" }),
      repo({ name: "vdl", portfolio: true }), // already a case study
    ]);
    expect(discoveredRepos(s).map((r) => r.name)).toEqual(["tagged"]);
    const extra = portfolioEntries(s).find((e) => e.key === "repo:tagged")!;
    expect(extra.kind).toBe("repository");
    expect(extra.external).toBe(true);
    expect(extra.categories).toEqual(["mobile"]);
  });

  it("shows a repository's live link only after it was verified", () => {
    const s = snap([
      repo({ name: "a", portfolio: true, homepage: "https://a.example", homepageVerified: false }),
      repo({ name: "b", portfolio: true, homepage: "https://b.example", homepageVerified: true }),
    ]);
    const byKey = Object.fromEntries(portfolioEntries(s).map((e) => [e.key, e]));
    expect(byKey["repo:a"].demoUrl).toBeNull();
    expect(byKey["repo:b"].demoUrl).toBe("https://b.example");
  });

  it("keeps every curated case study even when GitHub data is missing", () => {
    const entries = portfolioEntries(snap([]));
    expect(entries.filter((e) => e.kind === "case-study")).toHaveLength(projects.length);
    for (const e of entries) expect(e.repoUrl).toBeNull();
  });

  it("links a repository only when it is in the snapshot", () => {
    const vdl = getProject("vdl")!;
    expect(verifiedRepoUrl(vdl, snap([]))).toBeNull();
    expect(verifiedRepoUrl(vdl, snap([repo({ name: "vdl" })]))).toBe("https://github.com/Hybrid9053/vdl");
    expect(findRepo("VDL", snap([repo({ name: "vdl" })]))?.name).toBe("vdl");
  });

  it("maps topics to categories with a software fallback", () => {
    expect(categoriesFromTopics(["machine-learning", "react"]).sort()).toEqual(["ai", "web"]);
    expect(categoriesFromTopics(["misc"])).toEqual(["software"]);
  });

  it("formats dates deterministically", () => {
    expect(formatDate("2026-12-10T16:48:25Z")).toBe("10 Dec 2026");
    expect(formatDate(null)).toBeNull();
    expect(formatDate("nonsense")).toBeNull();
  });
});
