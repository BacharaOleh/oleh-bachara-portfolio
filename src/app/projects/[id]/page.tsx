import { PROJECTS } from "@/data/portfolio-data";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ProjectPageClient } from "./ProjectPageClient";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export const PROJECT_ALIASES: Record<string, string> = {
  "turbomixer-scada": "san-pajda-automation",
  "turbomixer": "san-pajda-automation",
  "san-pajda": "san-pajda-automation",
  "sanpajda": "san-pajda-automation",
  "goodvalley": "goodvalley-automation",
  "goodvalley-mes": "goodvalley-automation",
  "wfm": "wfm-industrial-mes",
  "mes": "wfm-industrial-mes",
  "wfm-mes": "wfm-industrial-mes",
  "mesh": "embedded-mesh-iot",
  "embedded-mesh": "embedded-mesh-iot",
  "mesh-iot": "embedded-mesh-iot",
  "esp32-mesh": "embedded-mesh-iot",
};

// Legacy v0.1.0 projects that were relocated during v0.2.0 upgrade
export const LEGACY_V1_PROJECTS: string[] = [
  "reh4mat-ecosystem",
  "tech-infrastructure",
  "telegram-auth-bridge",
  "portfolio-engine",
];

export async function generateStaticParams() {
  const canonical = PROJECTS.en.map((project) => ({
    id: project.id,
  }));
  const aliases = Object.keys(PROJECT_ALIASES).map((alias) => ({
    id: alias,
  }));
  return [...canonical, ...aliases];
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const canonicalId = PROJECT_ALIASES[id] || id;
  const project = PROJECTS.en.find((p) => p.id === canonicalId);
  if (!project) return { title: "Project Not Found" };

  return {
    title: `${project.title} — Roman Deyneko`,
    description: project.shortDescription,
    openGraph: {
      title: `${project.title} — Roman Deyneko`,
      description: project.shortDescription,
      type: "article",
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;

  // Handle aliases: redirect to canonical URL
  const canonicalId = PROJECT_ALIASES[id];
  if (canonicalId) {
    redirect(`/projects/${canonicalId}`);
  }

  // Handle legacy v0.1.0 projects: redirect to portfolio home work section
  if (LEGACY_V1_PROJECTS.includes(id)) {
    redirect("/#work");
  }

  const projectEn = PROJECTS.en.find((p) => p.id === id);
  const projectPl = PROJECTS.pl.find((p) => p.id === id);

  if (!projectEn || !projectPl) {
    notFound();
  }

  return <ProjectPageClient projectEn={projectEn} projectPl={projectPl} />;
}
