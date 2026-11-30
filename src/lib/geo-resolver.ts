// Server-side IP Geolocation Resolver
// Multi-provider cascade with LRU in-memory cache, strict timeout protection, and zero runtime dependencies

import {
  type ResolvedGeoLocation,
  type GeoEnrichableJourney,
  type IpWhoIsResponse,
  type IpApiResponse,
  type NetworkClassification,
  isPrivateOrLocalIp,
  formatCountryWithFlag,
} from "./geo-contract";

interface CacheEntry {
  data: ResolvedGeoLocation;
  expiresAt: number;
}

const geoCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_CACHE_SIZE = 1000;
const LOOKUP_TIMEOUT_MS = 1200; // 1.2s timeout to ensure zero delay on visitor tracking

/**
 * Extracts the real client IP address from request headers or remote socket.
 */
export function extractClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  const realIp = req.headers.get("x-real-ip");
  const forwarded = req.headers.get("x-forwarded-for");
  const vercelForwarded = req.headers.get("x-vercel-forwarded-for");

  const rawIp =
    cfIp ||
    (forwarded ? forwarded.split(",")[0].trim() : vercelForwarded?.split(",")[0].trim()) ||
    realIp ||
    "127.0.0.1";

  // Clean IPv6 brackets or port if attached (e.g. 1.2.3.4:5678)
  if (rawIp.includes(":") && !rawIp.includes("::") && rawIp.includes(".")) {
    return rawIp.split(":")[0];
  }

  return rawIp.trim();
}

/**
 * Resolves geolocation using Edge Headers (Vercel / Cloudflare).
 */
function resolveEdgeHeaderLocation(
  req: Request,
  ip: string
): ResolvedGeoLocation | null {
  const headerCountry = (
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cf-ipcountry") ||
    ""
  ).toUpperCase();
  const headerCity =
    req.headers.get("x-vercel-ip-city") || req.headers.get("cf-ipcity") || "";
  const headerRegion =
    req.headers.get("x-vercel-ip-country-region") || req.headers.get("cf-region") || "";

  if (!headerCountry) return null;

  return {
    ip,
    country: formatCountryWithFlag(headerCountry, headerCountry),
    countryCode: headerCountry,
    city: headerCity ? decodeURIComponent(headerCity) : "Unknown City",
    region: headerRegion ? decodeURIComponent(headerRegion) : "",
  };
}

/**
 * Heuristics fallback using browser timezone and accept-language headers.
 */
function resolveHeuristicLocation(
  ip: string,
  systemTimezone?: string,
  acceptLanguage?: string
): ResolvedGeoLocation {
  const tz = (systemTimezone || "").toLowerCase();
  const lang = (acceptLanguage || "").toLowerCase();

  if (tz.includes("warsaw") || lang.startsWith("pl")) {
    return { ip, country: "Poland 🇵🇱", countryCode: "PL", city: "Warsaw", region: "Mazovia" };
  }
  if (tz.includes("kyiv") || lang.startsWith("uk")) {
    return { ip, country: "Ukraine 🇺🇦", countryCode: "UA", city: "Kyiv", region: "Kyiv City" };
  }
  if (tz.includes("berlin") || lang.startsWith("de")) {
    return { ip, country: "Germany 🇩🇪", countryCode: "DE", city: "Berlin", region: "Berlin" };
  }
  if (tz.includes("london") || lang.includes("en-gb")) {
    return { ip, country: "United Kingdom 🇬🇧", countryCode: "GB", city: "London", region: "England" };
  }
  if (tz.includes("new_york") || tz.includes("los_angeles") || lang.includes("en-us")) {
    return { ip, country: "United States 🇺🇸", countryCode: "US", city: "United States", region: "" };
  }

  return { ip, country: "Global (EN) 🌐", countryCode: "GLOBAL", city: "Unknown City", region: "" };
}

/**
 * Classifies network into Corporate, Residential or Datacenter (crawlers/bots).
 */
export function classifyNetworkType(isp?: string, org?: string): NetworkClassification {
  const text = `${isp || ""} ${org || ""}`.toLowerCase().trim();
  if (!text) return "unknown";

  // 1. Datacenters / Cloud Providers (crawlers, bots, server farms)
  const dcKeywords = [
    "amazon", "aws", "google cloud", "google llc", "microsoft azure", "azure",
    "digitalocean", "hetzner", "ovh", "linode", "vultr", "oracle cloud",
    "cloudflare", "fastly", "akamai", "leaseweb", "choopa", "datacamp",
    "hostinger", "contabo", "m247", "iptransit", "colocrossing"
  ];
  if (dcKeywords.some((kw) => text.includes(kw))) {
    return "datacenter";
  }

  // 2. Residential / Consumer ISPs (Cable, Fiber, Mobile)
  const resKeywords = [
    "telekom", "orange", "play", "p4 sp", "t-mobile", "vectra", "upc", "netia",
    "polkomtel", "plus", "kyivstar", "vodafone", "lifecell", "comcast", "charter",
    "at&t", "verizon", "cox", "spectrum", "virgin media", "bt group",
    "movistar", "telefonica", "free sas", "bouygues", "sfr", "tele2", "telia",
    "multimedia polska", "toya", "inea"
  ];
  if (resKeywords.some((kw) => text.includes(kw))) {
    return "residential";
  }

  // 3. Corporate / Enterprise / Academic / Factory
  return "corporate";
}

/**
 * Queries primary external IP provider: ipwho.is (HTTPS, free, rich ISP & coordinates).
 */
