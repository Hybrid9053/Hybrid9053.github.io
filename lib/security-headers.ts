/**
 * Security headers applied to every route (see next.config.ts).
 *
 * The Content Security Policy is deliberately REPORT-ONLY for now: browsers log violations
 * in the console but block nothing. Enforce it only after every page has been checked.
 *
 * HSTS is not set here: Vercel already sends `Strict-Transport-Security: max-age=63072000`
 * at the platform level, and setting it twice would create a duplicate header.
 */

/** Directives in order. `'unsafe-inline'` covers Next's inline bootstrap and theme scripts. */
export const cspDirectives: [string, string[]][] = [
  ["default-src", ["'self'"]],
  ["script-src", ["'self'", "'unsafe-inline'", "https://plausible.io"]],
  ["style-src", ["'self'", "'unsafe-inline'"]],
  ["img-src", ["'self'", "data:"]],
  ["font-src", ["'self'"]],
  ["connect-src", ["'self'", "https://plausible.io"]],
  ["frame-ancestors", ["'none'"]],
  ["base-uri", ["'self'"]],
  ["form-action", ["'self'"]],
  ["object-src", ["'none'"]],
  ["upgrade-insecure-requests", []],
];

export function buildCsp(directives: [string, string[]][] = cspDirectives): string {
  return directives.map(([name, values]) => [name, ...values].join(" ")).join("; ");
}

export const securityHeaders: { key: string; value: string }[] = [
  { key: "Content-Security-Policy-Report-Only", value: buildCsp() },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];
