"use client";

import { useState, useRef, useCallback } from "react";
import {
  Compass,
  Download,
  Globe,
  Trash2,
  RefreshCw,
  Target,
  Laptop,
  Smartphone,
  Search,
  X,
} from "lucide-react";
import {
  JOURNEY_FILTER_OPTIONS,
  type AdminVisitorsViewProps,
  type JourneyFilterType,
} from "./admin_visitors_contract";
import {
  generateVisitorsCsv,
  generateVisitorsJsonPayload,
  triggerFileDownload,
  copyTextSafely,
  deleteJourneyApi,
  toggleSessionAdminApi,
  clearAllJourneysApi,
  backfillGeoApi,
  fetchJourneysApi,
} from "./admin_visitors_logic";
import { AdminVisitorCardView } from "./admin_visitor_card_view";

export function AdminVisitorsView({
  journeys: propJourneys,
  journeyStats: propStats,
  isLoading: propIsLoading = false,
  isBackfillingGeo: propIsBackfilling = false,
  activeFilter: controlledFilter,
  searchQuery: controlledSearch,
  onFilterChange,
  onSearchChange,
  onRefresh,
  onJourneysChange,
  onDeleteJourney,
  onToggleSessionAdmin,
  onClearAllJourneys,
  onBackfillGeo,
}: AdminVisitorsViewProps) {
  const [internalFilter, setInternalFilter] = useState<JourneyFilterType>("external");
  const [internalSearch, setInternalSearch] = useState<string>("");
  const activeFilter = controlledFilter !== undefined ? controlledFilter : internalFilter;
  const searchQuery = controlledSearch !== undefined ? controlledSearch : internalSearch;

  const [expandedJourneys, setExpandedJourneys] = useState<Record<string, boolean>>({});
  const [copiedIp, setCopiedIp] = useState<string | null>(null);
  const [copiedUa, setCopiedUa] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(25);
  const [localIsRefreshing, setLocalIsRefreshing] = useState<boolean>(false);
  const [localIsBackfilling, setLocalIsBackfilling] = useState<boolean>(false);

  const searchTimer = useRef<NodeJS.Timeout | null>(null);

  const handleFilterSelect = useCallback(
    (filter: JourneyFilterType) => {
      setInternalFilter(filter);
      setVisibleCount(25);
      if (onFilterChange) onFilterChange(filter);
    },
    [onFilterChange]
  );

  const handleSearchInput = useCallback(
    (query: string) => {
      setInternalSearch(query);
      setVisibleCount(25);
      if (onSearchChange) {
        if (searchTimer.current) clearTimeout(searchTimer.current);
        searchTimer.current = setTimeout(() => {
          onSearchChange(query);
        }, 300);
      }
    },
    [onSearchChange]
  );

  const handleToggleExpand = useCallback((id: string) => {
    setExpandedJourneys((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleCopyIp = useCallback(async (ip: string) => {
    const success = await copyTextSafely(ip);
    if (!success) return;
    setCopiedIp(ip);
    setTimeout(() => setCopiedIp(null), 2000);
  }, []);

  const handleCopyUa = useCallback(async (ua: string) => {
    const success = await copyTextSafely(ua);
    if (!success) return;
    setCopiedUa(ua);
    setTimeout(() => setCopiedUa(null), 2000);
  }, []);

  const handleExportJson = useCallback(() => {
    const jsonStr = generateVisitorsJsonPayload(propJourneys, propStats);
    triggerFileDownload(`visitors-telemetry-${Date.now()}.json`, jsonStr, "application/json");
  }, [propJourneys, propStats]);

  const handleExportCsv = useCallback(() => {
    if (propJourneys.length === 0) {
      alert("Немає записів телеметрії для експорту в CSV.");
      return;
    }
    const csvContent = generateVisitorsCsv(propJourneys);
    triggerFileDownload(`visitors-telemetry-${Date.now()}.csv`, csvContent, "text/csv;charset=utf-8;");
  }, [propJourneys]);

  const handleRefreshData = useCallback(async () => {
    if (onRefresh) {
      await onRefresh();
      return;
    }
    setLocalIsRefreshing(true);
    try {
      const data = await fetchJourneysApi(activeFilter, searchQuery);
      if (onJourneysChange) onJourneysChange(data.journeys, data.stats);
    } catch {
      // offline fallback
    } finally {
      setLocalIsRefreshing(false);
    }
  }, [onRefresh, activeFilter, searchQuery, onJourneysChange]);

  const handleDeleteSession = useCallback(
    async (id: string) => {
      if (onDeleteJourney) {
        await onDeleteJourney(id);
        return;
      }
      if (!window.confirm("Ви дійсно бажаєте видалити цю сесію відвідувача з журналу?")) return;
      const nextJourneys = propJourneys.filter((j) => j.id !== id);
      if (onJourneysChange) onJourneysChange(nextJourneys);
      try {
        await deleteJourneyApi(id);
        handleRefreshData();
      } catch {
        // fallback
      }
    },
    [onDeleteJourney, propJourneys, onJourneysChange, handleRefreshData]
  );

  const handleToggleAdminStatus = useCallback(
    async (id: string) => {
      if (onToggleSessionAdmin) {
        await onToggleSessionAdmin(id);
        return;
      }
      const nextJourneys = propJourneys.map((j) =>
        j.id === id ? { ...j, isAdminDevice: !j.isAdminDevice } : j
      );
      if (onJourneysChange) onJourneysChange(nextJourneys);
      try {
        await toggleSessionAdminApi(id);
        handleRefreshData();
      } catch {
        // fallback
      }
    },
    [onToggleSessionAdmin, propJourneys, onJourneysChange, handleRefreshData]
  );

  const handleClearAll = useCallback(async () => {
    if (onClearAllJourneys) {
      await onClearAllJourneys();
      return;
    }
    if (!window.confirm("Ви дійсно бажаєте очистити всю телеметрію та історію сесій відвідувачів?")) return;
    if (onJourneysChange) onJourneysChange([], { ...propStats, total: 0, external: 0, admin: 0 });
    try {
      await clearAllJourneysApi();
      handleRefreshData();
    } catch {
      // fallback
    }
  }, [onClearAllJourneys, onJourneysChange, propStats, handleRefreshData]);

  const handleBackfill = useCallback(async () => {
    if (onBackfillGeo) {
      await onBackfillGeo();
      return;
    }
    setLocalIsBackfilling(true);
    try {
      const data = await backfillGeoApi();
      alert(`Геолокацію перевірено та оновлено! Збагачено сесій: ${data.updatedCount || 0}`);
      await handleRefreshData();
    } catch {
      alert("Помилка при оновленні геоданих");
    } finally {
      setLocalIsBackfilling(false);
    }
  }, [onBackfillGeo, handleRefreshData]);

  const isLoading = propIsLoading || localIsRefreshing;
  const isBackfilling = propIsBackfilling || localIsBackfilling;

  return (
    <div className="space-y-6">
      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#eeece5] tracking-tight flex items-center gap-2">
            <Compass className="text-[#c4a160]" size={20} />
            <span>Повна Телеметрія та Шляхи Відвідувачів (Visitor Telemetry)</span>
          </h2>
          <p className="text-xs text-[#a39c91] font-mono mt-0.5">
            Глибока діагностика апаратного забезпечення (GPU, CPU, RAM, батарея, Retina), мережі (RTT, Downlink), геолокації (IP, місто) та повний покроковий клікстрім
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleExportJson}
            className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs font-mono text-[#eeece5] transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            title="Завантажити зібрані дані телеметрії у форматі JSON"
          >
            <Download size={13} className="text-[#c4a160]" />
            <span>Експорт JSON</span>
          </button>

          <button
            onClick={handleExportCsv}
            disabled={propJourneys.length === 0}
            className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] disabled:opacity-40 disabled:cursor-not-allowed border border-white/10 text-xs font-mono text-[#eeece5] transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            title="Завантажити зібрані дані телеметрії у форматі CSV"
          >
            <Download size={13} className="text-cyan-400" />
            <span>Експорт CSV</span>
          </button>

          <button
            onClick={handleBackfill}
            disabled={isBackfilling || propJourneys.length === 0}
            className="px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 disabled:opacity-40 disabled:cursor-not-allowed border border-amber-500/30 text-amber-300 text-xs font-mono transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            title="Оновити та підтягнути точну геолокацію, ISP і координати для всіх сесій з IP"
          >
            <Globe size={13} className={isBackfilling ? "animate-spin text-amber-400" : "text-amber-400"} />
            <span>{isBackfilling ? "Резолвінг..." : "Підтягнути геодані"}</span>
          </button>

          <button
            onClick={handleClearAll}
            className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-mono transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            title="Очистити всю телеметрію та історію сесій"
          >
            <Trash2 size={13} />
            <span>Очистити</span>
          </button>

          <button
            onClick={handleRefreshData}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-[#c4a160] hover:bg-[#d6b578] disabled:opacity-50 text-[#11100e] text-xs font-mono font-semibold transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
            <span>{isLoading ? "Оновлення..." : "Оновити дані"}</span>
          </button>
        </div>
      </div>

      {/* Diagnostic KPI Metrics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#11100e] border border-white/10 space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#777168] flex items-center justify-between">
            <span>Трафік & Гості</span>
            <Globe size={13} className="text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#eeece5]">
            {propStats.external} <span className="text-xs text-[#777168] font-normal">гостей</span>
          </div>
          <div className="text-[11px] font-mono text-[#a39c91] flex items-center gap-2">
            <span>Всього сесій: {propStats.total}</span>
            <span className="text-[#777168]">&bull;</span>
            <span>Адмін: {propStats.admin}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#11100e] border border-white/10 space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#777168] flex items-center justify-between">
            <span>Конверсії & Редіректи</span>
            <Target size={13} className="text-[#c4a160]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#c4a160]">
            {propStats.converted} <span className="text-xs text-[#777168] font-normal">конверсій</span>
          </div>
          <div className="text-[11px] font-mono text-[#a39c91] flex items-center gap-2">
            <span>Редіректи: {propStats.redirected}</span>
            <span className="text-[#777168]">&bull;</span>
            <span>Офіси: {propStats.corporate || 0}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#11100e] border border-white/10 space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#777168] flex items-center justify-between">
            <span>Платформи & Залізо</span>
            <Laptop size={13} className="text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#eeece5]">
            {propStats.desktop || 0} <span className="text-xs text-[#777168] font-normal">десктоп</span>
          </div>
          <div className="text-[11px] font-mono text-[#a39c91] flex items-center gap-2">
            <span>Мобільні / Планшети: {propStats.mobile || 0}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#11100e] border border-white/10 space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#777168] flex items-center justify-between">
            <span>Топ Локацій</span>
            <Smartphone size={13} className="text-indigo-400" />
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {propStats.topCountries && propStats.topCountries.length > 0 ? (
              propStats.topCountries.map((c, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] font-mono text-[#eeece5] flex items-center gap-1"
                >
                  <span className="text-[#c4a160] font-semibold">{c.country}</span>
                  <span className="text-[10px] text-[#777168]">({c.count})</span>
                </span>
              ))
            ) : (
              <span className="text-xs font-mono text-[#777168]">Немає даних</span>
            )}
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-[#11100e] border border-white/10 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777168]" size={14} />
            <input
              type="text"
              placeholder="Пошук за IP, містом, країною, провайдером, OS..."
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              className="w-full bg-[#08090a] border border-white/10 rounded-xl pl-9 pr-8 py-2 text-xs font-mono text-[#eeece5] placeholder-[#777168] focus:outline-none focus:border-[#c4a160]/50"
            />
            {searchQuery && (
              <button
                onClick={() => handleSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#777168] hover:text-[#eeece5] cursor-pointer"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {JOURNEY_FILTER_OPTIONS.map((opt) => {
              const isSelected = activeFilter === opt.id;
              const badgeVal = opt.badgeKey ? propStats[opt.badgeKey] : undefined;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleFilterSelect(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-colors cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-[#c4a160] text-[#11100e] font-semibold"
                      : "bg-white/[0.03] hover:bg-white/[0.07] text-[#a39c91] border border-white/5"
                  }`}
                >
                  <span>{opt.label}</span>
                  {badgeVal !== undefined && (
                    <span className={`text-[10px] ${isSelected ? "text-[#11100e]" : "text-[#777168]"}`}>
                      ({typeof badgeVal === "number" ? badgeVal : 0})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-[11px] font-mono text-[#777168]">
            Знайдено: {propJourneys.length} сесій
          </div>
        </div>
      </div>

      {/* Interactive Structured Journey Cards */}
      <div className="space-y-4">
        {propJourneys.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#11100e] border border-white/10 text-xs font-mono text-[#777168] space-y-2">
            <Compass size={24} className="mx-auto text-[#777168]/50 mb-1" />
            <div>Сесій у цій вибірці не знайдено.</div>
            <div className="text-[11px] text-[#555048]">
              Спробуйте змінити фільтри або очистити рядок пошуку.
            </div>
          </div>
        ) : (
          <>
            {propJourneys.slice(0, visibleCount).map((journey) => (
              <AdminVisitorCardView
                key={journey.id}
                journey={journey}
                isExpanded={expandedJourneys[journey.id] ?? false}
                copiedIp={copiedIp}
                copiedUa={copiedUa}
                onToggleExpand={handleToggleExpand}
                onToggleAdmin={handleToggleAdminStatus}
                onDeleteJourney={handleDeleteSession}
                onCopyIp={handleCopyIp}
                onCopyUa={handleCopyUa}
              />
            ))}

            {propJourneys.length > visibleCount && (
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-[#11100e] border border-white/10 font-mono text-xs">
                <div className="text-[#a39c91]">
                  Показано{" "}
                  <span className="text-[#eeece5] font-bold">
                    {Math.min(visibleCount, propJourneys.length)}
                  </span>{" "}
                  із <span className="text-[#c4a160] font-bold">{propJourneys.length}</span> сесій
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setVisibleCount((prev) => prev + 25)}
                    className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[#eeece5] transition-colors cursor-pointer"
                  >
                    Показати ще 25 сесій
                  </button>
                  <button
                    onClick={() => setVisibleCount(propJourneys.length)}
                    className="px-4 py-2 rounded-xl bg-[#c4a160]/10 hover:bg-[#c4a160]/20 border border-[#c4a160]/30 text-[#c4a160] transition-colors cursor-pointer"
                  >
                    Показати всі ({propJourneys.length})
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