async function queryIpWhoIs(ip: string): Promise<ResolvedGeoLocation | null> {
  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!res.ok) return null;
    const data = (await res.json()) as IpWhoIsResponse;
    if (data.success === false || !data.country_code) return null;

    const countryCode = (data.country_code || "").toUpperCase();
    const isp = data.connection?.isp || undefined;
    const org = data.connection?.org || undefined;
    return {
      ip,
      country: formatCountryWithFlag(data.country || countryCode, countryCode),
      countryCode,
      city: data.city || "Unknown City",
      region: data.region || "",
      postal: data.postal || undefined,
      latitude: typeof data.latitude === "number" ? data.latitude : undefined,
      longitude: typeof data.longitude === "number" ? data.longitude : undefined,
      isp,
      org,
      timezone: data.timezone?.id || undefined,
      networkType: classifyNetworkType(isp, org),
    };
  } catch {
    return null;
  }
}

/**
 * Queries secondary external IP provider: ip-api.com (reliable fallback).
 */
async function queryIpApi(ip: string): Promise<ResolvedGeoLocation | null> {
  try {
    const fields = "status,message,country,countryCode,regionName,city,zip,lat,lon,timezone,isp,org";
    const res = await fetch(`http://ip-api.com/json/${encodeURIComponent(ip)}?fields=${fields}`, {
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!res.ok) return null;
    const data = (await res.json()) as IpApiResponse;
    if (data.status !== "success" || !data.countryCode) return null;

    const countryCode = data.countryCode.toUpperCase();
    const isp = data.isp || undefined;
    const org = data.org || undefined;
    return {
      ip,
      country: formatCountryWithFlag(data.country || countryCode, countryCode),
      countryCode,
      city: data.city || "Unknown City",
      region: data.regionName || "",
      postal: data.zip || undefined,
      latitude: typeof data.lat === "number" ? data.lat : undefined,
      longitude: typeof data.lon === "number" ? data.lon : undefined,
      isp,
      org,
      timezone: data.timezone || undefined,
      networkType: classifyNetworkType(isp, org),
    };
  } catch {
    return null;
  }
}

/**
 * Direct IP address resolution without a Request object (used for backfill & historical sessions).
 */
export async function resolveIpLocationAsync(
  ip: string,
  fallbackTimezone?: string,
  fallbackLang?: string
): Promise<ResolvedGeoLocation> {
  const cleanIp = ip.trim();
  const now = Date.now();

  // 1. Check in-memory cache
  const cached = geoCache.get(cleanIp);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  // 2. Private or local IPs
  if (isPrivateOrLocalIp(cleanIp)) {
    return resolveHeuristicLocation(cleanIp, fallbackTimezone, fallbackLang);
  }

  // 3. Primary provider lookup (ipwho.is)
  const primaryResult = await queryIpWhoIs(cleanIp);
  if (primaryResult) {
    saveToGeoCache(cleanIp, primaryResult);
    return primaryResult;
  }

  // 4. Secondary provider lookup (ip-api.com)
  const secondaryResult = await queryIpApi(cleanIp);
  if (secondaryResult) {
    saveToGeoCache(cleanIp, secondaryResult);
    return secondaryResult;
  }

  // 5. Final heuristic fallback
  return resolveHeuristicLocation(cleanIp, fallbackTimezone, fallbackLang);
}

/**
 * Main entry point: Asynchronously resolves complete and accurate location for a visitor.
 * Checks LRU memory cache first, then executes external lookup with fallback cascade.
 */
export async function resolveClientLocationAsync(
  req: Request,
  systemTimezone?: string,
  acceptLanguage?: string
): Promise<ResolvedGeoLocation> {
  const ip = extractClientIp(req);

  // If private or local, check edge headers first
  if (isPrivateOrLocalIp(ip)) {
    const edge = resolveEdgeHeaderLocation(req, ip);
    if (edge) return edge;
    return resolveHeuristicLocation(ip, systemTimezone, acceptLanguage);
  }

  return resolveIpLocationAsync(ip, systemTimezone, acceptLanguage);
}

/**
 * Iterates through historical journeys and retroactively enriches all sessions
 * that have a public IP address but are missing accurate geolocation, ISP or coordinates.
 */
export async function backfillGeoForJourneys<T extends GeoEnrichableJourney>(
  journeys: T[]
): Promise<{ updatedCount: number; journeys: T[] }> {
  let updatedCount = 0;

  for (const j of journeys) {
    if (!j.ip || isPrivateOrLocalIp(j.ip)) continue;

    // Check if journey needs enrichment
    const needsGeo =
      !j.isp ||
      !j.city ||
      j.city === "Unknown City" ||
      j.city.includes(" / ") ||
      j.latitude === undefined ||
      !j.countryCode ||
      j.countryCode === "GLOBAL";

    if (!needsGeo) continue;

    try {
      const geo = await resolveIpLocationAsync(j.ip, j.timezone);
      if (geo && geo.countryCode && geo.countryCode !== "GLOBAL") {
        j.country = geo.country;
        j.countryCode = geo.countryCode;
        if (geo.city && geo.city !== "Unknown City") {
          j.city = geo.city;
        }
        if (geo.region) j.region = geo.region;
        if (geo.postal) j.postal = geo.postal;
        if (geo.latitude !== undefined) j.latitude = geo.latitude;
        if (geo.longitude !== undefined) j.longitude = geo.longitude;
        if (geo.isp) j.isp = geo.isp;
        if (geo.org) j.org = geo.org;
        if (geo.networkType) j.networkType = geo.networkType;
        if (!j.timezone && geo.timezone) j.timezone = geo.timezone;
        updatedCount++;
      }
    } catch {
      // safe non-blocking continuation
    }
  }

  return { updatedCount, journeys };
}

function saveToGeoCache(ip: string, data: ResolvedGeoLocation): void {
  if (geoCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = geoCache.keys().next().value;
    if (oldestKey) geoCache.delete(oldestKey);
  }
  geoCache.set(ip, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}
