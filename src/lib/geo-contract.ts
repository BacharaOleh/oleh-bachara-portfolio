// Data contracts and structures for client IP Geolocation resolution
// Strictly typed, zero 'any', adhering to Clean Universal Architecture standards

export type NetworkClassification = "corporate" | "residential" | "datacenter" | "unknown";

export interface ResolvedGeoLocation {
  ip: string;
  country: string;
  countryCode: string;
  city: string;
  region: string;
  postal?: string;
  latitude?: number;
  longitude?: number;
  isp?: string;
  org?: string;
  timezone?: string;
  networkType?: NetworkClassification;
}

export interface GeoEnrichableJourney {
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
  timezone?: string;
  networkType?: NetworkClassification;
}

export interface IpWhoIsResponse {
  ip?: string;
  success?: boolean;
  message?: string;
  country?: string;
  country_code?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  postal?: string;
  timezone?: {
    id?: string;
    utc?: string;
  };
  connection?: {
    isp?: string;
    org?: string;
  };
}

export interface IpApiResponse {
  status?: "success" | "fail";
  message?: string;
  country?: string;
  countryCode?: string;
  regionName?: string;
  city?: string;
  zip?: string;
  lat?: number;
  lon?: number;
  timezone?: string;
  isp?: string;
  org?: string;
}

export const KNOWN_COUNTRY_FLAGS: Record<string, string> = {
  PL: "Poland 🇵🇱",
  UA: "Ukraine 🇺🇦",
  DE: "Germany 🇩🇪",
  US: "United States 🇺🇸",
  GB: "United Kingdom 🇬🇧",
  NL: "Netherlands 🇳🇱",
  FR: "France 🇫🇷",
  CZ: "Czech Republic 🇨🇿",
  SE: "Sweden 🇸🇪",
  CH: "Switzerland 🇨🇭",
  CA: "Canada 🇨🇦",
  ES: "Spain 🇪🇸",
  IT: "Italy 🇮🇹",
  AT: "Austria 🇦🇹",
  NO: "Norway 🇳🇴",
  DK: "Denmark 🇩🇰",
  FI: "Finland 🇫🇮",
  IE: "Ireland 🇮🇪",
  BE: "Belgium 🇧🇪",
  IL: "Israel 🇮🇱",
  JP: "Japan 🇯🇵",
  KR: "South Korea 🇰🇷",
  SG: "Singapore 🇸🇬",
  EE: "Estonia 🇪🇪",
  LV: "Latvia 🇱🇻",
  LT: "Lithuania 🇱🇹",
  RO: "Romania 🇷🇴",
  SK: "Slovakia 🇸🇰",
};

/**
 * Checks whether an IP address is a private, loopback, or non-routable address.
 */
export function isPrivateOrLocalIp(ip: string): boolean {
  if (!ip || ip === "127.0.0.1" || ip === "::1" || ip === "localhost") {
    return true;
  }
  if (ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("169.254.")) {
    return true;
  }
  // Check 172.16.0.0 - 172.31.255.255
  if (/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(ip)) {
    return true;
  }
  if (ip.startsWith("fc00:") || ip.startsWith("fe80:")) {
    return true;
  }
  return false;
}

/**
 * Derives a country string with flag emoji from ISO country code.
 */
export function formatCountryWithFlag(countryName: string, countryCode: string): string {
  const upperCode = countryCode.toUpperCase().trim();
  if (KNOWN_COUNTRY_FLAGS[upperCode]) {
    return KNOWN_COUNTRY_FLAGS[upperCode];
  }

  if (upperCode.length === 2 && /^[A-Z]{2}$/.test(upperCode)) {
    const flagEmoji = String.fromCodePoint(
      127397 + upperCode.charCodeAt(0),
      127397 + upperCode.charCodeAt(1)
    );
    const cleanName = countryName.trim() || upperCode;
    return `${cleanName} ${flagEmoji}`;
  }

  return countryName.trim() || "Global 🌐";
}
