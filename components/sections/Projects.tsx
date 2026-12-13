import { ButtonLink, Section } from "@/components/ui/primitives";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { categoryLabels, featuredProjects, projects, type ProjectCategory } from "@/data/projects";

export function Projects() {
  const featured = featuredProjects();
  const categories = (Object.keys(categoryLabels) as ProjectCategory[]).filter((c) => featured.some((p) => p.categories.includes(c)));
  const counts: Record<string, number> = { all: featured.length };
  for (const c of categories) counts[c] = featured.filter((p) => p.categories.includes(c)).length;

  return (
    <Section
      id="work"
      index="03"
      eyebrow="Featured work"
      title="Engineering case studies."
      intro="Each project is labelled honestly — stable, active, research or in development. Open any card for the problem, approach and architecture."
    >
      <ProjectGrid categories={categories} counts={counts}>
        {featured.map((p, i) => (
          <ProjectCard key={p.slug} project={p} large={i < 2 || (i === featured.length - 1 && (featured.length - 2) % 2 === 1)} />
        ))}
      </ProjectGrid>
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <ButtonLink href="/projects" variant="ghost">
          Explore all {projects.length} projects
        </ButtonLink>
        <p className="text-sm text-muted">Search and filter every case study and GitHub repository.</p>
      </div>
    </Section>
  );
}
