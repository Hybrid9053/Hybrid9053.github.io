import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Crumb } from "@/lib/schema";

/** Visible breadcrumb trail; the matching BreadcrumbList JSON-LD is rendered by each page. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.path} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className="text-fg">{c.name}</span>
              ) : (
                <>
                  <Link href={c.path} className="hover:text-fg">{c.name}</Link>
                  <ChevronRight size={13} aria-hidden="true" className="text-subtle" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
