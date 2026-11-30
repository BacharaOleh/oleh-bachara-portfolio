import { PortfolioLandingView } from "@/components/PortfolioLandingView";
import { getVersionRuntimeSettings } from "@/app/api/target-links/route";
import { resolveCodeVersion } from "@/lib/target-versioning-logic";

export const dynamic = "force-dynamic";

export default function Home() {
  const settings = getVersionRuntimeSettings();
  const rootVersion =
    settings.defaultRootVersionId && settings.defaultRootVersionId !== "default"
      ? resolveCodeVersion(settings.defaultRootVersionId)
      : null;

  return <PortfolioLandingView versionConfig={rootVersion} />;
}
