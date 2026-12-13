import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { publishedArticles } from "@/data/writing";
import { findRepo } from "@/lib/portfolio";
import { site } from "@/lib/site";

/**
 * Every public, indexable page. Planned (unpublished) articles are intentionally excluded.
 * Project pages use the repository's last push date (from the GitHub snapshot) when known.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/about`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${site.url}/projects`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site.url}/contact`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${site.url}/writing`, changeFrequency: "monthly", priority: 0.6 },
    ...projects.map((p) => {
      const pushed = findRepo(p.repo)?.pushedAt;
      return {
        url: `${site.url}/projects/${p.slug}`,
        ...(pushed ? { lastModified: pushed } : {}),
        changeFrequency: "monthly" as const,
        priority: p.featured ? 0.8 : 0.7,
      };
    }),
    ...publishedArticles().map((a) => ({
      url: `${site.url}/writing/${a.slug}`,
      lastModified: a.date,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
