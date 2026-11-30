/**
 * Unified date, timestamp and duration utilities.
 * Timezone-aware engine anchored to Europe/Warsaw (UTC+2 CEST / UTC+1 CET)
 * to guarantee deterministic timestamps across UTC server environments, Docker containers and browsers.
 */

export const DEFAULT_TIMEZONE = "Europe/Warsaw";

const pad = (n: number): string => n.toString().padStart(2, "0");

/**
 * Returns a standardized local timestamp in "YYYY-MM-DD HH:mm:ss" format.
 * Deterministic, timezone-aware (Europe/Warsaw by default), preventing 2-hour UTC offsets on cloud servers.
 */
export function formatIsoTimestamp(date: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const get = (type: string): string => parts.find((p) => p.type === type)?.value || "00";
    return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}:${get("second")}`;
  } catch {
    // Resilient fallback if timezone is unsupported
    const y = date.getFullYear();
    const m = pad(date.getMonth() + 1);
    const d = pad(date.getDate());
    const hh = pad(date.getHours());
    const mm = pad(date.getMinutes());
    const ss = pad(date.getSeconds());
    return `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
  }
}

/**
 * Returns a standardized calendar date in "YYYY-MM-DD" format in the target timezone.
 * Prevents date rollback on UTC servers near midnight.
 */
export function formatDateOnly(date: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const get = (type: string): string => parts.find((p) => p.type === type)?.value || "00";
    return `${get("year")}-${get("month")}-${get("day")}`;
  } catch {
    const y = date.getFullYear();
    const m = pad(date.getMonth() + 1);
    const d = pad(date.getDate());
    return `${y}-${m}-${d}`;
  }
}

/**
 * Safely parses any telemetry timestamp string into epoch milliseconds.
 * Supports:
 * - "YYYY-MM-DD HH:mm:ss" / "YYYY-MM-DD HH:mm"
 * - ISO-8601 strings ("2026-09-29T10:48:00.000Z")
 * - 12-hour AM/PM formats ("2026-09-29 10:48 AM")
 * - European dot formats ("28.09.2026 14:15")
 * - Epoch strings ("1790671680000")
 * 
 * Accurately interprets naive timestamps in Europe/Warsaw timezone.
 * Guaranteed never to return NaN. Returns 0 if unparseable.
 */
export function parseTelemetryTimestamp(raw?: string | null, timeZone: string = DEFAULT_TIMEZONE): number {
  if (!raw) return 0;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "—") return 0;

  // Epoch millisecond string
  if (/^\d{12,14}$/.test(trimmed)) {
    const epoch = parseInt(trimmed, 10);
    return isNaN(epoch) ? 0 : epoch;
  }

  // European dot format: DD.MM.YYYY [HH:mm[:ss]]
  let normalized = trimmed;
  if (/^\d{1,2}\.\d{1,2}\.\d{4}/.test(trimmed)) {
    const [datePart, ...timeParts] = trimmed.split(" ");
    const [d, m, y] = datePart.split(".");
    normalized = `${y}-${pad(parseInt(m, 10))}-${pad(parseInt(d, 10))} ${timeParts.join(" ")}`.trim();
  }

  // Explicit timezone indicator (Z or offset like +02:00)
  if (/[zZ]|[+-]\d{2}(:?\d{2})?$/.test(normalized)) {
    const ts = new Date(normalized).getTime();
    if (!isNaN(ts)) return ts;
  }

  // Naive date-time string: resolve offset for target timezone (Europe/Warsaw)
  try {
    const naiveUtc = new Date(normalized.replace(" ", "T") + "Z");
    if (!isNaN(naiveUtc.getTime())) {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone,
        timeZoneName: "shortOffset",
      }).formatToParts(naiveUtc);
      const tzPart = parts.find((p) => p.type === "timeZoneName")?.value || "GMT+2";
      const match = tzPart.match(/GMT([+-]\d+)/);
      const offsetHours = match ? parseInt(match[1], 10) : 2;
      const offsetStr = `${offsetHours >= 0 ? "+" : "-"}${pad(Math.abs(offsetHours))}:00`;
      const withTz = `${normalized.replace(" ", "T")}${offsetStr}`;
      const ts = new Date(withTz).getTime();
      if (!isNaN(ts)) return ts;
    }
  } catch {
    // Fallback to direct parsing
  }

  const direct = new Date(normalized).getTime();
  return isNaN(direct) ? 0 : direct;
}

/**
 * Formats a raw timestamp for admin UI display in Europe/Warsaw timezone.
 * Resolves missing calendar dates using fallback identifier epochs.
 */
export function formatTelemetryTimestamp(
  rawTimestamp?: string,
  fallbackId?: string,
  timeZone: string = DEFAULT_TIMEZONE
): string {
  if (!rawTimestamp || rawTimestamp === "—") return "—";

  const trimmed = rawTimestamp.trim();

  // Handle ISO string format with T or explicit timezone (e.g. 2026-09-28T14:15:30.000Z)
  if (trimmed.includes("T") || trimmed.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(trimmed)) {
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) {
      return formatIsoTimestamp(parsed, timeZone);
    }
  }

  // European dot format: convert to standard YYYY-MM-DD HH:mm:ss
  if (/^\d{1,2}\.\d{1,2}\.\d{4}/.test(trimmed)) {
    const [datePart, ...timeParts] = trimmed.split(" ");
    const [d, m, y] = datePart.split(".");
    return `${y}-${pad(parseInt(m, 10))}-${pad(parseInt(d, 10))} ${timeParts.join(" ")}`.trim();
  }

  // Epoch millisecond string (12-14 digits)
  if (/^\d{12,14}$/.test(trimmed)) {
    const epoch = parseInt(trimmed, 10);
    if (!isNaN(epoch) && epoch > 0) {
      return formatIsoTimestamp(new Date(epoch), timeZone);
    }
  }

  // If already formatted with year/month/day separator (e.g. "2026-09-28 10:48:30")
  if (trimmed.includes("-")) {
    return trimmed;
  }

  // If it only contains time (e.g. "10:16 AM", "10:16")
  let datePart = "";
  if (fallbackId && fallbackId.includes("-")) {
    const parts = fallbackId.split("-");
    if (parts[1]) {
      const ts = parseInt(parts[1], 36);
      if (!isNaN(ts) && ts > 1500000000000 && ts < 3000000000000) {
        datePart = formatDateOnly(new Date(ts), timeZone);
      }
    }
  }

  if (!datePart) {
    datePart = formatDateOnly(new Date(), timeZone);
  }

  return `${datePart} ${trimmed}`;
}

/**
 * Formats duration in seconds into human-readable Ukrainian format.
 * Accurately represents seconds, minutes, hours, and days.
 */
export function formatDuration(totalSeconds?: number): string {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (sec < 60) {
    return `${sec} сек`;
  }
  const minutes = Math.floor(sec / 60);
  const remainingSec = sec % 60;
  if (minutes < 60) {
    return remainingSec > 0 ? `${minutes} хв ${remainingSec} сек` : `${minutes} хв`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMin = minutes % 60;
  if (hours < 24) {
    return remainingMin > 0 ? `${hours} год ${remainingMin} хв` : `${hours} год`;
  }
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return remainingHours > 0 ? `${days} дн ${remainingHours} год` : `${days} дн`;
}
