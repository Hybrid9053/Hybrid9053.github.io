import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { categoryLabels, featuredProjects, getProject, projects, statusLabels } from "@/data/projects";
import { snapshot } from "@/lib/portfolio";
import { isOwnRepoUrl } from "@/lib/github/normalize";

const root = join(__dirname, "..");

function pngSize(path: string) {
  const b = readFileSync(path);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
function jpegSize(path: string) {
  const b = readFileSync(path);
  let i = 2;
  while (i < b.length) {
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  throw new Error(`no SOF in ${path}`);
}

describe("curated projects", () => {
  it("have unique slugs and sequential indexes", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    projects.forEach((p, i) => expect(p.index).toBe(String(i + 1).padStart(2, "0")));
  });

  it("use only known statuses and categories", () => {
    for (const p of projects) {
      expect(Object.keys(statusLabels)).toContain(p.status);
      for (const c of p.categories) expect(Object.keys(categoryLabels)).toContain(c);
    }
  });

  it("reference repositories that exist in the GitHub snapshot (no invented links)", () => {
    for (const p of projects.filter((x) => x.repo)) {
      const repo = snapshot.repos.find((r) => r.name === p.repo);
      expect(repo, `${p.slug} → ${p.repo}`).toBeDefined();
      expect(isOwnRepoUrl(repo!.url, "Hybrid9053")).toBe(true);
    }
  });

  it("only use https links", () => {
    for (const p of projects) {
      for (const url of [p.demoUrl, ...p.links.map((l) => l.href)].filter(Boolean) as string[]) {
        expect(new URL(url).protocol, `${p.slug}: ${url}`).toBe("https:");
      }
    }
  });

  it("point related projects at existing slugs, never at themselves", () => {
    for (const p of projects) for (const r of p.related) {
      expect(getProject(r), `${p.slug} → ${r}`).toBeDefined();
      expect(r).not.toBe(p.slug);
    }
  });

  it("ship every screenshot with correct dimensions and alt text", () => {
    for (const p of projects) for (const s of p.screenshots) {
      const file = join(root, "public", s.src);
      expect(existsSync(file), s.src).toBe(true);
      const size = s.src.endsWith(".png") ? pngSize(file) : jpegSize(file);
      expect(size, s.src).toEqual({ width: s.width, height: s.height });
      expect(s.alt.length).toBeGreaterThan(10);
    }
  });

  it("include the important GitHub projects", () => {
    for (const slug of ["vdl", "nightfall", "industrial-anomaly-detection", "zanexplore-api", "zanzibar-wildtrails", "zanhybrid-website"]) {
      expect(getProject(slug), slug).toBeDefined();
    }
    expect(featuredProjects().map((p) => p.slug)).toEqual(expect.arrayContaining(["vdl", "nightfall"]));
  });

  it("never present ZanExplore API as production-ready", () => {
    const z = getProject("zanexplore-api")!;
    expect(z.featured).toBe(false);
    expect(z.status).toBe("in-development");
    expect(z.securityNote).toMatch(/not deployed|production/i);
    expect(z.demoUrl).toBeNull();
  });

  it("keep the research paper status honest", () => {
    const a = getProject("industrial-anomaly-detection")!;
    expect(a.research?.status).toBe("Submitted");
    expect(a.statusNote).toMatch(/not yet accepted/i);
  });

  it("separate ZanHybrid company work from personal work", () => {
    expect(getProject("zanhybrid-website")!.context).toBe("zanhybrid");
    expect(getProject("vdl")!.context).toBe("personal");
  });
});

describe("public content", () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx|json|md)$/.test(f)) files.push(p);
    }
  };
  for (const d of ["app", "components", "data", "lib"]) walk(join(root, d));

  it("does not expose the personal Gmail address anywhere", () => {
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(/gmail\.com/i);
  });

  it("contains no obvious secrets", () => {
    const secret = /(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|gho_[A-Za-z0-9]{20,}|re_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY)/;
    for (const f of [...files, join(root, "data/github-snapshot.json")]) expect(readFileSync(f, "utf8"), f).not.toMatch(secret);
  });
});
