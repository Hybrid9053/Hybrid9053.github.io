"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { GitHubIcon } from "@/components/icons/BrandIcons";
import { StatusBadge, Tag } from "@/components/ui/primitives";
import { categoryLabels, statusLabels, type ProjectCategory, type ProjectStatus } from "@/data/projects";
import type { PortfolioEntry } from "@/lib/portfolio";
import { filterEntries, type ExplorerFilter } from "@/lib/explorer";

type Props = { entries: (PortfolioEntry & { updatedLabel: string | null })[] };

/**
 * Search + category + status filters. The full list is server-rendered first, so every
 * project is visible and crawlable without JavaScript; filtering only narrows it down.
 */
export function ProjectExplorer({ entries }: Props) {
  const [filter, setFilter] = useState<ExplorerFilter>({ query: "", category: "all", status: "all" });
  const searchId = useId();

  const categories = useMemo(
    () => (Object.keys(categoryLabels) as ProjectCategory[]).filter((c) => entries.some((e) => e.categories.includes(c))),
    [entries],
  );
  const statuses = useMemo(
    () => (Object.keys(statusLabels) as ProjectStatus[]).filter((s) => entries.some((e) => e.status === s)),
    [entries],
  );
  const visible = filterEntries(entries, filter);
  const active = filter.query !== "" || filter.category !== "all" || filter.status !== "all";

  const chip = (on: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
      on ? "border-fg bg-fg text-bg" : "border-line text-muted hover:border-line-strong hover:text-fg"
    }`;

  return (
    <div>
      <div className="space-y-5">
        <div className="relative max-w-xl">
          <label htmlFor={searchId} className="sr-only">Search projects</label>
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle" aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            value={filter.query}
            onChange={(e) => setFilter((f) => ({ ...f, query: e.target.value }))}
            placeholder="Search by name, technology or topic…"
            className="w-full rounded-full border border-line bg-surface py-3 pl-11 pr-4 text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
          />
        </div>

        <div role="group" aria-label="Filter by category" className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-xs uppercase tracking-wider text-subtle">Category</span>
          <button type="button" aria-pressed={filter.category === "all"} onClick={() => setFilter((f) => ({ ...f, category: "all" }))} className={chip(filter.category === "all")}>
            All
          </button>
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={filter.category === c} onClick={() => setFilter((f) => ({ ...f, category: c }))} className={chip(filter.category === c)}>
              {categoryLabels[c]}
            </button>
          ))}
        </div>

        <div role="group" aria-label="Filter by status" className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-xs uppercase tracking-wider text-subtle">Status</span>
          <button type="button" aria-pressed={filter.status === "all"} onClick={() => setFilter((f) => ({ ...f, status: "all" }))} className={chip(filter.status === "all")}>
            All
          </button>
          {statuses.map((s) => (
            <button key={s} type="button" aria-pressed={filter.status === s} onClick={() => setFilter((f) => ({ ...f, status: s }))} className={chip(filter.status === s)}>
              {statusLabels[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-sm text-muted" aria-live="polite">
          Showing {visible.length} of {entries.length} projects
        </p>
        {active && (
          <button type="button" onClick={() => setFilter({ query: "", category: "all", status: "all" })} className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
            <X size={14} aria-hidden="true" /> Clear filters
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line-strong p-10 text-center text-muted">No projects match these filters.</p>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {visible.map((e) => (
            <li key={e.key}>
              <EntryCard entry={e} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EntryCard({ entry: e }: { entry: Props["entries"][number] }) {
  const titleLink = e.external ? (
    <a href={e.href} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 after:rounded-2xl">{e.title}</a>
  ) : (
    <Link href={e.href} className="after:absolute after:inset-0 after:rounded-2xl">{e.title}</Link>
  );
  return (
    <article className="card card-hover group relative flex h-full flex-col p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-subtle">
          {e.kind === "case-study" ? `Case study ${e.index}` : "From GitHub"} · {e.categories.map((c) => categoryLabels[c]).join(" / ")}
        </span>
        {e.status && <StatusBadge status={e.status} />}
      </div>
      <h3 className="mt-5 font-display text-xl font-semibold tracking-tight">{titleLink}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{e.summary}</p>

      {e.languages.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Languages">
          {e.languages.map((l) => <li key={l}><Tag>{l}</Tag></li>)}
        </ul>
      )}

      <div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-6 text-sm">
        {e.repoUrl && (
          <a href={e.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted hover:text-fg">
            <GitHubIcon size={14} /> GitHub
          </a>
        )}
        {e.demoUrl && (
          <a href={e.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted hover:text-fg">
            <ArrowUpRight size={14} aria-hidden="true" /> Live
          </a>
        )}
        {e.updatedLabel && <span className="ml-auto font-mono text-xs text-subtle">Updated {e.updatedLabel}</span>}
      </div>
    </article>
  );
}
