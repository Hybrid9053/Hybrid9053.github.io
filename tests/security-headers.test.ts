import { describe, expect, it } from "vitest";
import nextConfig from "@/next.config";
import { buildCsp, securityHeaders } from "@/lib/security-headers";

const EXPECTED_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://plausible.io; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://plausible.io; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests";

const byKey = Object.fromEntries(securityHeaders.map((h) => [h.key, h.value]));

describe("security headers", () => {
  it("ships the approved CSP in report-only mode, never enforced", () => {
    expect(byKey["Content-Security-Policy-Report-Only"]).toBe(EXPECTED_CSP);
    expect(buildCsp()).toBe(EXPECTED_CSP);
    expect(byKey).not.toHaveProperty("Content-Security-Policy");
  });

  it("does not use wildcard sources or unsafe-eval", () => {
    expect(EXPECTED_CSP).not.toMatch(/\*|unsafe-eval|https?:(?:\s|;|$)/);
  });

  it("sets the other approved headers exactly", () => {
    expect(byKey["X-Content-Type-Options"]).toBe("nosniff");
    expect(byKey["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(byKey["Permissions-Policy"]).toBe("camera=(), microphone=(), geolocation=(), interest-cohort=()");
    expect(byKey["X-Frame-Options"]).toBe("DENY");
    expect(byKey["Cross-Origin-Opener-Policy"]).toBe("same-origin");
  });

  it("leaves HSTS to the platform (no duplicate header)", () => {
    expect(securityHeaders.some((h) => h.key.toLowerCase() === "strict-transport-security")).toBe(false);
  });

  it("applies the headers to every path via next.config", async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toEqual([{ source: "/:path*", headers: securityHeaders }]);
  });
});
