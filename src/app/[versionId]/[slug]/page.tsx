import { notFound, redirect } from "next/navigation";
import { PortfolioLandingView } from "@/components/PortfolioLandingView";
import { resolveCodeVersion, sanitizeTargetSlug } from "@/lib/target-versioning-logic";
import { registerTargetLinkHit } from "@/app/api/target-links/route";
import type { TargetInviteLink } from "@/lib/target-versioning-contract";

export const dynamic = "force-dynamic";

interface VersionTargetPageProps {
  params: Promise<{ versionId: string; slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export default async function VersionTargetPage({
  params,
  searchParams,
}: VersionTargetPageProps) {
  const { versionId, slug } = await params;
  const query = await searchParams;
  const isPreview = query.preview === "admin";
  const normalizedVersion = versionId.toLowerCase().trim();

  // Redirect project/case routes caught by 2-segment dynamic route
  if (
    normalizedVersion === "projects" ||
    normalizedVersion === "case" ||
    normalizedVersion === "cases" ||
    normalizedVersion === "project"
  ) {
    redirect(`/projects/${slug}`);
  }

  const matchedLink = registerTargetLinkHit(slug, isPreview);
  const explicitVersion = resolveCodeVersion(versionId);
  const resolvedVersion =
    explicitVersion ||
    (matchedLink ? resolveCodeVersion(matchedLink.versionId) : null);

  if (matchedLink) {
    return (
      <PortfolioLandingView
        versionConfig={resolvedVersion}
        targetLink={matchedLink}
      />
    );
  }

  // Ad-hoc organic link support on valid version routes (e.g. /v1/any-company or /in/any-company)
  if (explicitVersion || normalizedVersion === "in") {
    const fallbackVersion = explicitVersion || resolveCodeVersion("v1");
    const cleanSlug = sanitizeTargetSlug(slug);
    const adHocLink: TargetInviteLink = {
      id: `adhoc-${fallbackVersion?.id || "default"}-${cleanSlug}`,
      slug: cleanSlug,
      versionId: fallbackVersion?.id || "default",
      label: `${cleanSlug} (${fallbackVersion?.id || "default"})`,
      defaultLang: fallbackVersion?.defaultLang || "en",
      active: true,
      clicks: 1,
      createdAt: new Date().toISOString(),
    };
    return (
      <PortfolioLandingView
        versionConfig={fallbackVersion}
        targetLink={adHocLink}
      />
    );
  }

  notFound();
}
