/**
 * Submit the live sitemap's URLs to IndexNow after a production deployment.
 *
 *   INDEXNOW_KEY=<your key> npm run indexnow            submit
 *   INDEXNOW_KEY=<your key> npm run indexnow -- --dry   show what would be sent
 *
 * The same key must be set in Vercel so https://ibrahybrid.me/indexnow.txt returns it.
 */
import { indexNowPayload, sitemapUrls, validIndexNowKey, INDEXNOW_KEY_PATH } from "../lib/indexnow";
import { site } from "../lib/site";

async function main() {
  const key = validIndexNowKey(process.env.INDEXNOW_KEY);
  if (!key) throw new Error("Set INDEXNOW_KEY (8-128 letters, digits or dashes).");

  const served = await fetch(`${site.url}${INDEXNOW_KEY_PATH}`, { signal: AbortSignal.timeout(10_000) });
  const servedKey = served.ok ? (await served.text()).trim() : null;
  if (servedKey !== key) throw new Error(`${site.url}${INDEXNOW_KEY_PATH} does not return this key yet. Set INDEXNOW_KEY in Vercel and redeploy first.`);

  const xml = await (await fetch(`${site.url}/sitemap.xml`, { signal: AbortSignal.timeout(10_000) })).text();
  const payload = indexNowPayload(key, sitemapUrls(xml));
  if (process.argv.includes("--dry")) {
    console.log(JSON.stringify({ ...payload, key: "<hidden>" }, null, 2));
    return;
  }
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });
  console.log(`IndexNow responded ${res.status} for ${payload.urlList.length} URLs.`);
  if (!res.ok && res.status !== 202) process.exitCode = 1;
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
