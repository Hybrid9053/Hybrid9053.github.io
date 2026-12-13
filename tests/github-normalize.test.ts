import { describe, expect, it } from "vitest";
import { buildRepoList, isOwnRepoUrl, isPublicOriginal, normalizeRepo, parseStatus, safeHttpsUrl } from "@/lib/github/normalize";
import type { RawRepo } from "@/lib/github/types";

const config = { owner: "Hybrid9053", exclude: ["Hybrid9053", "coursework"] };

function raw(over: Partial<RawRepo> = {}): RawRepo {
  return {
    name: "demo",
    full_name: "Hybrid9053/demo",
    html_url: "https://github.com/Hybrid9053/demo",
    description: "  A demo  ",
    homepage: null,
    language: "Python",
    topics: ["portfolio", "status-stable"],
    private: false,
    fork: false,
    archived: false,
    visibility: "public",
    stargazers_count: 3,
    license: { spdx_id: "MIT" },
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-02-01T00:00:00Z",
    pushed_at: "2026-03-01T00:00:00Z",
    owner: { login: "Hybrid9053" },
    ...over,
  };
}

describe("parseStatus", () => {
  it.each(["stable", "live", "active", "research", "experimental", "in-development"])("accepts status-%s", (s) => {
    expect(parseStatus([`status-${s}`])).toBe(s);
  });
  it("ignores unknown statuses instead of guessing", () => {
    expect(parseStatus(["status-done", "status-production"])).toBeNull();
    expect(parseStatus([])).toBeNull();
  });
  it("uses the first recognised status", () => {
    expect(parseStatus(["status-bogus", "status-live", "status-stable"])).toBe("live");
  });
});

describe("safeHttpsUrl", () => {
  it("keeps https URLs", () => expect(safeHttpsUrl("https://example.com/x")).toBe("https://example.com/x"));
  it.each([null, "", "  ", "http://example.com", "javascript:alert(1)", "ftp://x.y", "https://user:pw@example.com", "https://localhost", "not a url"])(
    "drops %s",
    (v) => expect(safeHttpsUrl(v as string | null)).toBeNull(),
  );
});

describe("isPublicOriginal", () => {
  it("accepts a public original repo", () => expect(isPublicOriginal(raw(), config)).toBe(true));
  it.each([
    ["private", { private: true }],
    ["internal visibility", { visibility: "internal" }],
    ["fork", { fork: true }],
    ["archived", { archived: true }],
    ["disabled", { disabled: true }],
    ["other owner", { owner: { login: "someone" } }],
    ["excluded (case-insensitive)", { name: "CourseWork" }],
  ])("rejects %s", (_label, over) => expect(isPublicOriginal(raw(over as Partial<RawRepo>), config)).toBe(false));
});

describe("normalizeRepo", () => {
  it("normalises fields and flags", () => {
    const r = normalizeRepo(raw({ topics: ["Status-Stable", "Portfolio", "python"], homepage: "http://insecure.example" }));
    expect(r.description).toBe("A demo");
    expect(r.topics).toEqual(["portfolio", "python", "status-stable"]);
    expect(r.portfolio).toBe(true);
    expect(r.status).toBe("stable");
    expect(r.homepage).toBeNull();
    expect(r.homepageVerified).toBe(false);
    expect(r.license).toBe("MIT");
    expect(r.languages).toEqual(["Python"]);
  });
  it("treats NOASSERTION licences and empty descriptions as unknown", () => {
    const r = normalizeRepo(raw({ license: { spdx_id: "NOASSERTION" }, description: "   ", topics: undefined }));
    expect(r.license).toBeNull();
    expect(r.description).toBeNull();
    expect(r.portfolio).toBe(false);
  });
});

describe("buildRepoList", () => {
  it("filters and sorts by latest push", () => {
    const list = buildRepoList(
      [
        raw({ name: "old", pushed_at: "2025-01-01T00:00:00Z" }),
        raw({ name: "new", pushed_at: "2026-06-01T00:00:00Z" }),
        raw({ name: "secret", private: true }),
        raw({ name: "Hybrid9053" }),
      ],
      config,
    );
    expect(list.map((r) => r.name)).toEqual(["new", "old"]);
  });
});

describe("isOwnRepoUrl", () => {
  it("accepts repositories of the owner", () => expect(isOwnRepoUrl("https://github.com/Hybrid9053/vdl", "Hybrid9053")).toBe(true));
  it.each(["https://github.com/other/vdl", "https://gitlab.com/Hybrid9053/vdl", "http://github.com/Hybrid9053/vdl", "https://github.com/Hybrid9053", "https://github.com/Hybrid9053/vdl/issues"])(
    "rejects %s",
    (u) => expect(isOwnRepoUrl(u, "Hybrid9053")).toBe(false),
  );
});
