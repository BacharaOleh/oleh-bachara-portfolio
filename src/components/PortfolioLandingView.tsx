"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ExpoFocusNavigator } from "@/components/ExpoFocusNavigator";
import { SelectedWork } from "@/components/SelectedWork";
import { RecruiterFitMatcher } from "@/components/RecruiterFitMatcher";
import { ValueProposition } from "@/components/ValueProposition";
import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { VideoFeedSection } from "@/components/VideoFeedSection";
import { Footer } from "@/components/Footer";
import { StickyRecruiterBar } from "@/components/StickyRecruiterBar";
import { RecruiterModal } from "@/components/RecruiterModal";
import type { Lang } from "@/data/portfolio-data";
import type {
  CodePortfolioVersion,
  TargetInviteLink,
} from "@/lib/target-versioning-contract";
import { saveTargetAttribution } from "@/lib/visitor-telemetry";

interface PortfolioLandingViewProps {
  versionConfig?: CodePortfolioVersion | null;
  targetLink?: TargetInviteLink | null;
}

export function PortfolioLandingView({
  versionConfig = null,
  targetLink = null,
}: PortfolioLandingViewProps) {
  const initialLang: Lang =
    targetLink?.defaultLang || versionConfig?.defaultLang || "en";

  const [lang, setLang] = useState<Lang>(initialLang);
  const [isRecruiterModalOpen, setIsRecruiterModalOpen] = useState<boolean>(false);

  const openRecruiterModal = () => setIsRecruiterModalOpen(true);
  const closeRecruiterModal = () => setIsRecruiterModalOpen(false);

  useEffect(() => {
    if (targetLink) {
      saveTargetAttribution({
        targetLinkId: targetLink.id,
        targetSlug: targetLink.slug,
        targetLabel: targetLink.label,
        portfolioVersion: versionConfig?.id || targetLink.versionId || "default",
        recipientBadge: targetLink.recipientBadge,
      });
      return;
    }

    if (versionConfig) {
      saveTargetAttribution({
        targetLinkId: `ver-${versionConfig.id}`,
        targetSlug: versionConfig.id,
        targetLabel: versionConfig.name,
        portfolioVersion: versionConfig.id,
      });
    }
  }, [targetLink, versionConfig]);

  return (
    <div className="site-shell min-h-screen w-full max-w-full overflow-x-clip">
      <div className="site-grain" aria-hidden="true" />
      <div className="relative w-full max-w-full overflow-x-clip">
        <Navbar
          lang={lang}
          setLang={setLang}
          onOpenRecruiterModal={openRecruiterModal}
        />
        <main className="w-full max-w-full overflow-x-clip">
          <Hero
            lang={lang}
            onOpenRecruiterModal={openRecruiterModal}
            heroOverride={versionConfig ? versionConfig.heroCopy[lang] : undefined}
            recipientBadge={targetLink?.recipientBadge}
          />
          <ExpoFocusNavigator
            lang={lang}
            onOpenRecruiterModal={openRecruiterModal}
            defaultVectorId={versionConfig?.defaultVectorId}
          />
          <SelectedWork
            lang={lang}
            projectOrder={versionConfig?.projectOrder}
          />
          <RecruiterFitMatcher
            lang={lang}
            onOpenRecruiterModal={openRecruiterModal}
            defaultPresetId={versionConfig?.defaultFitPresetId}
          />
          <ValueProposition
            lang={lang}
            perspective={versionConfig?.defaultPerspective || "business"}
          />
          <About
            lang={lang}
          />
          <Contact
            lang={lang}
          />
          <VideoFeedSection
            lang={lang}
            defaultCategory={versionConfig?.defaultVideoCategory || "all"}
          />
        </main>
        <Footer />

        <StickyRecruiterBar
          lang={lang}
          onOpenRecruiterModal={openRecruiterModal}
        />

        <RecruiterModal
          isOpen={isRecruiterModalOpen}
          onClose={closeRecruiterModal}
          lang={lang}
        />
      </div>
    </div>
  );
}
