import { SocialIcon } from "@/components/icons/BrandIcons";
import { socials, type Social } from "@/data/profile";

/**
 * Official profile links. `variant="grid"` shows label + handle tiles, `"inline"` a compact row.
 * `include` limits which kinds are shown (personal profiles vs the ZanHybrid company link).
 */
export function ProfileLinks({
  variant = "grid",
  include = ["profile", "company"],
  className = "",
}: {
  variant?: "grid" | "inline";
  include?: Social["kind"][];
  className?: string;
}) {
  const items = socials.filter((s) => include.includes(s.kind));
  if (variant === "inline") {
    return (
      <ul className={`flex flex-wrap items-center gap-2 ${className}`} aria-label="Profiles">
        {items.map((s) => (
          <li key={s.key}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer me"
              aria-label={`${s.label} (opens in a new tab)`}
              title={s.label}
              className="inline-flex size-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <SocialIcon name={s.key} size={17} />
            </a>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={`grid grid-cols-2 gap-3 ${className}`} aria-label="Profiles">
      {items.map((s) => (
        <li key={s.key}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer me"
            className="flex items-center gap-3 rounded-xl border border-line p-3.5 text-sm text-muted transition-colors hover:border-line-strong hover:text-fg"
          >
            <SocialIcon name={s.key} size={17} />
            <span className="min-w-0">
              <span className="block text-fg">{s.label}</span>
              <span className="block truncate font-mono text-[0.7rem] text-subtle">{s.handle}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
