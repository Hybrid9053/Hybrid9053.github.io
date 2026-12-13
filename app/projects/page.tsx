import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { IdentityCard } from "@/components/identity/IdentityCard";
import { ProjectExplorer } from "@/components/projects/ProjectExplorer";
import { GitHubIcon } from "@/components/icons/BrandIcons";
import { JsonLd } from "@/components/seo/JsonLd";
import { profile } from "@/data/profile";
import { formatDate, portfolioEntries, snapshot } from "@/lib/portfolio";
import { collectionPageGraph, type Crumb } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const path = "/projects";
const title = "Projects";
const description = `Software, mobile, AI and security projects by ${profile.name}: case studies with honest development status, GitHub repositories and verified live links.`;
const crumbs: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Projects", path },
];

export const metadata = pageMetadata({ title, description, path });

export default function ProjectsPage() {
  const entries = portfolioEntries().map((e) => ({ ...e, updatedLabel: formatDate(e.updatedAt) }));
  const synced = formatDate(snapshot.generatedAt);

  return (
    <div>
      <JsonLd data={collectionPageGraph(path, title, description, crumbs, entries.map((e) => ({ name: e.title, url: e.href })))} />

      <header className="relative overflow-hidden border-b border-line">
        <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="container-x pb-12 pt-10 md:pb-16 md:pt-14">
          <Breadcrumbs items={crumbs} />
          <p className="label mt-10">Work · Case studies &amp; repositories</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight text-balance md:text-6xl md:leading-[1.05]">
            Projects.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted text-pretty">
            What I build, labelled honestly: stable, live, active, research, experimental or in development. Open a case study for the
            problem, approach, architecture and links. Repository details are synchronised from GitHub.
          </p>
        </div>
      </header>

      <div className="container-x grid gap-14 py-12 md:py-16 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0">
          <ProjectExplorer entries={entries} />
        </div>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <IdentityCard />
          <div className="rounded-2xl border border-line p-5 text-sm text-muted">
            <p className="flex items-center gap-2 font-medium text-fg">
              <GitHubIcon size={15} /> GitHub synchronisation
            </p>
            <p className="mt-2">
              {synced ? <>Repository data last synchronised on {synced}.</> : <>Repository data has not been synchronised yet.</>} Only public, original
              repositories are shown; live links appear only after they were checked to work.
            </p>
            <a href="https://github.com/Hybrid9053" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-accent hover:underline">
              All repositories on GitHub
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
