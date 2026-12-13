/** Per-page metadata helpers: unique titles, canonical URLs, Open Graph and X cards. */
import type { Metadata } from "next";
import { site } from "@/lib/site";

export type PageMetaInput = {
  /** Page title without the site suffix (the root layout template adds " — IbraHybrid"). */
  title: string;
  description: string;
  /** Path starting with "/", used for the canonical URL. */
  path: string;
  type?: "website" | "article" | "profile";
  /** Absolute or root-relative image; defaults to the generated site OG image. */
  image?: { url: string; width: number; height: number; alt: string };
};

/** The generated site-wide share image (app/opengraph-image.tsx). */
export const defaultShareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "IbraHybrid — Ibrahim Abdalla Sharif. Engineering Ideas into Intelligent Systems.",
} as const;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return path === "/" ? site.url : `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageMetadata({ title, description, path, type = "website", image }: PageMetaInput): Metadata {
  const url = absoluteUrl(path);
  // Metadata merges shallowly, so every page states its share image explicitly.
  const chosen = image ?? defaultShareImage;
  const images = [{ ...chosen, url: absoluteUrl(chosen.url) }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url,
      siteName: site.name,
      locale: site.locale,
      title: `${title} — ${site.name}`,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${site.name}`,
      description,
      images: images.map((i) => i.url),
    },
  };
}

/**
 * Search engine verification tags, read from environment variables at build time.
 * Nothing is rendered unless a real value is configured.
 */
export function verificationMetadata(env: Record<string, string | undefined> = process.env): Metadata["verification"] {
  const google = env.GOOGLE_SITE_VERIFICATION?.trim();
  const bing = env.BING_SITE_VERIFICATION?.trim();
  if (!google && !bing) return undefined;
  return {
    ...(google ? { google } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  };
}
