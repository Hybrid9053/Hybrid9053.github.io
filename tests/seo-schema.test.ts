import { describe, expect, it } from "vitest";
import { absoluteUrl, pageMetadata, verificationMetadata } from "@/lib/seo";
import { breadcrumbSchema, ids, organizationSchema, personSchema, profilePageGraph, projectPageGraph, serializeJsonLd, siteGraph, websiteSchema } from "@/lib/schema";
import { getProject } from "@/data/projects";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { projects } from "@/data/projects";

describe("pageMetadata", () => {
  const m = pageMetadata({ title: "About", description: "desc", path: "/about", type: "profile" });
  it("sets a canonical URL", () => expect(m.alternates?.canonical).toBe("/about"));
  it("sets Open Graph and X card fields with an absolute image", () => {
    const og = m.openGraph as Record<string, unknown>;
    expect(og.url).toBe("https://ibrahybrid.me/about");
    expect(og.type).toBe("profile");
    expect((og.images as { url: string }[])[0].url).toBe("https://ibrahybrid.me/opengraph-image");
    const tw = m.twitter as Record<string, unknown>;
    expect(tw.card).toBe("summary_large_image");
    expect(tw.images).toEqual(["https://ibrahybrid.me/opengraph-image"]);
  });
  it("builds absolute URLs", () => {
    expect(absoluteUrl("/")).toBe("https://ibrahybrid.me");
    expect(absoluteUrl("x")).toBe("https://ibrahybrid.me/x");
    expect(absoluteUrl("https://a.b/c")).toBe("https://a.b/c");
  });
});

describe("verificationMetadata", () => {
  it("renders nothing without real values", () => {
    expect(verificationMetadata({})).toBeUndefined();
    expect(verificationMetadata({ GOOGLE_SITE_VERIFICATION: "  " })).toBeUndefined();
  });
  it("emits Google and Bing tags when configured", () => {
    expect(verificationMetadata({ GOOGLE_SITE_VERIFICATION: "g123", BING_SITE_VERIFICATION: "b456" })).toEqual({
      google: "g123",
      other: { "msvalidate.01": "b456" },
    });
  });
});

describe("structured data", () => {
  it("links Person, ZanHybrid and the WebSite with stable ids", () => {
    const person = personSchema();
    const org = organizationSchema();
    const site = websiteSchema();
    expect(person["@id"]).toBe("https://ibrahybrid.me/#person");
    expect(person.worksFor).toEqual({ "@id": ids.organization });
    expect(org.founder).toEqual({ "@id": ids.person });
    expect(org.url).toBe("https://zanhybrid.co.tz");
    expect(site.publisher).toEqual({ "@id": ids.person });
    expect(person.alternateName).toEqual(expect.arrayContaining(["Hybrid", "IbraHybrid"]));
  });

  it("uses only verified personal profiles in sameAs (company is linked separately)", () => {
    expect(personSchema().sameAs).toEqual([
      "https://github.com/Hybrid9053",
      "https://www.linkedin.com/in/ibrahim-abdalla-40331933a",
      "https://www.kaggle.com/ibrahimabdallasharif",
    ]);
  });

  it("contains no invented achievements", () => {
    const text = JSON.stringify(siteGraph());
    for (const banned of ["award", "aggregateRating", "review", "hasCredential", "alumniOf", "gmail"]) expect(text).not.toContain(banned);
  });

  it("builds breadcrumbs with absolute URLs", () => {
    const b = breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }]);
    expect(b.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://ibrahybrid.me" },
      { "@type": "ListItem", position: 2, name: "Projects", item: "https://ibrahybrid.me/projects" },
    ]);
  });

  it("describes /about as a ProfilePage about the Person", () => {
    const g = profilePageGraph("/about", "About", "d", [{ name: "Home", path: "/" }, { name: "About", path: "/about" }]) as { "@graph": Record<string, unknown>[] };
    expect(g["@graph"][0]["@type"]).toEqual(["ProfilePage", "AboutPage"]);
    expect(g["@graph"][0].mainEntity).toEqual({ "@id": ids.person });
  });

  it("uses SoftwareSourceCode only when a public repository exists", () => {
    const vdl = getProject("vdl")!;
    const withRepo = projectPageGraph(vdl, "https://github.com/Hybrid9053/vdl", "2026-12-10T00:00:00Z", []) as { "@graph": Record<string, unknown>[] };
    expect(withRepo["@graph"][1]["@type"]).toBe("SoftwareSourceCode");
    expect(withRepo["@graph"][1].codeRepository).toBe("https://github.com/Hybrid9053/vdl");
    const vpn = getProject("obfuscated-vpn-architectures")!;
    const without = projectPageGraph(vpn, null, null, []) as { "@graph": Record<string, unknown>[] };
    expect(without["@graph"][1]["@type"]).toBe("CreativeWork");
    expect(without["@graph"][1]).not.toHaveProperty("codeRepository");
  });

  it("escapes < so JSON-LD cannot break out of its script tag", () => {
    expect(serializeJsonLd({ x: "</script><script>alert(1)</script>" })).not.toContain("<");
  });
});

describe("sitemap and robots", () => {
  const urls = sitemap().map((e) => e.url);
  it("lists the core pages and every case study", () => {
    for (const p of ["https://ibrahybrid.me", "https://ibrahybrid.me/about", "https://ibrahybrid.me/projects", "https://ibrahybrid.me/contact", "https://ibrahybrid.me/writing"]) expect(urls).toContain(p);
    for (const p of projects) expect(urls).toContain(`https://ibrahybrid.me/projects/${p.slug}`);
  });
  it("has no duplicates and no API routes", () => {
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.some((u) => u.includes("/api/"))).toBe(false);
  });
  it("allows crawling, blocks /api/ and points to the sitemap", () => {
    const r = robots();
    expect(r.sitemap).toBe("https://ibrahybrid.me/sitemap.xml");
    expect(r.rules).toEqual([{ userAgent: "*", allow: "/", disallow: ["/api/"] }]);
  });
});
