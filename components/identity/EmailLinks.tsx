import { ArrowUpRight, Building2, Mail } from "lucide-react";
import { company, contact } from "@/data/profile";

/** The two official addresses, with a clear personal vs company split. */
export function EmailLinks({ className = "" }: { className?: string }) {
  const items = [
    { href: `mailto:${contact.email}`, label: "Professional enquiries", value: contact.email, icon: Mail },
    { href: `mailto:${company.email}`, label: `${company.name} company enquiries`, value: company.email, icon: Building2 },
  ];
  return (
    <ul className={`grid grid-cols-[minmax(0,1fr)] gap-3 ${className}`}>
      {items.map(({ href, label, value, icon: Icon }) => (
        <li key={value} className="min-w-0">
          <a href={href} className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent">
            <span className="flex min-w-0 items-center gap-4">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-subtle">{label}</span>
                <span className="block truncate font-mono text-fg sm:text-lg">{value}</span>
              </span>
            </span>
            <ArrowUpRight size={18} className="shrink-0 text-muted group-hover:text-accent" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
