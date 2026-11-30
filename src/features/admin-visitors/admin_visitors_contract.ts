import type { VisitorJourney, JourneyStep } from "@/app/api/visitors/route";

export type { VisitorJourney, JourneyStep };

export type JourneyFilterType =
  | "all"
  | "external"
  | "corporate"
  | "redirected"
  | "converted"
  | "admin"
  | "mobile"
  | "desktop"
  | "bots";

export interface JourneyStatsCountry {
  country: string;
  count: number;
}

export interface JourneyStatsBrowser {
  browser: string;
  count: number;
}

export interface JourneyStatsOs {
  os: string;
  count: number;
}

export interface JourneyStats {
  total: number;
  external: number;
  corporate?: number;
  admin: number;
  redirected: number;
  converted: number;
  mobile?: number;
  desktop?: number;
  bots?: number;
  topCountries?: JourneyStatsCountry[];
  topBrowsers?: JourneyStatsBrowser[];
  topOs?: JourneyStatsOs[];
}

export interface JourneyFilterOption {
  id: JourneyFilterType;
  label: string;
  emoji?: string;
  badgeKey?: keyof JourneyStats;
}

export const JOURNEY_FILTER_OPTIONS: readonly JourneyFilterOption[] = [
  { id: "external", label: "Лише гості", badgeKey: "external" },
  { id: "corporate", label: "🏢 Корпоративні", badgeKey: "corporate" },
  { id: "converted", label: "З діями CV/контакти", badgeKey: "converted" },
  { id: "redirected", label: "Перенаправлені ⚡", badgeKey: "redirected" },
  { id: "desktop", label: "💻 Десктоп", badgeKey: "desktop" },
  { id: "mobile", label: "📱 Мобільні", badgeKey: "mobile" },
  { id: "bots", label: "🤖 Боти", badgeKey: "bots" },
  { id: "admin", label: "Адмін", badgeKey: "admin" },
  { id: "all", label: "Всі", badgeKey: "total" },
] as const;

export interface VisitorExportPayload {
  exportedAt: string;
  stats: JourneyStats;
  visitorsCount: number;
  journeys: VisitorJourney[];
}

export interface AdminVisitorCardProps {
  journey: VisitorJourney;
  isExpanded: boolean;
  copiedIp: string | null;
  copiedUa: string | null;
  onToggleExpand: (id: string) => void;
  onToggleAdmin: (id: string) => Promise<void> | void;
  onDeleteJourney: (id: string) => Promise<void> | void;
  onCopyIp: (ip: string) => Promise<void> | void;
  onCopyUa: (ua: string) => Promise<void> | void;
}

export interface AdminVisitorsViewProps {
  journeys: VisitorJourney[];
  journeyStats: JourneyStats;
  isLoading?: boolean;
  isBackfillingGeo?: boolean;
  activeFilter?: JourneyFilterType;
  searchQuery?: string;
  onFilterChange?: (filter: JourneyFilterType) => void;
  onSearchChange?: (query: string) => void;
  onRefresh?: () => Promise<void> | void;
  onJourneysChange?: (journeys: VisitorJourney[], stats?: JourneyStats) => void;
  onDeleteJourney?: (id: string) => Promise<void> | void;
  onToggleSessionAdmin?: (id: string) => Promise<void> | void;
  onClearAllJourneys?: () => Promise<void> | void;
  onBackfillGeo?: () => Promise<void> | void;
}
