/**
 * GitHub project discovery settings (editorial control lives here and in data/projects.ts).
 *
 * How a repository reaches the site:
 *  1. Curated case studies in data/projects.ts always show, and pull live metadata
 *     (description, languages, topics, dates) from the snapshot when `repo` is set.
 *  2. Any other public, non-fork, non-archived repository with the `portfolio` topic
 *     is listed automatically under "More from GitHub" on /projects.
 *  3. `status-*` topics set the badge: status-stable, status-live, status-active,
 *     status-research, status-experimental, status-in-development.
 *
 * Refresh: `npm run sync:github` (also runs before every build; failures keep the last snapshot).
 */
import type { DiscoveryConfig } from "@/lib/github/normalize";

export const githubDiscovery: DiscoveryConfig = {
  owner: "Hybrid9053",
  exclude: [
    "Hybrid9053", // profile README
    "Hybrid9053.github.io", // this website's own repository
    "portfolio", // earlier portfolio, superseded by ibrahybrid.me
    "ZanExplore", // placeholder; the code lives in ZanExplore-api
    "web-tech-practical-test", // coursework (also a fork)
  ],
};
