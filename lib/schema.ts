/**
 * schema.org JSON-LD builders.
 *
 * Entity graph (stable @ids so every page refers to the same entities):
 *   Person  https://ibrahybrid.me/#person        Ibrahim Abdalla Sharif ("Hybrid", "IbraHybrid")
 *   WebSite https://ibrahybrid.me/#website       IbraHybrid — about and published by the Person
 *   Org     https://zanhybrid.co.tz/#organization ZanHybrid — founded by the Person
 *
 * Only verifiable facts are included: no awards, reviews, ratings or credentials.
 */
import { company, contact, education, personalProfiles, profile } from "@/data/profile";
import { categoryLabels, type IndexedProject } from "@/data/projects";
import { absoluteUrl } from "@/lib/seo";
import { site } from "@/lib/site";

export const ids = {
  person: `${site.url}/#person`,
  website: `${site.url}/#website`,
  organization: `${company.url}/#organization`,
} as const;

type Thing = Record<string, unknown>;

export function personSchema(): Thing {
  return {
    "@type": "Person",
    "@id": ids.person,
    name: profile.name,
    alternateName: [profile.alias, profile.brand, "Ibrahim Hybrid"],
    url: site.url,
    email: `mailto:${contact.email}`,
    jobTitle: profile.roles.join(", "),
    description: site.description,
    address: { "@type": "PostalAddress", addressLocality: profile.locality, addressCountry: profile.country },
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: education.institution,
      alternateName: education.institutionShort,
    },
    worksFor: { "@id": ids.organization },
    knowsAbout: ["Software engineering", "Artificial intelligence", "Machine learning", "Computer vision", "Cybersecurity", "Android development", "LLM systems"],
    sameAs: personalProfiles.map((s) => s.href),
  };
}

export function organizationSchema(): Thing {
  return {
    "@type": "Organization",
    "@id": ids.organization,
    name: company.name,
    url: company.url,
    email: `mailto:${company.email}`,
    description: company.summary,
    address: { "@type": "PostalAddress", addressLocality: profile.locality, addressCountry: profile.country },
    founder: { "@id": ids.person },
  };
}

export function websiteSchema(): Thing {
  return {
    "@type": "WebSite",
    "@id": ids.website,
    url: site.url,
    name: site.name,
    alternateName: profile.name,
    description: site.description,
    inLanguage: "en",
    publisher: { "@id": ids.person },
    about: { "@id": ids.person },
  };
}

/** Site-wide graph rendered in the root layout. */
export function siteGraph(): Thing {
  return withContext([personSchema(), organizationSchema(), websiteSchema()]);
}

export type Crumb = { name: string; path: string };

export function breadcrumbSchema(crumbs: Crumb[]): Thing {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(crumbs[crumbs.length - 1]?.path ?? "/")}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
  };
}

type PageType = "WebPage" | "ProfilePage" | "CollectionPage" | "ContactPage" | "AboutPage";

export function webPageSchema(opts: { type?: PageType | PageType[]; path: string; name: string; description: string; crumbs?: Crumb[]; extra?: Thing }): Thing {
  const url = absoluteUrl(opts.path);
  return {
    "@type": opts.type ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: opts.name,
    description: opts.description,
    inLanguage: "en",
    isPartOf: { "@id": ids.website },
    ...(opts.crumbs ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
    ...opts.extra,
  };
}

/** ProfilePage for /about: the page's main entity is the Person. */
export function profilePageGraph(path: string, name: string, description: string, crumbs: Crumb[]): Thing {
  return withContext([
    webPageSchema({ type: ["ProfilePage", "AboutPage"], path, name, description, crumbs, extra: { mainEntity: { "@id": ids.person }, about: { "@id": ids.person } } }),
    breadcrumbSchema(crumbs),
  ]);
}

/** Project schema: SoftwareSourceCode when a public repository exists, otherwise CreativeWork. */
export function projectSchema(p: IndexedProject, repoUrl: string | null, updatedAt: string | null): Thing {
  const url = absoluteUrl(`/projects/${p.slug}`);
  const base: Thing = {
    "@id": `${url}#project`,
    name: p.title,
    description: p.summary,
    url,
    author: { "@id": ids.person },
    creator: { "@id": ids.person },
    genre: p.categories.map((c) => categoryLabels[c]),
    keywords: p.stack.join(", "),
    creativeWorkStatus: p.status,
    ...(updatedAt ? { dateModified: updatedAt } : {}),
    ...(p.screenshots[0] ? { image: absoluteUrl(p.screenshots[0].src) } : {}),
    ...(p.context === "zanhybrid" ? { publisher: { "@id": ids.organization } } : {}),
  };
  if (repoUrl) {
    return { ...base, "@type": "SoftwareSourceCode", codeRepository: repoUrl, programmingLanguage: p.stack.slice(0, 3), sameAs: repoUrl };
  }
  return { ...base, "@type": "CreativeWork" };
}

export function projectPageGraph(p: IndexedProject, repoUrl: string | null, updatedAt: string | null, crumbs: Crumb[]): Thing {
  const path = `/projects/${p.slug}`;
  return withContext([
    webPageSchema({ path, name: p.title, description: p.summary, crumbs, extra: { mainEntity: { "@id": `${absoluteUrl(path)}#project` } } }),
    projectSchema(p, repoUrl, updatedAt),
    breadcrumbSchema(crumbs),
  ]);
}

export function collectionPageGraph(path: string, name: string, description: string, crumbs: Crumb[], items: { name: string; url: string }[]): Thing {
  return withContext([
    webPageSchema({
      type: "CollectionPage",
      path,
      name,
      description,
      crumbs,
      extra: {
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: absoluteUrl(it.url) })),
        },
      },
    }),
    breadcrumbSchema(crumbs),
  ]);
}

export function simplePageGraph(type: PageType, path: string, name: string, description: string, crumbs: Crumb[]): Thing {
  return withContext([webPageSchema({ type, path, name, description, crumbs }), breadcrumbSchema(crumbs)]);
}

function withContext(graph: Thing[]): Thing {
  return { "@context": "https://schema.org", "@graph": graph.map(stripUndefined) };
}

function stripUndefined(o: Thing): Thing {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
}

/** Serialise for an inline <script type="application/ld+json"> ("<" escaped against XSS). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
