import { NextResponse } from "next/server";
import { readJsonData, writeJsonData } from "@/lib/server-storage";
import { formatIsoTimestamp, formatDateOnly, parseTelemetryTimestamp } from "@/lib/date-formatter";
import { resolveClientLocationAsync, backfillGeoForJourneys } from "@/lib/geo-resolver";
import { KNOWN_COUNTRY_FLAGS, isPrivateOrLocalIp, type NetworkClassification } from "@/lib/geo-contract";
import type {
  HardwareTelemetry,
  NetworkTelemetry,
  SystemTelemetry,
  MarketingTelemetry,
} from "@/lib/visitor-telemetry";

export const dynamic = "force-dynamic";

export interface JourneyStep {
  path: string;
  timestamp: string;
  durationSec: number;
  action?: string;
}

export interface VisitorJourney {
  id: string; // Session ID
  visitorId: string;
  visitCount: number;
  startedAt: string;
  lastActiveAt: string;
  totalDurationSec: number;
  entryPath: string;
  currentPath: string;
  referrer: string;
  isAdminDevice: boolean;
  ip: string;
  country: string;
  countryCode?: string;
  city?: string;
  region?: string;
  postal?: string;
  latitude?: number;
  longitude?: number;
  isp?: string;
  org?: string;
  networkType?: NetworkClassification;
  timezone?: string;
  timezoneOffset?: string;
  deviceType: "desktop" | "mobile" | "tablet";
  browser?: string;
  os?: string;
  screenResolution?: string;
  hardware?: HardwareTelemetry;
  network?: NetworkTelemetry;
  system?: SystemTelemetry;
  marketing?: MarketingTelemetry;
  redirectTriggered?: {
    from: string;
    to: string;
    rule: string;
    timestamp: string;
  };
  targetLinkId?: string;
  targetSlug?: string;
  targetLabel?: string;
  portfolioVersion?: string;
  steps: JourneyStep[];
  converted: boolean;
}

export interface VisitorTrackingPayload {
  action?: string;
  id?: string;
  sessionId?: string;
  visitorId?: string;
  visitCount?: number;
  isAdmin?: boolean;
  isAdminDevice?: boolean;
  durationSec?: number;
  isHeartbeat?: boolean;
  path?: string;
  referrer?: string;
  journeys?: VisitorJourney[];
  redirectTriggered?: {
    from: string;
    to: string;
    rule: string;
    timestamp: string;
  };
  hardware?: HardwareTelemetry;
  network?: NetworkTelemetry;
  system?: SystemTelemetry;
  marketing?: MarketingTelemetry;
  targetLinkId?: string;
  targetSlug?: string;
  targetLabel?: string;
  portfolioVersion?: string;
}

export const COUNTRY_NAMES: Record<string, string> = KNOWN_COUNTRY_FLAGS;

// Initial store - empty for clean production start
const SEED_JOURNEYS: VisitorJourney[] = [];

const STORAGE_FILE = "visitors-journeys.json";

export function getStoredJourneys(): VisitorJourney[] {
  const journeys = readJsonData<VisitorJourney[]>(STORAGE_FILE, SEED_JOURNEYS);
  let hasRepairs = false;

  for (const j of journeys) {
    if (j.startedAt && !j.startedAt.includes("-") && !j.startedAt.includes(".")) {
      let datePart = "";
      if (j.id && j.id.startsWith("sess-")) {
        const parts = j.id.split("-");
        const ts = parseInt(parts[1], 36);
        if (!isNaN(ts) && ts > 1500000000000 && ts < 3000000000000) {
          datePart = formatDateOnly(new Date(ts));
        }
      }
      if (!datePart) {
        datePart = formatDateOnly(new Date());
      }
      j.startedAt = `${datePart} ${j.startedAt}`;
      hasRepairs = true;
    }

    if (j.lastActiveAt && !j.lastActiveAt.includes("-") && !j.lastActiveAt.includes(".")) {
      const datePart = (j.startedAt ? j.startedAt.split(" ")[0] : "") || formatDateOnly(new Date());
      j.lastActiveAt = `${datePart} ${j.lastActiveAt}`;
      hasRepairs = true;
    }

    if (Array.isArray(j.steps)) {
      const fallbackDate = (j.startedAt ? j.startedAt.split(" ")[0] : "") || formatDateOnly(new Date());
      for (const step of j.steps) {
        if (step.timestamp && !step.timestamp.includes("-") && !step.timestamp.includes(".")) {
          step.timestamp = `${fallbackDate} ${step.timestamp}`;
          hasRepairs = true;
        }
      }
    }

    // Auto-heal totalDurationSec if steps sum exceeds totalDurationSec
    if (Array.isArray(j.steps) && j.steps.length > 0) {
      const stepDurationSum = j.steps.reduce((acc, step) => acc + (Number(step.durationSec) || 0), 0);
      if (stepDurationSum > (j.totalDurationSec || 0)) {
        j.totalDurationSec = stepDurationSum;
        hasRepairs = true;
      }
    }

    // Auto-heal totalDurationSec if elapsed time between startedAt and lastActiveAt is larger
    if (j.startedAt && j.lastActiveAt && j.startedAt !== j.lastActiveAt) {
      try {
        const startTs = parseTelemetryTimestamp(j.startedAt);
        const lastTs = parseTelemetryTimestamp(j.lastActiveAt);
        if (startTs > 0 && lastTs > 0 && lastTs > startTs) {
          const elapsedSec = Math.round((lastTs - startTs) / 1000);
          if (elapsedSec > (j.totalDurationSec || 0) && elapsedSec <= 86400) {
            j.totalDurationSec = elapsedSec;
            hasRepairs = true;
          }
        }
      } catch {
        // Safe fallback
      }
    }
  }

  if (hasRepairs) {
    saveStoredJourneys(journeys);
  }

  return journeys;
}

