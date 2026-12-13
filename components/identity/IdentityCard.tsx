import Link from "next/link";
import { GraduationCap, MapPin, Building2 } from "lucide-react";
import { ProfileLinks } from "@/components/identity/ProfileLinks";
import { company, education, profile } from "@/data/profile";

/** Compact "who is this" card, reused on project pages and the projects index. */
export function IdentityCard({ className = "" }: { className?: string }) {
  return (
    <section aria-label="About the author" className={`card p-6 ${className}`}>
      <p className="label">Built by</p>
      <p className="mt-3 font-display text-xl font-semibold">
        <Link href="/about" className="hover:text-accent">{profile.name}</Link>
      </p>
      <p className="text-sm text-muted">
        {profile.alias} · {profile.roles.join(" · ")}
      </p>
      <ul className="mt-4 space-y-1.5 text-sm text-muted">
        <li className="flex items-center gap-2"><MapPin size={14} aria-hidden="true" /> {profile.location}</li>
        <li className="flex items-center gap-2"><GraduationCap size={14} aria-hidden="true" /> {education.degree}, {education.institutionShort} ({education.status.toLowerCase()})</li>
        <li className="flex items-center gap-2">
          <Building2 size={14} aria-hidden="true" /> {company.role},{" "}
          <a href={company.url} target="_blank" rel="noopener noreferrer" className="hover:text-fg">{company.name}</a>
        </li>
      </ul>
      <ProfileLinks variant="inline" include={["profile"]} className="mt-5" />
    </section>
  );
}
