import { describe, expect, it } from "vitest";
import { indexNowPayload, sitemapUrls, validIndexNowKey } from "@/lib/indexnow";

describe("IndexNow", () => {
  it("validates keys", () => {
    expect(validIndexNowKey("abcd1234")).toBe("abcd1234");
    expect(validIndexNowKey(" a-b-c-d-1-2-3 ")).toBe("a-b-c-d-1-2-3");
    for (const bad of [undefined, "", "short", "has space here", "x".repeat(129), "bad/char!"]) expect(validIndexNowKey(bad)).toBeNull();
  });
  it("builds a payload limited to this host, without duplicates", () => {
    const p = indexNowPayload("abcd1234", ["https://ibrahybrid.me/", "https://ibrahybrid.me/", "https://evil.example/x", "not a url"]);
    expect(p).toEqual({ host: "ibrahybrid.me", key: "abcd1234", keyLocation: "https://ibrahybrid.me/indexnow.txt", urlList: ["https://ibrahybrid.me/"] });
  });
  it("reads URLs from a sitemap", () => {
    expect(sitemapUrls("<urlset><url><loc>https://ibrahybrid.me</loc></url><url><loc> https://ibrahybrid.me/about </loc></url></urlset>")).toEqual([
      "https://ibrahybrid.me",
      "https://ibrahybrid.me/about",
    ]);
  });
});
