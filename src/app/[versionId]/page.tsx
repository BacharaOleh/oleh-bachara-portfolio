import { notFound, redirect } from "next/navigation";
import { PortfolioLandingView } from "@/components/PortfolioLandingView";
import { resolveCodeVersion } from "@/lib/target-versioning-logic";
import {
  getVersionRuntimeSettings,
  registerTargetLinkHit,
} from "@/app/api/target-links/route";
import { PROJECT_ALIASES } from "@/app/projects/[id]/page";
import { PROJECTS } from "@/data/portfolio-data";

export const dynamic = "force-dynamic";

interface VersionPageProps {
  params: Promise<{ versionId: string }>;
  searchParams: Promise<{ preview?: string }>;
}

const SECTION_REDIRECTS: Record<string, string> = {
  in: "/",
  projects: "/#work",
  work: "/#work",
  about: "/#about",
  contact: "/#contact",
  vectors: "/#vectors",
  "fit-matcher": "/#fit-matcher",
  impact: "/#impact",
};

export default async function VersionPage({
  params,
  searchParams,
}: VersionPageProps) {
  const { versionId } = await params;
  const query = await searchParams;
  const isPreview = query.preview === "admin";
  const normalized = versionId.toLowerCase().trim();

  // Redirect common top-level route requests
  if (SECTION_REDIRECTS[normalized]) {
    redirect(SECTION_REDIRECTS[normalized]);
  }

  // Redirect project ID or alias accessed at root level (e.g. /turbomixer-scada or /goodvalley-automation)
  const canonicalProjectId = PROJECT_ALIASES[normalized];
  if (canonicalProjectId) {
    redirect(`/projects/${canonicalProjectId}`);
  }
  const isCanonicalProject = PROJECTS.en.some((p) => p.id === normalized);
  if (isCanonicalProject) {
    redirect(`/projects/${normalized}`);
  }

  // 1. Check if segment is a code-defined version (e.g. /v1, /v2, /v3, /v4)
  const versionConfig = resolveCodeVersion(versionId);
  if (versionConfig) {
    const settings = getVersionRuntimeSettings();
    if (!isPreview && settings.disabledVersions.includes(versionConfig.id)) {
      notFound();
    }
    return <PortfolioLandingView versionConfig={versionConfig} />;
  }

  // 2. Fallback: support ultra-short 1-segment target link (e.g. nekorom.eu/siemens)
  const directLink = registerTargetLinkHit(versionId, isPreview);
  if (directLink) {
    const linkedVersion = resolveCodeVersion(directLink.versionId);
    return (
      <PortfolioLandingView
        versionConfig={linkedVersion}
        targetLink={directLink}
      />
    );
  }

  notFound();
}
