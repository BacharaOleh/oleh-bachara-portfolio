"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { collectClientTelemetry, ensureVisitorIdentifiers } from "@/lib/visitor-telemetry";
import { formatIsoTimestamp } from "@/lib/date-formatter";
import { trackIntent } from "@/lib/intent-tracker";

export function VisitorTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const stepStartTime = useRef<number>(0);
  const lastHeartbeatTime = useRef<number>(0);
  const lastUserInteraction = useRef<number>(0);
  const sessionIdRef = useRef<string | null>(null);
  const visitorIdRef = useRef<string | null>(null);
  const fullPathRef = useRef<string>("/");

  // 1. Client activity listeners, periodic heartbeat & exit beacon
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Seed identifiers immediately and synchronously
    try {
      const ids = ensureVisitorIdentifiers();
      sessionIdRef.current = ids.sessionId;
      visitorIdRef.current = ids.visitorId;
    } catch {
      // safe fallback
    }

    const initTime = Date.now();
    lastHeartbeatTime.current = initTime;
    lastUserInteraction.current = initTime;

    let lastActivitySample = initTime;
    const handleUserActivity = (): void => {
      const now = Date.now();
      if (now - lastActivitySample < 500) return;
      lastActivitySample = now;
      lastUserInteraction.current = now;
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      "mousemove",
      "scroll",
      "keydown",
      "touchstart",
      "click",
      "wheel",
    ];

    activityEvents.forEach((evt) => {
      window.addEventListener(evt, handleUserActivity, { passive: true });
    });

    const sendHeartbeatPulse = (isBeacon = false, actionName = "Активність на сайті"): void => {
      const now = Date.now();
      const timeSinceActive = now - lastUserInteraction.current;

      // Inactivity threshold: 90 seconds
      if (timeSinceActive > 90_000) return;

      const elapsed = Math.round((now - lastHeartbeatTime.current) / 1000);
      if (elapsed < 1) return;

      const durationToSend = Math.min(elapsed, 30);
      lastHeartbeatTime.current = now;

      let sid = sessionIdRef.current;
      let vid = visitorIdRef.current;
      if (!sid || !vid) {
        try {
          const ids = ensureVisitorIdentifiers();
          sid = ids.sessionId;
          vid = ids.visitorId;
          sessionIdRef.current = sid;
          visitorIdRef.current = vid;
        } catch {
          // ignore
        }
      }
      if (!sid || !vid) return;

      const payload = {
        sessionId: sid,
        visitorId: vid,
        path: fullPathRef.current,
        durationSec: durationToSend,
        isHeartbeat: true,
        action: actionName,
      };

      if (isBeacon) {
        let sent = false;
        if (typeof navigator.sendBeacon === "function") {
          try {
            const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
            sent = navigator.sendBeacon("/api/visitors", blob);
          } catch {
            sent = false;
          }
        }
        if (!sent) {
          fetch("/api/visitors", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            keepalive: true,
          }).catch(() => {});
        }
        return;
      }

      fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    };

    // Fast initial heartbeat after 4 seconds to guarantee brief visits are accurately tracked
    const earlyHeartbeatTimeout = setTimeout(() => {
      if (!document.hidden) {
        sendHeartbeatPulse(false, "Активність на сайті");
      }
    }, 4_000);

    // 10-second heartbeat interval for active visitors
    const heartbeatInterval = setInterval(() => {
      if (document.hidden) return;
      sendHeartbeatPulse(false, "Активність на сайті");
    }, 10_000);

    // Visibility change / tab hide beacon
    const handleVisibilityChange = (): void => {
      if (document.hidden) {
        sendHeartbeatPulse(true, "Вкладка згорнута");
      } else {
        lastHeartbeatTime.current = Date.now();
        lastUserInteraction.current = Date.now();
      }
    };

    const handlePageHide = (): void => {
      sendHeartbeatPulse(true, "Завершення перегляду");
    };

    // In-page anchor hash navigation tracking (e.g. #projects, #skills, #contact)
    const handleHashChange = (): void => {
      const hash = window.location.hash;
      const currentFull = hash ? `${window.location.pathname}${hash}` : window.location.pathname;
      fullPathRef.current = currentFull;

      const now = Date.now();
      const elapsed = Math.max(Math.round((now - lastHeartbeatTime.current) / 1000), 1);
      lastHeartbeatTime.current = now;

      let sid = sessionIdRef.current;
      let vid = visitorIdRef.current;
      if (!sid || !vid) {
        try {
          const ids = ensureVisitorIdentifiers();
          sid = ids.sessionId;
          vid = ids.visitorId;
          sessionIdRef.current = sid;
          visitorIdRef.current = vid;
        } catch {
          // ignore
        }
      }
      if (!sid || !vid) return;

      fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sid,
          visitorId: vid,
          path: currentFull,
          durationSec: Math.min(elapsed, 60),
          action: `Перегляд розділу ${hash || "головна"}`,
        }),
        keepalive: true,
      }).catch(() => {});
    };

    // Passive Contact Copy Detector (email / phone number copy)
    const handleCopy = (): void => {
      try {
        const selection = window.getSelection()?.toString() || "";
        if (!selection) return;
        const clean = selection.trim();
        const isEmail = clean.includes("@") && clean.includes(".");
        const isPhone = /\+?\d[\d\s-]{7,}\d/.test(clean);
        if (isEmail || isPhone) {
          const sid = sessionIdRef.current;
          const vid = visitorIdRef.current;
          if (!sid || !vid) return;

          fetch("/api/visitors", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: sid,
              visitorId: vid,
              path: fullPathRef.current,
              durationSec: 1,
              action: `📋 Скопійовано контакти: ${clean.slice(0, 35)}`,
            }),
            keepalive: true,
          }).catch(() => {});

          trackIntent("contact_copied", `📋 Скопійовано: ${clean.slice(0, 35)}`, clean.slice(0, 50));
        }
      } catch {
        // safe passive fallback
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("beforeunload", handlePageHide);
    window.addEventListener("hashchange", handleHashChange);
    document.addEventListener("copy", handleCopy, { passive: true });

    return () => {
      clearTimeout(earlyHeartbeatTimeout);
      clearInterval(heartbeatInterval);
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, handleUserActivity);
      });
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("beforeunload", handlePageHide);
      window.removeEventListener("hashchange", handleHashChange);
      document.removeEventListener("copy", handleCopy);
    };
  }, []);

  // 2. Route change & client-side telemetry collection
  useEffect(() => {
    if (typeof window === "undefined") return;

    const fullPath = searchParams?.toString() ? `${pathname}?${searchParams.toString()}` : pathname;
    fullPathRef.current = fullPath;
    const now = Date.now();
    const elapsedDelta =
      lastHeartbeatTime.current > 0
        ? Math.max(Math.round((now - lastHeartbeatTime.current) / 1000), 2)
        : 2;
    const durationSec = Math.min(elapsedDelta, 60);
    stepStartTime.current = now;
    lastHeartbeatTime.current = now;
    lastUserInteraction.current = now;

    // Execute non-critically when the browser is idle to guarantee 60fps animations and zero lag
    const runTracking = (): void => {
      // Smart Traffic Redirection Check for External Guests on Root Path
      const checkAndExecuteRedirection = async (isAdminDevice: boolean): Promise<{ from: string; to: string; rule: string; timestamp: string } | null> => {
        if (isAdminDevice || pathname !== "/") return null;
        try {
          if (sessionStorage.getItem("guest_redirect_done") === "true") return null;

          const res = await fetch("/api/redirect-rules");
          if (!res.ok) return null;
          const data = (await res.json()) as { config?: { enabled?: boolean; mode?: string; customUrl?: string } };
          const config = data.config;

          if (!config || !config.enabled || config.mode === "default") return null;

          let targetUrl = "";
          if (config.mode === "hardware_focus") {
            targetUrl = "/projects/goodvalley-automation";
          } else if (config.mode === "mes_focus") {
            targetUrl = "/projects/wfm-industrial-mes";
          } else if (config.mode === "recruiter_fasttrack") {
            targetUrl = "/?recruiter=open";
          } else if (config.mode === "geo_smart") {
            const userLang = navigator.language.toLowerCase();
            targetUrl = userLang.startsWith("pl") ? "/?lang=pl" : "/?lang=en";
          } else if (config.mode === "custom_url" && config.customUrl) {
            targetUrl = config.customUrl;
          }

          if (!targetUrl || targetUrl === fullPath) return null;

          sessionStorage.setItem("guest_redirect_done", "true");

          // Non-blocking fire-and-forget
          fetch("/api/redirect-rules", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "increment_hit", mode: config.mode }),
            keepalive: true,
          }).catch(() => {});

          const nowRedirect = new Date();
          const redirectRecord = {
            from: fullPath,
            to: targetUrl,
            rule: config.mode || "default",
            timestamp: formatIsoTimestamp(nowRedirect),
          };

          if (targetUrl.startsWith("http://") || targetUrl.startsWith("https://")) {
            window.location.href = targetUrl;
          } else {
            router.replace(targetUrl);
          }

          return redirectRecord;
        } catch {
          return null;
        }
      };

      // Collect full client-side telemetry silently and send to backend
      collectClientTelemetry(fullPath)
        .then(async (telemetry) => {
          sessionIdRef.current = telemetry.sessionId;
          visitorIdRef.current = telemetry.visitorId;

          const redirectTriggered = await checkAndExecuteRedirection(telemetry.isAdminDevice);

          const payload = {
            sessionId: telemetry.sessionId,
            visitorId: telemetry.visitorId,
            visitCount: telemetry.visitCount,
            firstSeenAt: telemetry.firstSeenAt,
            path: fullPath,
            referrer: telemetry.marketing.referrer,
            isAdminDevice: telemetry.isAdminDevice,
            durationSec,
            action: redirectTriggered
              ? `⚡ Перенаправлено [${redirectTriggered.rule}]`
              : "Перегляд сторінки",
            redirectTriggered: redirectTriggered || undefined,
            hardware: telemetry.hardware,
            network: telemetry.network,
            system: telemetry.system,
            marketing: telemetry.marketing,
            targetLinkId: telemetry.targetAttribution?.targetLinkId,
            targetSlug: telemetry.targetAttribution?.targetSlug,
            targetLabel: telemetry.targetAttribution?.targetLabel,
            portfolioVersion: telemetry.targetAttribution?.portfolioVersion,
          };

          // Non-intrusive background dispatch with keepalive
          fetch("/api/visitors", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            keepalive: true,
          }).catch(() => {});
        })
        .catch(() => {
          // Zero-prompt, silent fallback
        });
    };

    // Run in idle callback or deferred timeout
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(runTracking, { timeout: 1500 });
    } else {
      setTimeout(runTracking, 200);
    }
  }, [pathname, searchParams, router]);

  // 3. Passive Scroll Depth Milestones (25%, 50%, 75%, 100%) without UX or 60fps degradation
  useEffect(() => {
    if (typeof window === "undefined") return;

    const milestones = [25, 50, 75, 100];
    const reachedMilestones = new Set<number>();
    let ticking = false;
    let lastCheckTime = 0;

    const checkScrollDepth = (): void => {
      ticking = false;
      const now = performance.now();
      if (now - lastCheckTime < 250) return;
      lastCheckTime = now;

      const docHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      const winHeight = window.innerHeight;
      const maxScrollable = docHeight - winHeight;
      // Do not track short pages where full content fits in viewport
      if (maxScrollable <= 100) return;

      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollPercent = Math.min(
        100,
        Math.round(((scrollTop + winHeight) / docHeight) * 100)
      );

      for (const m of milestones) {
        if (scrollPercent >= m && !reachedMilestones.has(m)) {
          reachedMilestones.add(m);

          const sid = sessionIdRef.current;
          const vid = visitorIdRef.current;
          if (!sid || !vid) continue;

          fetch("/api/visitors", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: sid,
              visitorId: vid,
              path: fullPathRef.current,
              durationSec: 1,
              action: `📜 Проскролено ${m}% сторінки`,
            }),
            keepalive: true,
          }).catch(() => {});
        }
      }

      if (reachedMilestones.size >= milestones.length) {
        window.removeEventListener("scroll", handleScroll);
      }
    };

    const handleScroll = (): void => {
      if (!ticking && reachedMilestones.size < milestones.length) {
        window.requestAnimationFrame(checkScrollDepth);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // Initial check after layout finishes rendering
    const initialTimer = setTimeout(() => {
      handleScroll();
    }, 1200);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(initialTimer);
    };
  }, [pathname, searchParams]);

  return null;
}
