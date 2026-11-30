"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Target,
  Layers,
  Copy,
  Check,
  ExternalLink,
  Trash2,
  Sparkles,
  Flame,
  Eye,
  Clock,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
  Globe,
  Link2,
} from "lucide-react";
import {
  CODE_PORTFOLIO_VERSIONS,
  type CodePortfolioVersion,
  type TargetInviteLink,
  type VersionRuntimeSettings,
} from "@/lib/target-versioning-contract";
import {
  buildOrganicTargetUrl,
  buildPitchTemplate,
  computeLeadTemperature,
  sanitizeTargetSlug,
} from "@/lib/target-versioning-logic";
import type { VisitorJourney } from "@/app/api/visitors/route";
import type { Lang } from "@/data/portfolio-data";

interface AdminIntentItem {
  id: string;
  timestamp: string;
  type: string;
  label: string;
  details?: string;
  path: string;
  sessionId?: string;
  targetLinkId?: string;
  targetSlug?: string;
  targetLabel?: string;
  portfolioVersion?: string;
}

interface AdminTargetingManagerProps {
  journeys: VisitorJourney[];
  intentEvents: AdminIntentItem[];
}

export function AdminTargetingManager({
  journeys,
  intentEvents,
}: AdminTargetingManagerProps) {
  const [subTab, setSubTab] = useState<"links" | "versions">("links");
  const [versions] = useState<CodePortfolioVersion[]>(CODE_PORTFOLIO_VERSIONS);
  const [links, setLinks] = useState<TargetInviteLink[]>([]);
  const [settings, setSettings] = useState<VersionRuntimeSettings>({
    disabledVersions: [],
    defaultRootVersionId: "default",
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);

  // Generator Form State
  const [labelInput, setLabelInput] = useState<string>("");
  const [selectedVersionId, setSelectedVersionId] = useState<string>("v1");
  const [customSlugInput, setCustomSlugInput] = useState<string>("");
  const [useStealthSlug, setUseStealthSlug] = useState<boolean>(false);
  const [enableRecipientBadge, setEnableRecipientBadge] = useState<boolean>(true);
  const [recipientBadgeInput, setRecipientBadgeInput] = useState<string>("");
  const [defaultLang, setDefaultLang] = useState<Lang>("pl");
  const [notesInput, setNotesInput] = useState<string>("");

  // UI feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedLinkIds, setExpandedLinkIds] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const getAdminToken = (): string => {
    if (typeof window === "undefined") return "";
    return (
      sessionStorage.getItem("admin_session_token") ||
      localStorage.getItem("admin_session_token") ||
      ""
    );
  };

  const getSiteOrigin = (): string => {
    if (typeof window !== "undefined" && window.location.origin) {
      return window.location.origin;
    }
    return "https://nekorom.eu";
  };

  const fetchTargetingData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/target-links");
      if (res.ok) {
        const data = (await res.json()) as {
          links?: TargetInviteLink[];
          settings?: VersionRuntimeSettings;
        };
        if (Array.isArray(data.links)) setLinks(data.links);
        if (data.settings) setSettings(data.settings);
      }
    } catch {
      // Keep local state
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/target-links")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            links?: TargetInviteLink[];
            settings?: VersionRuntimeSettings;
          } | null
        ) => {
          if (!active || !data) return;
          if (Array.isArray(data.links)) setLinks(data.links);
          if (data.settings) setSettings(data.settings);
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const copyText = (key: string, text: string, customToast?: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedKey(key);
    if (customToast) {
      setToastMessage(customToast);
      setTimeout(() => setToastMessage(null), 3500);
    }
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const handleSelectVersionCard = (verId: string) => {
    setSelectedVersionId(verId);
    const found = versions.find((v) => v.id === verId);
    if (found) {
      setDefaultLang(found.defaultLang);
    }
  };

  const previewSlug = useStealthSlug
    ? "xxxx"
    : sanitizeTargetSlug(customSlugInput.trim() || labelInput.trim() || "company");
  const previewUrl = buildOrganicTargetUrl(
    getSiteOrigin(),
    selectedVersionId,
    previewSlug
  );

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!labelInput.trim()) return;

    setIsCreating(true);
    try {
      const token = getAdminToken();
      const autoBadge = enableRecipientBadge
        ? (recipientBadgeInput.trim() || labelInput.split("—")[0].split("-")[0].trim())
        : "";

      const res = await fetch("/api/target-links", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          token,
          label: labelInput.trim(),
          versionId: selectedVersionId,
          desiredSlug: customSlugInput.trim() || labelInput.trim(),
          useStealthSlug,
          recipientBadge: autoBadge || undefined,
          defaultLang,
          notes: notesInput.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        link?: TargetInviteLink;
        links?: TargetInviteLink[];
      };

      if (res.ok && data.ok && data.link) {
        if (Array.isArray(data.links)) setLinks(data.links);
        const finalUrl = buildOrganicTargetUrl(
          getSiteOrigin(),
          data.link.versionId,
          data.link.slug
        );
        copyText(
          `url-${data.link.id}`,
          finalUrl,
          `⚡ Створено та скопійовано в буфер: ${finalUrl}`
        );
        setLabelInput("");
        setCustomSlugInput("");
        setRecipientBadgeInput("");
        setNotesInput("");
        setExpandedLinkIds((prev) => ({ ...prev, [data.link!.id]: true }));
      }
    } catch {
      // Ignore error
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteLink = async (link: TargetInviteLink) => {
    if (!window.confirm(`Видалити ссилку «${link.label}» (/${link.versionId}/${link.slug})?`)) {
      return;
    }
    const token = getAdminToken();
    try {
      const res = await fetch(
        `/api/target-links?id=${encodeURIComponent(link.id)}&token=${encodeURIComponent(token)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = (await res.json()) as { links?: TargetInviteLink[] };
      if (res.ok && Array.isArray(data.links)) {
        setLinks(data.links);
      }
    } catch {
      // Ignore
    }
  };

  const handleUpdateVersionSettings = async (next: VersionRuntimeSettings) => {
    setSettings(next);
    const token = getAdminToken();
    try {
      await fetch("/api/target-links", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "update_settings",
          token,
          disabledVersions: next.disabledVersions,
          defaultRootVersionId: next.defaultRootVersionId,
        }),
      });
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#eeece5] tracking-tight flex items-center gap-2">
            <Target size={18} className="text-[#c4a160]" />
            Таргет-Ссилки & Версіонування Сайту (v1–v4)
          </h2>
          <p className="text-xs text-[#a39c91] font-mono">
            Генерація коротких персональних посилань під компанії з автоматичною прив&apos;язкою всіх дій відвідувача
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab("links")}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === "links"
                ? "bg-[#c4a160] text-[#11100e] font-bold"
                : "bg-[#11100e] text-[#a39c91] border border-white/10 hover:text-[#eeece5]"
            }`}
          >
            <Link2 size={14} />
            <span>Таргет-Ссилки ({links.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab("versions")}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
              subTab === "versions"
                ? "bg-[#c4a160] text-[#11100e] font-bold"
                : "bg-[#11100e] text-[#a39c91] border border-white/10 hover:text-[#eeece5]"
            }`}
          >
            <Layers size={14} />
            <span>Версії в коді (v1–v4)</span>
          </button>

          <button
            type="button"
            onClick={fetchTargetingData}
            className="p-2 rounded-xl bg-[#11100e] border border-white/10 text-[#a39c91] hover:text-[#eeece5] cursor-pointer"
            title="Оновити"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin text-[#c4a160]" : ""} />
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <Check size={15} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────
          MODE 1: SMART TARGET LINK GENERATOR & PER-TARGET TIMELINE
         ──────────────────────────────────────────────────────── */}
      {subTab === "links" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateLink}
            className="p-5 rounded-2xl bg-[#11100e] border border-[#c4a160]/30 space-y-5 shadow-[0_0_35px_rgba(196,161,96,0.06)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono uppercase tracking-wider text-[#c4a160] flex items-center gap-2 font-semibold">
                <Sparkles size={14} /> Швидкий генератор іменної ссилки (1-клік + автокопіювання)
              </div>
              <span className="text-[11px] font-mono text-[#777168]">
                Прев&apos;ю URL: <strong className="text-[#eeece5]">{previewUrl}</strong>
              </span>
            </div>

            {/* Step 1: Pick Version Card */}
            <div>
              <label className="block text-[11px] font-mono text-[#a39c91] mb-2">
                1. Оберіть таргетовану версію сторінки (яку побачить людина):
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {versions.map((ver) => {
                  const active = selectedVersionId === ver.id;
                  return (
                    <button
                      key={ver.id}
                      type="button"
                      onClick={() => handleSelectVersionCard(ver.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "bg-[#c4a160]/15 border-[#c4a160] text-[#eeece5]"
                          : "bg-[#08090a] border-white/10 text-[#a39c91] hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-xs font-bold text-[#c4a160]">
                        <span>/{ver.id}</span>
                        <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-white/5 text-[#eeece5]">
                          {ver.defaultLang.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-[#eeece5] mt-1 line-clamp-1">
                        {ver.name.replace(/^v\d+\s*·\s*/, "")}
                      </div>
                      <div className="text-[10px] text-[#777168] mt-0.5 line-clamp-2">
                        {ver.targetCompanyType}
                      </div>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setSelectedVersionId("default")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedVersionId === "default"
                      ? "bg-[#c4a160]/15 border-[#c4a160] text-[#eeece5]"
                      : "bg-[#08090a] border-white/10 text-[#a39c91] hover:border-white/25"
                  }`}
                >
                  <div className="font-mono text-xs font-bold text-[#c4a160]">/in/...</div>
                  <div className="text-xs font-semibold text-[#eeece5] mt-1">
                    Базова Головна
                  </div>
                  <div className="text-[10px] text-[#777168] mt-0.5">
                    Універсальна версія портфоліо без змін порядку
                  </div>
                </button>
              </div>
            </div>

            {/* Step 2: Target Signature & Options */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5">
                <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
                  2. Підпис ссилки (хто це / яка фірма) *
                </label>
                <input
                  type="text"
                  required
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  placeholder="напр. Siemens Mobility — Анна HR"
                  className="w-full bg-[#08090a] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
                  Короткий код у URL (slug)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    disabled={useStealthSlug}
                    value={customSlugInput}
                    onChange={(e) => setCustomSlugInput(e.target.value)}
                    placeholder={useStealthSlug ? "Авто 4 символи" : "напр. siemens"}
                    className="w-full bg-[#08090a] border border-white/15 rounded-xl px-3 py-2.5 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setUseStealthSlug((s) => !s)}
                    className={`px-2.5 py-2.5 rounded-xl text-[10px] font-mono border shrink-0 cursor-pointer ${
                      useStealthSlug
                        ? "bg-[#c4a160] text-[#11100e] border-[#c4a160] font-bold"
                        : "bg-[#08090a] text-[#a39c91] border-white/15"
                    }`}
                    title="Приховати назву компанії за коротким 4-значним кодом"
                  >
                    Stealth
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
                  Мова при вході
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["pl", "en"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setDefaultLang(l)}
                      className={`py-2.5 rounded-xl text-xs font-mono uppercase border cursor-pointer ${
                        defaultLang === l
                          ? "bg-[#c4a160] text-[#11100e] border-[#c4a160] font-bold"
                          : "bg-[#08090a] text-[#a39c91] border-white/15"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-2 flex items-end">
                <button
                  type="submit"
                  disabled={isCreating}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#c4a160] hover:bg-[#d5b372] text-[#11100e] font-mono text-xs font-bold transition-colors cursor-pointer shadow-md"
                >
                  {isCreating ? "Створення..." : "⚡ Створити"}
                </button>
              </div>
            </div>

            {/* Optional VIP Badge & Notes */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-white/[0.06] text-xs font-mono">
              <label className="flex items-center gap-2 text-[#a39c91] cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableRecipientBadge}
                  onChange={(e) => setEnableRecipientBadge(e.target.checked)}
                  className="accent-[#c4a160]"
                />
                <span>Показувати VIP-плашку в Hero («Prepared for ...»)</span>
              </label>

              {enableRecipientBadge && (
                <input
                  type="text"
                  value={recipientBadgeInput}
                  onChange={(e) => setRecipientBadgeInput(e.target.value)}
                  placeholder="Назва фірми на бейджі (за замовч. береться з підпису)"
                  className="sm:w-80 bg-[#08090a] border border-white/10 rounded-lg px-3 py-1.5 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
                />
              )}
            </div>
          </form>

          {/* List of Generated Target Links & Their Attributed Actions */}
          <div className="space-y-3">
            {links.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#11100e] border border-white/10 text-center font-mono text-xs text-[#777168]">
                У вас ще немає створених персональних ссилок. Введіть підпис вище і натисніть «⚡ Створити»!
              </div>
            ) : (
              links.map((link) => {
                const fullUrl = buildOrganicTargetUrl(
                  getSiteOrigin(),
                  link.versionId,
                  link.slug
                );
                const previewAdminUrl = `${fullUrl}?preview=admin`;

                // Match all visitor sessions and intent events belonging to this target link
                const matchedJourneys = journeys.filter(
                  (j) =>
                    j.targetLinkId === link.id ||
                    (j.targetSlug && j.targetSlug.toLowerCase() === link.slug.toLowerCase()) ||
                    j.entryPath.includes(`/${link.slug}`)
                );
                const matchedIntents = intentEvents.filter(
                  (ev) =>
                    ev.targetLinkId === link.id ||
                    (ev.targetSlug && ev.targetSlug.toLowerCase() === link.slug.toLowerCase())
                );

                const totalDuration = matchedJourneys.reduce(
                  (acc, j) => acc + (j.totalDurationSec || 0),
                  0
                );
                const totalSteps = matchedJourneys.reduce(
                  (acc, j) => acc + (j.steps?.length || 0),
                  0
                );
                const hasConverted =
                  matchedJourneys.some((j) => j.converted) || matchedIntents.length > 0;
                const hasDownloadedCv = matchedIntents.some((i) => i.type === "cv_download");
                const hasContacted = matchedIntents.some(
                  (i) => i.type.startsWith("contact_") || i.type === "offer_clicked"
                );

                const totalClicks = Math.max(link.clicks || 0, matchedJourneys.length);
                const temp = computeLeadTemperature(
                  totalClicks,
                  totalDuration,
                  hasConverted,
                  totalSteps
                );
                const isExpanded = Boolean(expandedLinkIds[link.id]);

                return (
                  <div
                    key={link.id}
                    className={`rounded-2xl bg-[#11100e] border transition-all ${
                      temp === "hot"
                        ? "border-emerald-500/45 shadow-[0_0_25px_rgba(16,185,129,0.08)]"
                        : temp === "viewed"
                        ? "border-[#c4a160]/40"
                        : "border-white/10"
                    }`}
                  >
                    <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#c4a160]/20 text-[#c4a160] border border-[#c4a160]/40">
                            /{link.versionId} · {link.defaultLang.toUpperCase()}
                          </span>

                          {temp === "hot" && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                              <Flame size={11} /> ГАРЯЧИЙ ЛІД (HOT)
                            </span>
                          )}
                          {temp === "viewed" && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                              <Eye size={11} /> ПЕРЕГЛЯНУТО
                            </span>
                          )}
                          {temp === "waiting" && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/5 text-[#777168] border border-white/10 flex items-center gap-1">
                              <Clock size={11} /> ОЧІКУЄ ПЕРЕХОДУ
                            </span>
                          )}

                          <h3 className="text-sm font-bold text-[#eeece5]">{link.label}</h3>
                        </div>

                        {/* Clickable URL + Funnel Checklist */}
                        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                          <span className="text-[#c4a160] bg-[#08090a] px-2.5 py-1 rounded-lg border border-white/10 select-all">
                            {fullUrl}
                          </span>
                          <span className="text-[#a39c91]">
                            Переходів: <strong className="text-[#eeece5]">{totalClicks}</strong>
                          </span>
                          <span className="text-[#a39c91]">
                            Час на сайті: <strong className="text-[#eeece5]">{totalDuration}с</strong>
                          </span>
                          <span className="text-[#a39c91]">
                            Дій: <strong className="text-[#eeece5]">{totalSteps + matchedIntents.length}</strong>
                          </span>
                        </div>

                        {/* Mini Funnel Pills */}
                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[10px] font-mono">
                          <span
                            className={`px-2 py-0.5 rounded ${
                              totalClicks > 0
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-white/5 text-[#555048]"
                            }`}
                          >
                            {totalClicks > 0 ? "✓ Відкрив ссилку" : "○ Відкрив ссилку"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded ${
                              totalDuration >= 30
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-white/5 text-[#555048]"
                            }`}
                          >
                            {totalDuration >= 30 ? "✓ Читав >30с" : "○ Читав >30с"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded ${
                              hasDownloadedCv
                                ? "bg-emerald-500/15 text-emerald-300 font-bold"
                                : "bg-white/5 text-[#555048]"
                            }`}
                          >
                            {hasDownloadedCv ? "✓ Завантажив CV" : "○ Завантажив CV"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded ${
                              hasContacted
                                ? "bg-emerald-500/15 text-emerald-300 font-bold"
                                : "bg-white/5 text-[#555048]"
                            }`}
                          >
                            {hasContacted ? "✓ Клікнув контакти" : "○ Клікнув контакти"}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            copyText(`url-${link.id}`, fullUrl, "Ссилку скопійовано!")
                          }
                          className="px-3 py-2 rounded-xl bg-[#c4a160] text-[#11100e] font-mono text-xs font-bold hover:bg-[#d5b372] flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedKey === `url-${link.id}` ? <Check size={13} /> : <Copy size={13} />}
                          <span>Копіювати URL</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              `pitch-pl-${link.id}`,
                              buildPitchTemplate(fullUrl, link.versionId, "pl", link.recipientBadge),
                              "Польський пітч із ссилкою скопійовано!"
                            )
                          }
                          className="px-2.5 py-2 rounded-xl bg-[#08090a] border border-white/10 hover:border-[#c4a160] text-xs font-mono text-[#eeece5] cursor-pointer"
                          title="Скопіювати готове повідомлення польською з цією ссилкою"
                        >
                          {copiedKey === `pitch-pl-${link.id}` ? "✓ PL" : "📋 Пітч PL"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              `pitch-en-${link.id}`,
                              buildPitchTemplate(fullUrl, link.versionId, "en", link.recipientBadge),
                              "Англійський пітч із ссилкою скопійовано!"
                            )
                          }
                          className="px-2.5 py-2 rounded-xl bg-[#08090a] border border-white/10 hover:border-[#c4a160] text-xs font-mono text-[#eeece5] cursor-pointer"
                          title="Скопіювати готове повідомлення англійською з цією ссилкою"
                        >
                          {copiedKey === `pitch-en-${link.id}` ? "✓ EN" : "📋 Пітч EN"}
                        </button>

                        <a
                          href={previewAdminUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-xl bg-[#08090a] border border-white/10 hover:border-[#c4a160] text-[#a39c91] hover:text-[#eeece5]"
                          title="Безпечне прев'ю (не накручує лічильник кліків)"
                        >
                          <ExternalLink size={14} />
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLinkIds((prev) => ({
                              ...prev,
                              [link.id]: !prev[link.id],
                            }))
                          }
                          className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-[#eeece5] flex items-center gap-1 cursor-pointer"
                        >
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          <span>Лог дій ({matchedJourneys.length})</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteLink(link)}
                          className="p-2 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 hover:bg-red-500/20 cursor-pointer"
                          title="Видалити ссилку"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Expanded Per-Link Visitor & Action Timeline */}
                    {isExpanded && (
                      <div className="border-t border-white/10 bg-[#0b0a09] p-4 sm:p-5 space-y-3 rounded-b-2xl">
                        <div className="text-xs font-mono text-[#c4a160] uppercase tracking-wider">
                          Усі зафіксовані сесії та дії по ссилці «{link.label}»:
                        </div>

                        {matchedJourneys.length === 0 && matchedIntents.length === 0 ? (
                          <div className="text-xs font-mono text-[#777168] py-3">
                            Поки що жодна людина не перейшла за цим посиланням. Як тільки перейдуть — тут з&apos;явиться кожен їхній крок.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {matchedJourneys.map((j) => (
                              <div
                                key={j.id}
                                className="p-3.5 rounded-xl bg-[#11100e] border border-white/10 space-y-2"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-emerald-400 font-semibold">
                                      {j.country} {j.city ? `(${j.city})` : ""}
                                    </span>
                                    <span className="text-[#777168]">·</span>
                                    <span className="text-[#eeece5]">
                                      {j.os} / {j.browser} ({j.deviceType})
                                    </span>
                                    {j.org && (
                                      <span className="px-2 py-0.5 rounded bg-white/5 text-[#c4a160] text-[10px]">
                                        ISP/Org: {j.org}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[#a39c91]">
                                    Тривалість: <strong className="text-[#eeece5]">{j.totalDurationSec}с</strong> · Старт: {j.startedAt}
                                  </span>
                                </div>

                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {j.steps.map((st, sIdx) => (
                                    <span
                                      key={`${j.id}-step-${sIdx}`}
                                      className="px-2.5 py-1 rounded-lg bg-[#08090a] border border-white/[0.08] text-[11px] font-mono text-[#cbc5b9]"
                                    >
                                      <strong className="text-[#c4a160]">{st.action || "Перехід"}</strong> ({st.path}) · {st.durationSec}с
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────
          MODE 2: CODE-DEFINED VERSIONS CONTROL PANEL (v1..v4)
         ──────────────────────────────────────────────────────── */}
      {subTab === "versions" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#11100e] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono text-[#c4a160] uppercase flex items-center gap-2">
                <ShieldCheck size={14} /> Версії сторінок напряму в коді (src/lib/target-versioning-contract.ts)
              </div>
              <p className="text-xs text-[#a39c91] font-mono">
                Кожна версія має власний URL (/v1, /v2, /v3, /v4), адаптований Hero, порядок кейсів та пресети. Тут можна переглядати їхню статистику, відкривати прев&apos;ю або змінювати версію за замовчуванням для головної сторінки (/).
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-mono text-[#a39c91]">Головна (/):</span>
              <select
                value={settings.defaultRootVersionId}
                onChange={(e) =>
                  handleUpdateVersionSettings({
                    ...settings,
                    defaultRootVersionId: e.target.value,
                  })
                }
                className="bg-[#08090a] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
              >
                <option value="default">Стандартна головна</option>
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    Показувати /{v.id} на головній
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {versions.map((ver) => {
              const verUrl = `${getSiteOrigin()}/${ver.id}`;
              const isDisabled = settings.disabledVersions.includes(ver.id);
              const verJourneys = journeys.filter(
                (j) =>
                  j.portfolioVersion === ver.id ||
                  j.entryPath.startsWith(`/${ver.id}`)
              );
              const verConversions = verJourneys.filter((j) => j.converted).length;

              return (
                <div
                  key={ver.id}
                  className="p-5 rounded-2xl bg-[#11100e] border border-white/10 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono font-bold text-[#c4a160] bg-[#c4a160]/15 px-2.5 py-0.5 rounded-full">
                          /{ver.id} · Дефолтна мова: {ver.defaultLang.toUpperCase()}
                        </span>
                        <h3 className="text-base font-bold text-[#eeece5] mt-1.5">
                          {ver.name}
                        </h3>
                        <p className="text-xs text-[#a39c91] mt-0.5">
                          {ver.targetCompanyType}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const nextDisabled = isDisabled
                            ? settings.disabledVersions.filter((id) => id !== ver.id)
                            : [...settings.disabledVersions, ver.id];
                          handleUpdateVersionSettings({
                            ...settings,
                            disabledVersions: nextDisabled,
                          });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-mono border cursor-pointer ${
                          isDisabled
                            ? "bg-red-500/10 text-red-400 border-red-500/30"
                            : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        }`}
                      >
                        {isDisabled ? "Вимкнено" : "Активна"}
                      </button>
                    </div>

                    <div className="p-3 rounded-xl bg-[#08090a] border border-white/[0.06] space-y-1.5 text-xs font-mono">
                      <div className="text-[10px] text-[#777168] uppercase">
                        Hero Заголовок ({ver.defaultLang.toUpperCase()}):
                      </div>
                      <div className="text-[#eeece5] font-semibold">
                        {ver.heroCopy[ver.defaultLang].title}
                      </div>
                      <div className="text-[10px] text-[#c4a160] pt-1">
                        Порядок кейсів: {ver.projectOrder.join(" → ")}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-3 text-[#a39c91]">
                      <span>
                        Сесій: <strong className="text-[#eeece5]">{verJourneys.length}</strong>
                      </span>
                      <span>
                        Конверсій: <strong className="text-emerald-400">{verConversions}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          copyText(`ver-${ver.id}`, verUrl, `Скопійовано ${verUrl}`)
                        }
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#eeece5] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Globe size={12} className="text-[#c4a160]" />
                        <span>Копіювати /{ver.id}</span>
                      </button>

                      <a
                        href={`${verUrl}?preview=admin`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#c4a160] text-[#11100e] font-bold flex items-center gap-1"
                      >
                        <span>Прев&apos;ю</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
