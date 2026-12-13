import { describe, expect, it } from "vitest";
import { filterEntries } from "@/lib/explorer";
import type { ProjectCategory, ProjectStatus } from "@/data/projects";

const e = (title: string, categories: ProjectCategory[], status: ProjectStatus | null, languages: string[] = [], topics: string[] = []) => ({
  title,
  summary: `${title} summary`,
  categories,
  status,
  languages,
  topics,
});
const entries = [e("VDL", ["mobile", "software"], "stable", ["Python"], ["yt-dlp"]), e("Site", ["web"], "live", ["HTML"]), e("Repo", ["software"], null)];
const all = { query: "", category: "all" as const, status: "all" as const };

describe("filterEntries", () => {
  it("returns everything with no filters", () => expect(filterEntries(entries, all)).toHaveLength(3));
  it("filters by category", () => expect(filterEntries(entries, { ...all, category: "software" }).map((x) => x.title)).toEqual(["VDL", "Repo"]));
  it("filters by status", () => expect(filterEntries(entries, { ...all, status: "live" }).map((x) => x.title)).toEqual(["Site"]));
  it("searches title, languages and topics, case-insensitively, all terms required", () => {
    expect(filterEntries(entries, { ...all, query: "python" }).map((x) => x.title)).toEqual(["VDL"]);
    expect(filterEntries(entries, { ...all, query: "YT-DLP vdl" }).map((x) => x.title)).toEqual(["VDL"]);
    expect(filterEntries(entries, { ...all, query: "python html" })).toHaveLength(0);
  });
  it("combines filters", () => expect(filterEntries(entries, { query: "summary", category: "web", status: "live" })).toHaveLength(1));
});
