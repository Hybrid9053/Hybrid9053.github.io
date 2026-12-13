/** Types for the build-time GitHub project discovery snapshot. */

/** Status topics a repository can carry (`status-*`). Order = display order. */
export const STATUS_TOPICS = [
  "stable",
  "live",
  "active",
  "research",
  "experimental",
  "in-development",
] as const;

export type RepoStatus = (typeof STATUS_TOPICS)[number];

/** Topic that makes a repository eligible for automatic portfolio display. */
export const PORTFOLIO_TOPIC = "portfolio";

/** The subset of the GitHub REST "repository" object the sync script reads. */
export type RawRepo = {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  private: boolean;
  fork: boolean;
  archived: boolean;
  disabled?: boolean;
  visibility?: string;
  stargazers_count: number;
  license: { spdx_id: string | null } | null;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  owner: { login: string };
};

/** A normalised public repository, as stored in data/github-snapshot.json. */
export type SnapshotRepo = {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  languages: string[];
  topics: string[];
  /** Has the `portfolio` topic, so it may be listed automatically. */
  portfolio: boolean;
  /** Parsed from a `status-*` topic; null when none (or an unknown one) is set. */
  status: RepoStatus | null;
  /** Homepage from GitHub, only when it is an https URL. */
  homepage: string | null;
  /** True only when the sync script reached the homepage successfully. */
  homepageVerified: boolean;
  license: string | null;
  stars: number;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
};

export type Snapshot = {
  owner: string;
  /** ISO time of the last successful sync, or null if never synced. */
  generatedAt: string | null;
  source: "github-api" | "seed";
  repos: SnapshotRepo[];
};
