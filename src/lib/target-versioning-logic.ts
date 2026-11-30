import {
  CODE_PORTFOLIO_VERSIONS,
  type CodePortfolioVersion,
  type LeadTemperature,
  type TargetInviteLink,
} from "./target-versioning-contract";

const RESERVED_SEGMENTS = new Set<string>([
  "admin",
  "api",
  "cv",
  "mesh",
  "mesh-network",
  "projects",
  "in",
  "_next",
  "favicon.ico",
]);

/**
 * Converts a target label or company name into a clean, organic URL slug.
 */
export function sanitizeTargetSlug(raw: string): string {
  if (!raw || typeof raw !== "string") return "invite";

  const cleaned = raw
    .toLowerCase()
    .replace(/\.+/g, "-")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28)
    .replace(/-+$/g, "");

  if (!cleaned || RESERVED_SEGMENTS.has(cleaned)) {
    return `target-${Math.random().toString(36).slice(2, 6)}`;
  }

  return cleaned;
}

/**
 * Generates a short 4-character alphanumeric stealth code (e.g. "k8x2").
 */
export function generateStealthSlug(): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

/**
 * Ensures the desired slug is unique across existing target links.
 */
export function ensureUniqueSlug(
  desiredSlug: string,
  existingLinks: TargetInviteLink[]
): string {
  const base = sanitizeTargetSlug(desiredSlug);
  const taken = new Set(existingLinks.map((l) => l.slug.toLowerCase()));
  if (!taken.has(base)) {
    return base;
  }

  for (let i = 2; i <= 99; i++) {
    const candidate = `${base}-${i}`;
    if (!taken.has(candidate)) {
      return candidate;
    }
  }

  return `${base}-${generateStealthSlug()}`;
}

/**
 * Resolves a code-defined portfolio version ("v1", "v2", "v3", "v4"...) case-insensitively.
 */
export function resolveCodeVersion(versionId: string): CodePortfolioVersion | null {
  if (!versionId || typeof versionId !== "string") return null;
  const normalized = versionId.trim().toLowerCase();
  if (RESERVED_SEGMENTS.has(normalized)) return null;

  return (
    CODE_PORTFOLIO_VERSIONS.find((v) => v.id.toLowerCase() === normalized) ||
    null
  );
}

/**
 * Orders an array of project items according to `projectOrder`, keeping any unlisted items at the end.
 */
export function orderProjectsForVersion<T extends { id: string }>(
  projects: readonly T[],
  projectOrder: string[]
): T[] {
  if (!Array.isArray(projectOrder) || projectOrder.length === 0) {
    return [...projects];
  }

  const byId = new Map<string, T>();
  for (const proj of projects) {
    byId.set(proj.id, proj);
  }

  const ordered: T[] = [];
  const seen = new Set<string>();

  for (const id of projectOrder) {
    const item = byId.get(id);
    if (item && !seen.has(id)) {
      ordered.push(item);
      seen.add(id);
    }
  }

  for (const proj of projects) {
    if (!seen.has(proj.id)) {
      ordered.push(proj);
    }
  }

  return ordered;
}

/**
 * Computes lead temperature based on clicks, active duration, conversion, and step count.
 */
export function computeLeadTemperature(
  totalClicks: number,
  totalDurationSec: number,
  converted: boolean,
  stepsCount: number
): LeadTemperature {
  if (totalClicks <= 0 && stepsCount <= 0) {
    return "waiting";
  }
  if (converted || totalDurationSec >= 45 || stepsCount >= 3) {
    return "hot";
  }
  return "viewed";
}

/**
 * Builds a clean organic target URL (e.g. "https://nekorom.eu/v1/siemens" or "https://nekorom.eu/in/siemens").
 */
export function buildOrganicTargetUrl(
  baseUrl: string,
  versionId: string,
  slug: string
): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const cleanSlug = sanitizeTargetSlug(slug);
  const cleanVersion = versionId.trim().toLowerCase();

  if (!cleanVersion || cleanVersion === "default") {
    return `${cleanBase}/in/${cleanSlug}`;
  }
  return `${cleanBase}/${cleanVersion}/${cleanSlug}`;
}

/**
 * Builds a ready-to-paste outreach message with the embedded organic target URL.
 */
export function buildPitchTemplate(
  linkUrl: string,
  versionId: string,
  lang: "en" | "pl",
  recipientName?: string
): string {
  const greetingEn = recipientName ? `Hi (${recipientName}),` : "Hi,";
  const greetingPl = recipientName ? `Dzień dobry (${recipientName}),` : "Dzień dobry,";

  if (lang === "pl") {
    if (versionId === "v1") {
      return `${greetingPl} przesyłam dedykowaną wersję mojego portfolio inżynierskiego (automatyka PLC Siemens S7 / Beckhoff, SCADA oraz optymalizacja linii +33% OEE): ${linkUrl}`;
    }
    if (versionId === "v2") {
      return `${greetingPl} przesyłam dedykowane portfolio pod kątem systemów wbudowanych (ESP32-C6 / STM32, FreeRTOS, sieci mesh <10ms i elektronika przemysłowa): ${linkUrl}`;
    }
    if (versionId === "v3") {
      return `${greetingPl} przesyłam portfolio z fokusem na systemy MES, Python FastAPI, cyfrowego bliźniaka 2D (React 19) i integrację OPC UA / MQTT: ${linkUrl}`;
    }
    return `${greetingPl} przesyłam moje portfolio inżynierskie R&D (automatyka przemysłowa, Embedded IoT oraz architektura MES): ${linkUrl}`;
  }

  if (versionId === "v1") {
    return `${greetingEn} sharing a tailored view of my engineering portfolio focused on PLC controls (IEC 61131-3 ST, Siemens S7 / Beckhoff), SCADA, and line commissioning (+33% OEE): ${linkUrl}`;
  }
  if (versionId === "v2") {
    return `${greetingEn} sharing a tailored view of my embedded & hardware portfolio (ESP32-C6 / STM32, FreeRTOS, <10ms wireless mesh & industrial fieldbuses): ${linkUrl}`;
  }
  if (versionId === "v3") {
    return `${greetingEn} sharing my portfolio focused on Industrial MES, Python FastAPI telemetry, OPC UA / MQTT, and React 19 2D shopfloor digital twins: ${linkUrl}`;
  }
  return `${greetingEn} sharing a tailored view of my R&D engineering portfolio (Controls, Embedded Systems & Industrial MES): ${linkUrl}`;
}