export function saveStoredJourneys(journeys: VisitorJourney[]): void {
  writeJsonData(STORAGE_FILE, journeys);
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    let body: VisitorTrackingPayload;
    try {
      body = (await req.json()) as VisitorTrackingPayload;
    } catch {
      try {
        const rawText = await req.text();
        body = JSON.parse(rawText) as VisitorTrackingPayload;
      } catch {
        return NextResponse.json({ success: false, error: "Invalid JSON payload" }, { status: 400 });
      }
    }

    // 1. Delete single journey action
    if (body.action === "delete_journey") {
      if (!body.id || typeof body.id !== "string") {
        return NextResponse.json({ success: false, error: "ID сесії обов'язковий" }, { status: 400 });
      }
      const journeys = getStoredJourneys();
      const filtered = journeys.filter((j) => j.id !== body.id);
      saveStoredJourneys(filtered);
      return NextResponse.json({ success: true, journeys: filtered });
    }

    // 2. Toggle admin status for specific journey
    if (body.action === "toggle_admin_session") {
      if (!body.id || typeof body.id !== "string") {
        return NextResponse.json({ success: false, error: "ID сесії обов'язковий" }, { status: 400 });
      }
      const journeys = getStoredJourneys();
      const existing = journeys.find((j) => j.id === body.id);
      if (existing) {
        existing.isAdminDevice = !existing.isAdminDevice;
        saveStoredJourneys(journeys);
      }
      return NextResponse.json({ success: true, journeys });
    }

    // 3. Set session admin status directly
    if (body.action === "set_session_admin") {
      if (!body.sessionId || typeof body.sessionId !== "string") {
        return NextResponse.json({ success: false, error: "sessionId обов'язковий" }, { status: 400 });
      }
      const journeys = getStoredJourneys();
      const existing = journeys.find((j) => j.id === body.sessionId);
      if (existing) {
        existing.isAdminDevice = Boolean(body.isAdmin);
        saveStoredJourneys(journeys);
      }
      return NextResponse.json({ success: true, updated: Boolean(existing) });
    }

    // 4. Clear all stored journeys
    if (body.action === "clear_all") {
      saveStoredJourneys([]);
      return NextResponse.json({ success: true, journeys: [] });
    }

    // 5. Restore journeys from backup
    if (body.action === "restore") {
      if (!Array.isArray(body.journeys)) {
        return NextResponse.json({ success: false, error: "journeys must be an array" }, { status: 400 });
      }
      saveStoredJourneys(body.journeys);
      return NextResponse.json({ success: true, journeys: body.journeys });
    }

    // 6. Backfill and enrich all existing sessions with IP geolocation
    if (body.action === "backfill_geo" || body.action === "enrich_all_geo") {
      const journeys = getStoredJourneys();
      const result = await backfillGeoForJourneys(journeys);
      if (result.updatedCount > 0) {
        saveStoredJourneys(journeys);
      }
      return NextResponse.json({
        success: true,
        updatedCount: result.updatedCount,
        totalChecked: journeys.length,
        journeys,
      });
    }

    const {
      sessionId,
      visitorId,
      visitCount,
      path,
      referrer,
      isAdminDevice,
      durationSec,
      isHeartbeat,
      action,
      redirectTriggered,
      hardware,
      network,
      system,
      marketing,
      targetLinkId,
      targetSlug,
      targetLabel,
      portfolioVersion,
    } = body;

    const acceptLanguage = req.headers.get("accept-language") || "";
    const location = await resolveClientLocationAsync(req, system?.timezone, acceptLanguage);

    const now = new Date();
    const fullDateTime = formatIsoTimestamp(now);
    const dateStr = fullDateTime.split(" ")[0];
    const stepDuration =
      typeof durationSec === "number" && !isNaN(durationSec) && durationSec >= 0
        ? durationSec
        : 2;

    // Look for existing session in persistent storage
    const journeys = getStoredJourneys();
    const existingIndex = journeys.findIndex((j) => j.id === sessionId);

    if (existingIndex !== -1) {
      const existing = journeys[existingIndex];

      existing.lastActiveAt = fullDateTime;
      existing.currentPath = path || existing.currentPath;
      existing.totalDurationSec += stepDuration;

      // Auto-heal startedAt if it was saved without calendar date
      if (existing.startedAt && !existing.startedAt.includes("-") && !existing.startedAt.includes(".")) {
        let datePart = "";
        if (existing.id && existing.id.startsWith("sess-")) {
          const parts = existing.id.split("-");
          const ts = parseInt(parts[1], 36);
          if (!isNaN(ts) && ts > 1500000000000 && ts < 3000000000000) {
            datePart = formatDateOnly(new Date(ts));
          }
        }
        if (!datePart) datePart = dateStr;
        existing.startedAt = `${datePart} ${existing.startedAt}`;
      }

      // Ensure isAdminDevice synchronizes bidirectionally
      if (typeof isAdminDevice === "boolean") {
        existing.isAdminDevice = isAdminDevice;
      }

      // Enrich location details if new accurate data became available
      if ((!existing.city || existing.city === "Unknown City") && location.city && location.city !== "Unknown City") {
        existing.city = location.city;
        existing.country = location.country;
        existing.countryCode = location.countryCode;
        existing.region = location.region || existing.region;
      }
      if (!existing.isp && location.isp) existing.isp = location.isp;
      if (!existing.org && location.org) existing.org = location.org;
      if (!existing.postal && location.postal) existing.postal = location.postal;
      if (existing.latitude === undefined && location.latitude !== undefined) {
        existing.latitude = location.latitude;
        existing.longitude = location.longitude;
      }
      if (!existing.networkType && location.networkType) existing.networkType = location.networkType;
      if (!existing.timezone && location.timezone) {
        existing.timezone = location.timezone;
      }

      // Update telemetry if newer data received
      if (hardware) existing.hardware = hardware;
      if (network) existing.network = network;
      if (system) {
        existing.system = system;
        if (system.timezone && (existing.timezone === "UTC" || !existing.timezone)) {
          existing.timezone = system.timezone;
          existing.timezoneOffset = system.timezoneOffset || existing.timezoneOffset;
        }
      }
      if (marketing) existing.marketing = marketing;

      if (redirectTriggered) {
        existing.redirectTriggered = redirectTriggered;
      }
      if (targetLinkId) existing.targetLinkId = targetLinkId;
      if (targetSlug) existing.targetSlug = targetSlug;
      if (targetLabel) existing.targetLabel = targetLabel;
      if (portfolioVersion) existing.portfolioVersion = portfolioVersion;

      if (
        action &&
        (action.includes("CV") ||
          action.includes("Contact") ||
          action.includes("Telegram") ||
          action.includes("Form") ||
          action.includes("Fit Matcher") ||
          action.includes("Скопійовано"))
      ) {
        existing.converted = true;
      }

      if (isHeartbeat) {
        // Accumulate duration on the active step rather than flooding steps history
        if (existing.steps && existing.steps.length > 0) {
          const lastStep = existing.steps[existing.steps.length - 1];
          lastStep.durationSec = (lastStep.durationSec || 0) + stepDuration;
          lastStep.timestamp = fullDateTime;
          if (action && !lastStep.action?.includes("⚡")) {
            lastStep.action = action;
          }
        } else {
          existing.steps = [
            {
              path: path || existing.currentPath,
              timestamp: fullDateTime,
              durationSec: stepDuration,
              action: action || "Активність на сайті",
            },
          ];
        }
      } else {
        // Attribute elapsed transition duration to the step the visitor just left
        if (existing.steps && existing.steps.length > 0) {
          const lastStep = existing.steps[existing.steps.length - 1];
          lastStep.durationSec = (lastStep.durationSec || 0) + stepDuration;
        }

        existing.steps.push({
          path: path || existing.currentPath,
          timestamp: fullDateTime,
          durationSec: 2,
          action: action || "Перегляд сторінки",
        });

        if (existing.steps.length > 100) {
          existing.steps.shift();
        }
      }

      saveStoredJourneys(journeys);

      return NextResponse.json({ success: true, updated: true, sessionId });
    }

    // Safely and accurately determine device type
    const ua = (system?.userAgent || "").toLowerCase();
    let deviceType: "desktop" | "mobile" | "tablet" = "desktop";
    if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) {
      deviceType = "tablet";
    } else if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
      deviceType = "mobile";
    } else if (hardware?.touchSupport && (hardware?.maxTouchPoints || 0) > 0) {
      const viewportWidth = hardware?.viewport ? parseInt(hardware.viewport.split("x")[0], 10) : NaN;
      deviceType = !isNaN(viewportWidth) && viewportWidth < 640 ? "mobile" : "tablet";
    }

    // New visitor session journey
    const newJourney: VisitorJourney = {
      id: sessionId || `sess-${Date.now().toString(36)}`,
      visitorId: visitorId || `vis-${Date.now().toString(36)}`,
      visitCount: Number(visitCount) || 1,
      startedAt: fullDateTime,
      lastActiveAt: fullDateTime,
      totalDurationSec: stepDuration,
      entryPath: path || "/",
      currentPath: path || "/",
      referrer: referrer && referrer.length > 0 ? referrer : "Direct",
      isAdminDevice: Boolean(isAdminDevice),
      ip: location.ip,
      country: location.country,
      countryCode: location.countryCode,
      city: location.city,
      region: location.region,
      postal: location.postal,
      latitude: location.latitude,
      longitude: location.longitude,
      isp: location.isp,
      org: location.org,
      networkType: location.networkType,
      timezone: location.timezone || system?.timezone || "Europe/Warsaw",
      timezoneOffset: system?.timezoneOffset || "UTC+2",
      deviceType,
      browser: system?.browser || "Browser",
      os: system?.os || "Other",
      screenResolution: hardware?.screenResolution || "Unknown",
      hardware,
      network,
      system,
      marketing,
      redirectTriggered: redirectTriggered || undefined,
      targetLinkId: targetLinkId || undefined,
      targetSlug: targetSlug || undefined,
      targetLabel: targetLabel || undefined,
      portfolioVersion: portfolioVersion || undefined,
      converted: Boolean(
        action &&
          (action.includes("CV") ||
            action.includes("Contact") ||
            action.includes("Telegram") ||
            action.includes("Скопійовано"))
      ),
      steps: [
        {
          path: path || "/",
          timestamp: fullDateTime,
          durationSec: stepDuration,
          action: action || "Вхід на сайт",
        },
      ],
    };

    journeys.unshift(newJourney);

    if (journeys.length > 250) {
      journeys.pop();
    }

    saveStoredJourneys(journeys);

    return NextResponse.json({ success: true, created: true, sessionId: newJourney.id });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("filter") || "all";
  const search = (searchParams.get("q") || "").toLowerCase().trim();

  const allJourneys = getStoredJourneys();

  // Automatic non-blocking self-healing: if any stored public sessions lack ISP or accurate city, enrich in background
  const hasUnenrichedPublicSessions = allJourneys.some(
    (j) => j.ip && !isPrivateOrLocalIp(j.ip) && (!j.isp || !j.city || j.city === "Unknown City" || j.city.includes(" / "))
  );
  if (hasUnenrichedPublicSessions) {
    backfillGeoForJourneys(allJourneys)
      .then((res) => {
        if (res.updatedCount > 0) {
          saveStoredJourneys(allJourneys);
        }
      })
      .catch(() => {});
  }

  let results = [...allJourneys];

  // Filtering
  if (filter === "external") {
    results = results.filter((item) => !item.isAdminDevice);
  } else if (filter === "corporate") {
    results = results.filter((item) => item.networkType === "corporate" && !item.isAdminDevice);
  } else if (filter === "admin") {
    results = results.filter((item) => item.isAdminDevice);
  } else if (filter === "redirected") {
    results = results.filter((item) => Boolean(item.redirectTriggered));
  } else if (filter === "converted") {
    results = results.filter((item) => item.converted);
  } else if (filter === "mobile") {
    results = results.filter((item) => item.deviceType === "mobile" || item.deviceType === "tablet");
  } else if (filter === "desktop") {
    results = results.filter((item) => item.deviceType === "desktop");
  } else if (filter === "bots") {
    results = results.filter((item) => Boolean(item.system?.isBotOrHeadless));
  }

  // Keyword search
  if (search) {
    results = results.filter((j) => {
      const matchSessionId = (j.id || "").toLowerCase().includes(search);
      const matchVisitorId = (j.visitorId || "").toLowerCase().includes(search);
      const matchIp = (j.ip || "").toLowerCase().includes(search);
      const matchCountry = (j.country || "").toLowerCase().includes(search);
      const matchCity = (j.city || "").toLowerCase().includes(search);
      const matchIsp = (j.isp || "").toLowerCase().includes(search);
      const matchOrg = (j.org || "").toLowerCase().includes(search);
      const matchNetworkType = (j.networkType || "").toLowerCase().includes(search);
      const matchPath = (j.currentPath || j.entryPath || "").toLowerCase().includes(search);
      const matchOs = (j.system?.os || j.os || "").toLowerCase().includes(search);
      const matchBrowser = (j.system?.browser || j.browser || "").toLowerCase().includes(search);
      const matchGpu = (j.hardware?.gpuRenderer || "").toLowerCase().includes(search);
      const matchReferrer = (j.marketing?.referrerDomain || j.referrer || "").toLowerCase().includes(search);
      const matchUtm = (j.marketing?.utmCampaign || "").toLowerCase().includes(search);
      const matchStartedAt = (j.startedAt || "").toLowerCase().includes(search);
      const matchLastActiveAt = (j.lastActiveAt || "").toLowerCase().includes(search);

      return (
        matchSessionId ||
        matchVisitorId ||
        matchIp ||
        matchCountry ||
        matchCity ||
        matchIsp ||
        matchOrg ||
        matchNetworkType ||
        matchPath ||
        matchOs ||
        matchBrowser ||
        matchGpu ||
        matchReferrer ||
        matchUtm ||
        matchStartedAt ||
        matchLastActiveAt
      );
    });
  }

  // Sort descending by latest active time so freshest sessions appear first
  results.sort((a, b) => {
    const timeA = parseTelemetryTimestamp(a.lastActiveAt || a.startedAt);
    const timeB = parseTelemetryTimestamp(b.lastActiveAt || b.startedAt);
    return timeB - timeA;
  });

  // Statistics calculation on all stored journeys
  const externalCount = allJourneys.filter((item) => !item.isAdminDevice).length;
  const corporateCount = allJourneys.filter((item) => item.networkType === "corporate" && !item.isAdminDevice).length;
  const adminCount = allJourneys.filter((item) => item.isAdminDevice).length;
  const redirectedCount = allJourneys.filter((item) => Boolean(item.redirectTriggered)).length;
  const convertedCount = allJourneys.filter((item) => item.converted).length;
  const mobileCount = allJourneys.filter((item) => item.deviceType === "mobile" || item.deviceType === "tablet").length;
  const desktopCount = allJourneys.filter((item) => item.deviceType === "desktop").length;
  const botsCount = allJourneys.filter((item) => Boolean(item.system?.isBotOrHeadless)).length;

  // Breakdown aggregations
  const countryCounts: Record<string, number> = {};
  const browserCounts: Record<string, number> = {};
  const osCounts: Record<string, number> = {};

  for (const item of allJourneys) {
    const c = item.country || "Unknown";
    countryCounts[c] = (countryCounts[c] || 0) + 1;
    const b = item.system?.browser || item.browser || "Other";
    browserCounts[b] = (browserCounts[b] || 0) + 1;
    const o = item.system?.os || item.os || "Other";
    osCounts[o] = (osCounts[o] || 0) + 1;
  }

  const topCountries = Object.entries(countryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([country, count]) => ({ country, count }));

  const topBrowsers = Object.entries(browserCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([browser, count]) => ({ browser, count }));

  const topOs = Object.entries(osCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([os, count]) => ({ os, count }));

  return NextResponse.json({
    success: true,
    journeys: results,
    stats: {
      total: allJourneys.length,
      external: externalCount,
      corporate: corporateCount,
      admin: adminCount,
      redirected: redirectedCount,
      converted: convertedCount,
      mobile: mobileCount,
      desktop: desktopCount,
      bots: botsCount,
      topCountries,
      topBrowsers,
      topOs,
    },
  });
}
