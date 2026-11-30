import { formatTelemetryTimestamp, formatDuration } from "@/lib/date-formatter";
import type {
  VisitorJourney,
  JourneyFilterType,
  JourneyStats,
  JourneyStatsCountry,
  JourneyStatsBrowser,
  JourneyStatsOs,
} from "./admin_visitors_contract";

export function filterJourneys(
  journeys: readonly VisitorJourney[],
  filter: JourneyFilterType,
  searchQuery: string
): VisitorJourney[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return journeys.filter((journey) => {
    if (filter === "external" && journey.isAdminDevice) return false;
    if (filter === "admin" && !journey.isAdminDevice) return false;
    if (filter === "corporate" && journey.networkType !== "corporate") return false;
    if (filter === "converted" && !journey.converted) return false;
    if (filter === "redirected" && !journey.redirectTriggered) return false;
    if (filter === "desktop" && journey.deviceType !== "desktop") return false;
    if (filter === "mobile" && journey.deviceType !== "mobile" && journey.deviceType !== "tablet") return false;
    if (filter === "bots" && !journey.system?.isBotOrHeadless && journey.networkType !== "datacenter") return false;

    if (!normalizedQuery) return true;

    const haystack = [
      journey.id,
      journey.visitorId,
      journey.ip,
      journey.city,
      journey.country,
      journey.isp,
      journey.org,
      journey.browser,
      journey.system?.browser,
      journey.os,
      journey.system?.os,
      journey.deviceType,
      journey.targetLabel,
      journey.entryPath,
      journey.currentPath,
      journey.marketing?.utmCampaign,
    ]
      .filter((v): v is string => Boolean(v))
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function computeJourneyStats(journeys: readonly VisitorJourney[]): JourneyStats {
  const stats: JourneyStats = {
    total: journeys.length,
    external: 0,
    corporate: 0,
    admin: 0,
    redirected: 0,
    converted: 0,
    mobile: 0,
    desktop: 0,
    bots: 0,
    topCountries: [],
    topBrowsers: [],
    topOs: [],
  };

  const countriesCount: Record<string, number> = {};
  const browsersCount: Record<string, number> = {};
  const osCount: Record<string, number> = {};

  for (const j of journeys) {
    if (j.isAdminDevice) {
      stats.admin += 1;
    } else {
      stats.external += 1;
    }

    if (j.networkType === "corporate") stats.corporate = (stats.corporate || 0) + 1;
    if (j.converted) stats.converted += 1;
    if (j.redirectTriggered) stats.redirected += 1;

    if (j.deviceType === "desktop") {
      stats.desktop = (stats.desktop || 0) + 1;
    } else {
      stats.mobile = (stats.mobile || 0) + 1;
    }

    if (j.system?.isBotOrHeadless || j.networkType === "datacenter") {
      stats.bots = (stats.bots || 0) + 1;
    }

    if (j.country) countriesCount[j.country] = (countriesCount[j.country] || 0) + 1;
    const browser = j.system?.browser || j.browser || "Unknown";
    browsersCount[browser] = (browsersCount[browser] || 0) + 1;
    const os = j.system?.os || j.os || "Unknown";
    osCount[os] = (osCount[os] || 0) + 1;
  }

  const toSortedTopList = (dict: Record<string, number>): Array<{ name: string; count: number }> =>
    Object.entries(dict)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

  stats.topCountries = toSortedTopList(countriesCount).map(
    (c): JourneyStatsCountry => ({ country: c.name, count: c.count })
  );
  stats.topBrowsers = toSortedTopList(browsersCount).map(
    (b): JourneyStatsBrowser => ({ browser: b.name, count: b.count })
  );
  stats.topOs = toSortedTopList(osCount).map(
    (o): JourneyStatsOs => ({ os: o.name, count: o.count })
  );

  return stats;
}

export function generateVisitorsCsv(journeys: readonly VisitorJourney[]): string {
  if (journeys.length === 0) return "";

  const headers = [
    "Session ID",
    "Visitor ID",
    "Started At",
    "Last Active At",
    "Duration (s)",
    "Duration (Formatted)",
    "Role",
    "Country",
    "City",
    "Network Type",
    "ISP",
    "IP",
    "Device",
    "OS",
    "Browser",
    "GPU",
    "Network",
    "Referrer",
    "Steps Count",
    "Converted",
  ];

  const sanitizeCell = (value: unknown): string => {
    const str = String(value ?? "")
      .replace(/\r\n|\r|\n/g, " ")
      .replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = journeys.map((j) => [
    sanitizeCell(j.id),
    sanitizeCell(j.visitorId),
    sanitizeCell(formatTelemetryTimestamp(j.startedAt, j.id)),
    sanitizeCell(formatTelemetryTimestamp(j.lastActiveAt, j.id)),
    j.totalDurationSec,
    sanitizeCell(formatDuration(j.totalDurationSec)),
    j.isAdminDevice ? "Admin" : "Guest",
    sanitizeCell(j.country),
    sanitizeCell(j.city),
    sanitizeCell(j.networkType || "unknown"),
    sanitizeCell(j.isp || j.org),
    sanitizeCell(j.ip),
    sanitizeCell(j.deviceType),
    sanitizeCell(j.system?.os || j.os),
    sanitizeCell(j.system?.browser || j.browser),
    sanitizeCell(j.hardware?.gpuRenderer),
    sanitizeCell(j.network?.effectiveType),
    sanitizeCell(j.marketing?.referrerDomain || j.referrer),
    j.steps?.length || 0,
    j.converted ? "Yes" : "No",
  ]);

  return "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export function generateVisitorsJsonPayload(
  journeys: readonly VisitorJourney[],
  stats: JourneyStats
): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    stats,
    visitorsCount: journeys.length,
    journeys,
  };
  return JSON.stringify(payload, null, 2);
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "-9999px";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand("copy");
    document.body.removeChild(textArea);
    return successful;
  } catch {
    return false;
  }
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function fetchJourneysApi(
  filter: JourneyFilterType = "external",
  searchQuery = ""
): Promise<{ journeys: VisitorJourney[]; stats: JourneyStats }> {
  const q = encodeURIComponent(searchQuery.trim());
  const res = await fetch(`/api/visitors?filter=${filter}${q ? `&q=${q}` : ""}`);
  if (!res.ok) throw new Error("Failed to fetch visitor journeys");
  const data = (await res.json()) as { journeys?: VisitorJourney[]; stats?: JourneyStats };
  return {
    journeys: data.journeys || [],
    stats: data.stats || computeJourneyStats(data.journeys || []),
  };
}

export async function deleteJourneyApi(id: string): Promise<boolean> {
  const res = await fetch("/api/visitors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "delete_journey", id }),
  });
  return res.ok;
}

export async function toggleSessionAdminApi(id: string): Promise<boolean> {
  const res = await fetch("/api/visitors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "toggle_admin_session", id }),
  });
  return res.ok;
}

export async function clearAllJourneysApi(): Promise<boolean> {
  const res = await fetch("/api/visitors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "clear_all" }),
  });
  return res.ok;
}

export async function backfillGeoApi(): Promise<{
  success: boolean;
  updatedCount?: number;
  journeys?: VisitorJourney[];
}> {
  const res = await fetch("/api/visitors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "backfill_geo" }),
  });
  if (!res.ok) throw new Error("Failed to backfill geolocation");
  return (await res.json()) as { success: boolean; updatedCount?: number; journeys?: VisitorJourney[] };
}

export async function setSessionAdminApi(sessionId: string, isAdmin: boolean): Promise<boolean> {
  const res = await fetch("/api/visitors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "set_session_admin", sessionId, isAdmin }),
  });
  return res.ok;
}
