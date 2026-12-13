import Link from "next/link";
import { ArrowRight, GraduationCap, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { EmailLinks } from "@/components/identity/EmailLinks";
import { ProfileLinks } from "@/components/identity/ProfileLinks";
import { JsonLd } from "@/components/seo/JsonLd";
import { StatusBadge, Tag } from "@/components/ui/primitives";
import { about, company, education, profile } from "@/data/profile";
import { education as learning, founderNote, researchInterests, timeline } from "@/data/career";
import { featuredProjects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { profilePageGraph, type Crumb } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const path = "/about";
const title = `About ${profile.name}`;
const description = `${profile.name} (${profile.alias}) is a software engineer, cybersecurity specialist and AI developer in ${profile.location}, studying ${education.degree} at ${education.institutionShort} and Founder & CEO of ${company.name}.`;
const crumbs: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "About", path },
];

export const metadata = pageMetadata({ title, description, path, type: "profile" });

export default function AboutPage() {
  return (
    <article>
      <JsonLd data={profilePageGraph(path, title, description, crumbs)} />

      <header className="relative overflow-hidden border-b border-line">
        <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="container-x pb-14 pt-10 md:pb-20 md:pt-14">
          <Breadcrumbs items={crumbs} />
          <p className="label mt-10">About · {profile.brand}</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight text-balance md:text-6xl md:leading-[1.05]">
            {profile.name}
          </h1>
          <p className="mt-4 font-mono text-sm text-muted">
            Known as <span className="text-fg">{profile.alias}</span> · {profile.brand}
          </p>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-muted text-pretty">
            {profile.roles.join(" · ")}. {profile.intro}
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            <li className="flex items-center gap-2"><MapPin size={15} aria-hidden="true" /> {profile.location}</li>
            <li className="flex items-center gap-2">
              <GraduationCap size={15} aria-hidden="true" /> {education.degree}, {education.institution} — {education.status.toLowerCase()}
            </li>
          </ul>
          <ProfileLinks variant="inline" include={["profile"]} className="mt-8" />
        </div>
      </header>

      <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-16 py-14 md:py-20 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div className="min-w-0 space-y-16">
          <section aria-labelledby="story">
            <h2 id="story" className="font-display text-3xl font-semibold tracking-tight">{about.heading}</h2>
            <div className="mt-6 space-y-5 text-[1.075rem] leading-relaxed text-muted text-pretty">
              {about.paragraphs.map((p, i) => (
                <p key={i} className={i === 0 ? "text-xl text-fg" : ""}>{p}</p>
              ))}
            </div>
          </section>

          <section aria-labelledby="two-names">
            <h2 id="two-names" className="font-display text-3xl font-semibold tracking-tight">{founderNote.heading}</h2>
            <p className="mt-4 text-lg text-muted">{founderNote.body}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[founderNote.personal, founderNote.company].map((side, i) => (
                <div key={side.name} className="card p-6">
                  <p className="label">{i === 0 ? "Personal identity" : "Company"}</p>
                  <p className="mt-3 font-display text-2xl font-semibold">{side.name}</p>
                  <ul className="mt-4 space-y-2 text-sm text-muted">
                    {side.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                  {i === 0 ? (
                    <p className="mt-5 font-mono text-xs text-subtle">ibrahybrid.me</p>
                  ) : (
                    <a href={company.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block font-mono text-xs text-accent hover:underline">
                      zanhybrid.co.tz
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="expertise">
            <h2 id="expertise" className="font-display text-3xl font-semibold tracking-tight">Expertise</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {skillGroups.map((g) => (
                <div key={g.id} className="card p-6">
                  <h3 className="font-display text-lg font-semibold">{g.title}</h3>
                  <p className="mt-1 text-sm text-muted">{g.summary}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {g.items.slice(0, 10).map((it) => <li key={it}><Tag>{it}</Tag></li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="learning">
            <h2 id="learning" className="font-display text-3xl font-semibold tracking-tight">Education &amp; training</h2>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {learning.map((e) => (
                <li key={e.title} className="grid gap-2 py-6 md:grid-cols-[8rem_1fr]">
                  <span className="font-mono text-xs uppercase tracking-wider text-subtle">{e.period}</span>
                  <span>
                    <span className="block font-display text-lg font-semibold">{e.title}</span>
                    <span className="block text-sm text-muted">{e.subtitle}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="featured">
            <div className="flex items-end justify-between gap-4">
              <h2 id="featured" className="font-display text-3xl font-semibold tracking-tight">Selected work</h2>
              <Link href="/projects" className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
                All projects <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-3">
              {featuredProjects().map((p) => (
                <li key={p.slug} className="min-w-0">
                  <Link href={`/projects/${p.slug}`} className="card card-hover flex items-center justify-between gap-4 p-5">
                    <span className="min-w-0">
                      <span className="block font-display text-lg font-semibold">{p.title}</span>
                      <span className="block truncate text-sm text-muted">{p.tagline}</span>
                    </span>
                    <StatusBadge status={p.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-10 lg:sticky lg:top-24 lg:self-start">
          <section aria-labelledby="contact-me">
            <h2 id="contact-me" className="label">Contact</h2>
            <EmailLinks className="mt-4" />
            <Link href="/contact" className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
              Send a message <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </section>
          <section aria-labelledby="profiles">
            <h2 id="profiles" className="label">Official profiles</h2>
            <ProfileLinks className="mt-4" />
          </section>
          <section aria-labelledby="interests">
            <h2 id="interests" className="label">Research interests</h2>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {researchInterests.map((r) => <li key={r}><Tag>{r}</Tag></li>)}
            </ul>
          </section>
          <section aria-labelledby="timeline">
            <h2 id="timeline" className="label">Timeline</h2>
            <ol className="mt-5 border-l border-line pl-6">
              {timeline.map((t, i) => (
                <li key={i} className="relative pb-6 last:pb-0">
                  <span className={`absolute -left-[29px] top-1.5 size-2 rounded-full ring-4 ring-bg ${t.date === "Now" ? "bg-accent" : "bg-line-strong"}`} aria-hidden="true" />
                  <p className="font-mono text-xs text-subtle">{t.date}</p>
                  <p className="mt-1 font-medium text-fg">{t.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{t.body}</p>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </article>
  );
}
