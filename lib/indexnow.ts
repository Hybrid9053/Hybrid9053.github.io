/** IndexNow helpers (Bing, Yandex and other participating engines). */
import { site } from "@/lib/site";

/** IndexNow keys: 8–128 characters of a–z, A–Z, 0–9 and dashes. */
export function validIndexNowKey(key: string | undefined | null): string | null {
  const k = key?.trim();
  return k && /^[a-zA-Z0-9-]{8,128}$/.test(k) ? k : null;
}

export const INDEXNOW_KEY_PATH = "/indexnow.txt";

export function indexNowPayload(key: string, urls: string[]) {
  const host = new URL(site.url).host;
  const urlList = [...new Set(urls)].filter((u) => {
    try {
      return new URL(u).host === host;
    } catch {
      return false;
    }
  });
  return { host, key, keyLocation: `${site.url}${INDEXNOW_KEY_PATH}`, urlList };
}

/** Extract <loc> URLs from a sitemap XML document. */
export function sitemapUrls(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
}
