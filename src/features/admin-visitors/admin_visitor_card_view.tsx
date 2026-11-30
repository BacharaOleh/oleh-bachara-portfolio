"use client";

import {
  User,
  Globe,
  Copy,
  Check,
  Target,
  ChevronDown,
  ChevronRight,
  Trash2,
  Smartphone,
  Tablet,
  Laptop,
  Zap,
  Maximize2,
  Wifi,
  Battery,
  BatteryCharging,
  Split,
  ExternalLink,
  Cpu,
  Terminal,
  Moon,
  Sun,
  Route,
} from "lucide-react";
import { formatTelemetryTimestamp, formatDuration } from "@/lib/date-formatter";
import type { AdminVisitorCardProps } from "./admin_visitors_contract";

export function AdminVisitorCardView({
  journey: j,
  isExpanded,
  copiedIp,
  copiedUa,
  onToggleExpand,
  onToggleAdmin,
  onDeleteJourney,
  onCopyIp,
  onCopyUa,
}: AdminVisitorCardProps) {
  return (
    <div
      className={`p-5 rounded-2xl border transition-all space-y-4 ${
        j.converted
          ? "bg-[#11100e] border-[#c4a160]/40 shadow-md shadow-[#c4a160]/5"
          : j.isAdminDevice
          ? "bg-[#11100e]/70 border-white/10"
          : "bg-[#11100e] border-white/10 hover:border-white/20"
      }`}
    >
      {/* Session Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Device / Status Pill (Clickable Toggle) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleAdmin(j.id);
            }}
            title="Клікніть, щоб змінити: Гість ⇄ Ви (Адмін)"
            className={`text-[9px] font-mono px-2 py-0.5 rounded-full uppercase font-bold flex items-center gap-1 border cursor-pointer hover:opacity-80 transition-opacity ${
              j.isAdminDevice
                ? "bg-white/10 text-[#a39c91] border-white/20 hover:border-white/40"
                : j.converted
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                : "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
            }`}
          >
            {j.isAdminDevice ? <User size={10} /> : <Globe size={10} />}
            <span>{j.isAdminDevice ? "Ви (Адмін)" : "Гість"}</span>
          </button>

          {/* Country & City */}
          <span className="text-xs font-bold font-mono text-[#eeece5] flex items-center gap-1">
            <span>{j.country}</span>
            {j.city && j.city !== "Unknown City" && (
              <span className="text-[#a39c91] font-normal">&bull; {j.city}</span>
            )}
          </span>

          {/* IP Pill with Copy Button */}
          <span className="inline-flex items-center gap-1 bg-[#08090a] border border-white/10 rounded-md px-2 py-0.5 text-[11px] font-mono text-[#eeece5]">
            <span className="text-[#777168]">IP:</span>
            <span>{j.ip}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCopyIp(j.ip);
              }}
              className="text-[#a39c91] hover:text-[#c4a160] transition-colors ml-0.5 cursor-pointer"
              title="Копіювати IP адресу"
            >
              {copiedIp === j.ip ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
            </button>
          </span>

          {/* Network Type Badges */}
          {j.networkType === "corporate" && (
            <span
              className="inline-flex items-center gap-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-md px-2 py-0.5 text-[10px] font-mono font-bold"
              title={j.org || j.isp || "Корпоративна мережа"}
            >
              <span>🏢 Офіс</span>
            </span>
          )}
          {j.networkType === "datacenter" && (
            <span
              className="inline-flex items-center gap-1 bg-purple-500/15 border border-purple-500/30 text-purple-300 rounded-md px-2 py-0.5 text-[10px] font-mono font-semibold"
              title={j.org || j.isp || "Датацентр / Хмара"}
            >
              <span>🤖 Датацентр</span>
            </span>
          )}
          {j.networkType === "residential" && (
            <span
              className="hidden md:inline-flex items-center gap-1 bg-blue-500/10 border border-blue-500/25 text-blue-300 rounded-md px-2 py-0.5 text-[10px] font-mono"
              title={j.isp || "Домашній провайдер"}
            >
              <span>🏠 Домашня</span>
            </span>
          )}

          {/* ISP / Org Pill */}
          {(j.isp || j.org) && (
            <span
              className="hidden sm:inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-md px-2 py-0.5 text-[10px] font-mono truncate max-w-[150px]"
              title={`${j.isp || ""} ${j.org ? `(${j.org})` : ""}`}
            >
              <span>{j.isp || j.org}</span>
            </span>
          )}

          {/* Visit Counter */}
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/10 text-[#a39c91]">
            Візит #{j.visitCount || 1}
          </span>

          {/* Started At & Duration */}
          <span className="text-[11px] font-mono text-[#777168]">
            {formatTelemetryTimestamp(j.startedAt, j.id)}
            {j.lastActiveAt && j.lastActiveAt !== j.startedAt && (
              <span className="text-[#a39c91]"> &rarr; {formatTelemetryTimestamp(j.lastActiveAt, j.id)}</span>
            )}{" "}
            &bull; ⏱️ {formatDuration(j.totalDurationSec)} на сайті
          </span>

          {/* Conversion Badge */}
          {j.converted && (
            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#c4a160]/20 text-[#c4a160] border border-[#c4a160]/40 font-semibold flex items-center gap-1">
              <Target size={9} />
              <span>Конверсія в лід</span>
            </span>
          )}

          {/* Bot Indicator */}
          {j.system?.isBotOrHeadless && (
            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold">
              🤖 Headless/Bot
            </span>
          )}
        </div>

        {/* Action Buttons & Quick Referrer */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
          <span className="text-[11px] font-mono text-[#777168] truncate max-w-[200px]">
            Вхід: <span className="text-[#eeece5]">{j.marketing?.referrerDomain || j.referrer}</span>
          </span>

          <button
            onClick={() => onToggleExpand(j.id)}
            className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-mono text-[#eeece5] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <span>{isExpanded ? "Згорнути" : "Детальна телеметрія"}</span>
            <span className="text-[10px] text-[#c4a160] font-bold">({j.steps?.length || 0} кроків)</span>
            {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeleteJourney(j.id);
            }}
            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
            title="Видалити сесію"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Quick Diagnostic Hardware & Network Tags Bar */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
        {j.targetLabel && (
          <span className="bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-1 rounded-lg text-emerald-300 font-bold flex items-center gap-1.5">
            <Target size={12} className="shrink-0" />
            <span>
              🎯 {j.targetLabel}
              {j.portfolioVersion ? ` [${j.portfolioVersion}]` : ""}
            </span>
          </span>
        )}

        {/* Device / OS / Browser */}
        <span className="bg-[#08090a] border border-white/[0.08] px-2.5 py-1 rounded-lg text-[#eeece5] flex items-center gap-1.5">
          {j.deviceType === "mobile" ? (
            <Smartphone size={12} className="text-indigo-400" />
          ) : j.deviceType === "tablet" ? (
            <Tablet size={12} className="text-purple-400" />
          ) : (
            <Laptop size={12} className="text-cyan-400" />
          )}
          <span>
            {j.system?.os || j.os} {j.system?.osVersion || ""} &bull; {j.system?.browser || j.browser}{" "}
            {j.system?.browserVersion ? `v${String(j.system.browserVersion).replace(/^v/, "").split(".")[0]}` : ""}
          </span>
        </span>

        {/* GPU Tag */}
        {j.hardware?.gpuRenderer && (
          <span
            className="bg-[#08090a] border border-white/[0.08] px-2.5 py-1 rounded-lg text-[#c4a160] flex items-center gap-1.5 max-w-[280px] truncate"
            title={j.hardware.gpuRenderer}
          >
            <Zap size={12} className="shrink-0" />
            <span className="truncate">GPU: {j.hardware.gpuRenderer}</span>
          </span>
        )}

        {/* Screen Resolution & Retina */}
        <span className="bg-[#08090a] border border-white/[0.08] px-2.5 py-1 rounded-lg text-[#a39c91] flex items-center gap-1.5">
          <Maximize2 size={12} className="text-[#777168]" />
          <span>
            {j.hardware?.screenResolution || j.screenResolution}
            {j.hardware?.pixelRatio && j.hardware.pixelRatio > 1 && (
              <span className="text-[#c4a160] ml-1">({j.hardware.pixelRatio}x Retina)</span>
            )}
          </span>
        </span>

        {/* Network Quality */}
        {j.network && (
          <span className="bg-[#08090a] border border-white/[0.08] px-2.5 py-1 rounded-lg text-[#a39c91] flex items-center gap-1.5">
            <Wifi size={12} className={j.network.isOnline ? "text-emerald-400" : "text-rose-400"} />
            <span>
              {j.network.effectiveType.toUpperCase()}
              {j.network.downlink ? ` • ${j.network.downlink}` : ""}
              {j.network.rtt ? ` (${j.network.rtt})` : ""}
            </span>
          </span>
        )}

        {/* Battery */}
        {j.hardware?.batteryLevel !== null && j.hardware?.batteryLevel !== undefined && (
          <span className="bg-[#08090a] border border-white/[0.08] px-2.5 py-1 rounded-lg text-[#a39c91] flex items-center gap-1.5">
            {j.hardware.batteryCharging ? (
              <BatteryCharging size={12} className="text-emerald-400" />
            ) : (
              <Battery size={12} className="text-[#c4a160]" />
            )}
            <span>
              {j.hardware.batteryLevel}%
              {j.hardware.batteryCharging && <span className="text-emerald-400 ml-1">⚡</span>}
            </span>
          </span>
        )}

        {/* UTM Campaign badge */}
        {j.marketing?.utmCampaign && (
          <span className="bg-purple-500/10 border border-purple-500/30 text-purple-300 px-2 py-0.5 rounded-lg text-[10px]">
            utm: {j.marketing.utmCampaign}
          </span>
        )}
      </div>

      {/* Redirection Alert Banner if Triggered */}
      {j.redirectTriggered && (
        <div className="p-3 rounded-xl bg-amber-500/[0.08] border border-amber-500/25 text-xs font-mono text-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 w-full min-w-0">
          <div className="flex items-center gap-2">
            <Split size={14} className="text-amber-400 shrink-0" />
            <span>
              <strong>АВТОМАТИЧНИЙ РЕДІРЕКТ:</strong> Гість перенаправлений з{" "}
              <code className="text-white bg-black/40 px-1.5 py-0.5 rounded">{j.redirectTriggered.from}</code> на{" "}
              <code className="text-white bg-black/40 px-1.5 py-0.5 rounded">{j.redirectTriggered.to}</code> (Правило:{" "}
              {j.redirectTriggered.rule})
            </span>
          </div>
          <span className="text-[10px] text-amber-400/80">
            {formatTelemetryTimestamp(j.redirectTriggered.timestamp, j.id)}
          </span>
        </div>
      )}

      {/* Expanded Deep Structured Telemetry Panels */}
      {isExpanded && (
        <div className="space-y-4 pt-3 border-t border-white/[0.08]">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {/* Panel 1: Network & Geo */}
            <div className="p-4 rounded-xl bg-[#08090a] border border-white/[0.08] space-y-2.5">
              <div className="text-xs font-bold font-mono text-[#c4a160] flex items-center gap-1.5 border-b border-white/[0.06] pb-2">
                <Globe size={13} />
                <span>1. Мережа та Географія</span>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">IP-адреса:</span>
                  <span className="text-[#eeece5] font-semibold flex items-center gap-1">
                    {j.ip}
                    <button
                      onClick={() => onCopyIp(j.ip)}
                      className="text-[#a39c91] hover:text-[#c4a160] cursor-pointer"
                    >
                      {copiedIp === j.ip ? <Check size={10} className="text-emerald-400" /> : <Copy size={10} />}
                    </button>
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Країна:</span>
                  <span className="text-[#eeece5]">{j.country}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Місто:</span>
                  <span className="text-[#eeece5] text-right truncate max-w-[130px]">
                    {j.city || "—"} {j.region ? `(${j.region})` : ""}
                  </span>
                </div>
                {j.postal && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#777168]">Поштовий індекс:</span>
                    <span className="text-[#eeece5]">{j.postal}</span>
                  </div>
                )}
                {j.networkType && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#777168]">Тип мережі:</span>
                    <span
                      className={`text-[11px] font-semibold ${
                        j.networkType === "corporate"
                          ? "text-emerald-400"
                          : j.networkType === "datacenter"
                          ? "text-purple-400"
                          : j.networkType === "residential"
                          ? "text-blue-400"
                          : "text-[#a39c91]"
                      }`}
                    >
                      {j.networkType === "corporate"
                        ? "🏢 Офіс"
                        : j.networkType === "datacenter"
                        ? "🤖 Датацентр"
                        : j.networkType === "residential"
                        ? "🏠 Домашня"
                        : "Не визначено"}
                    </span>
                  </div>
                )}
                {(j.isp || j.org) && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#777168]">Провайдер:</span>
                    <span className="text-amber-300/90 font-medium text-right truncate max-w-[140px]">
                      {j.isp || j.org}
                    </span>
                  </div>
                )}
                {typeof j.latitude === "number" && typeof j.longitude === "number" && (
                  <div className="flex justify-between items-center">
                    <span className="text-[#777168]">Координати:</span>
                    <a
                      href={`https://www.google.com/maps?q=${j.latitude},${j.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:underline text-[11px] flex items-center gap-1"
                    >
                      <span>{j.latitude.toFixed(2)}, {j.longitude.toFixed(2)}</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Часовий пояс:</span>
                  <span className="text-[#eeece5] text-right truncate max-w-[130px]">{j.timezone || "—"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Тип зв&apos;язку:</span>
                  <span className="text-emerald-400 font-semibold uppercase">{j.network?.effectiveType || "4G"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Швидкість / RTT:</span>
                  <span className="text-[#eeece5]">
                    {j.network?.downlink || "—"} {j.network?.rtt ? `(${j.network.rtt})` : ""}
                  </span>
                </div>
              </div>
            </div>

            {/* Panel 2: Hardware & Display */}
            <div className="p-4 rounded-xl bg-[#08090a] border border-white/[0.08] space-y-2.5">
              <div className="text-xs font-bold font-mono text-cyan-400 flex items-center gap-1.5 border-b border-white/[0.06] pb-2">
                <Cpu size={13} />
                <span>2. Залізо та Дисплей</span>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">CPU ядер:</span>
                  <span className="text-[#eeece5]">{j.hardware?.cpuCores ? `${j.hardware.cpuCores} ядер` : "—"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">ОЗП (RAM):</span>
                  <span className="text-[#eeece5]">{j.hardware?.memoryGb ? `~${j.hardware.memoryGb} GB` : "—"}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[#777168] block">GPU:</span>
                  <span className="text-[#c4a160] text-[11px] block truncate font-semibold">
                    {j.hardware?.gpuRenderer || "Generic WebGL"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Дисплей:</span>
                  <span className="text-[#eeece5]">{j.hardware?.screenResolution || j.screenResolution}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Viewport:</span>
                  <span className="text-[#eeece5]">{j.hardware?.viewport || "—"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Retina / Колір:</span>
                  <span className="text-[#eeece5]">
                    {j.hardware?.pixelRatio || 1}x &bull; {j.hardware?.colorDepth || 24}-bit
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Сенсор:</span>
                  <span className="text-[#eeece5]">
                    {j.hardware?.touchSupport ? `Так (${j.hardware.maxTouchPoints} точок)` : "Ні"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Батарея:</span>
                  <span className="text-[#eeece5]">
                    {j.hardware?.batteryLevel !== null && j.hardware?.batteryLevel !== undefined
                      ? `${j.hardware.batteryLevel}% ${j.hardware.batteryCharging ? "(Живлення ⚡)" : "(АКБ 🔋)"}`
                      : "Не надано"}
                  </span>
                </div>
              </div>
            </div>

            {/* Panel 3: System & Software */}
            <div className="p-4 rounded-xl bg-[#08090a] border border-white/[0.08] space-y-2.5">
              <div className="text-xs font-bold font-mono text-emerald-400 flex items-center gap-1.5 border-b border-white/[0.06] pb-2">
                <Terminal size={13} />
                <span>3. Система та Браузер</span>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">ОС:</span>
                  <span className="text-[#eeece5]">{j.system?.os || j.os} {j.system?.osVersion || ""}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Браузер:</span>
                  <span className="text-[#eeece5]">
                    {j.system?.browser || j.browser} {j.system?.browserVersion ? `v${j.system.browserVersion}` : ""}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Мова:</span>
                  <span className="text-[#eeece5]">{j.system?.language || "—"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Тема:</span>
                  <span className="text-[#eeece5] flex items-center gap-1">
                    {j.system?.colorScheme === "dark" ? <Moon size={11} className="text-indigo-400" /> : <Sun size={11} className="text-amber-400" />}
                    <span>{j.system?.colorScheme === "dark" ? "Темна" : "Світла"}</span>
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Cookies/PDF:</span>
                  <span className="text-[#eeece5]">
                    {j.system?.cookiesEnabled ? "Cookies ✓" : "Cookies ✕"} &bull; {j.system?.pdfViewerEnabled ? "PDF ✓" : "PDF ✕"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Bot / WebDriver:</span>
                  <span className={j.system?.isBotOrHeadless ? "text-rose-400 font-bold" : "text-emerald-400"}>
                    {j.system?.isBotOrHeadless ? "⚠️ Headless/Bot" : "✓ Звичайний"}
                  </span>
                </div>
              </div>
            </div>

            {/* Panel 4: Marketing & Navigation */}
            <div className="p-4 rounded-xl bg-[#08090a] border border-white/[0.08] space-y-2.5">
              <div className="text-xs font-bold font-mono text-purple-400 flex items-center gap-1.5 border-b border-white/[0.06] pb-2">
                <Route size={13} />
                <span>4. Джерело та UTM</span>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="space-y-0.5">
                  <span className="text-[#777168] block">Джерело переходу:</span>
                  <span className="text-[#eeece5] text-[11px] block truncate" title={j.marketing?.referrer || j.referrer}>
                    {j.marketing?.referrer || j.referrer}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Домен джерела:</span>
                  <span className="text-[#c4a160] font-semibold">{j.marketing?.referrerDomain || "Direct"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Вхідна сторінка:</span>
                  <span className="text-[#eeece5] truncate max-w-[130px]">{j.marketing?.landingPage || j.entryPath}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Поточна сторінка:</span>
                  <span className="text-[#eeece5] truncate max-w-[130px]">{j.currentPath}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">Час завантаження:</span>
                  <span className="text-[#eeece5]">{j.marketing?.pageLoadTimeMs ? `${j.marketing.pageLoadTimeMs} мс` : "—"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#777168]">UTM Campaign:</span>
                  <span className="text-purple-300 font-semibold truncate max-w-[120px]">
                    {j.marketing?.utmCampaign || "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Raw User Agent Box with 1-Click Copy */}
          {j.system?.userAgent && (
            <div className="p-3 rounded-xl bg-[#08090a] border border-white/[0.08] flex items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-2 overflow-hidden">
                <Terminal size={13} className="text-[#777168] shrink-0" />
                <span className="text-[#777168] shrink-0">User-Agent:</span>
                <span className="text-[#a39c91] text-[11px] truncate select-all">{j.system.userAgent}</span>
              </div>
              <button
                onClick={() => onCopyUa(j.system?.userAgent || "")}
                className="px-2.5 py-1 rounded bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] text-[#eeece5] flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
              >
                {copiedUa === j.system.userAgent ? (
                  <>
                    <Check size={11} className="text-emerald-400" />
                    <span>Скопійовано!</span>
                  </>
                ) : (
                  <>
                    <Copy size={11} />
                    <span>Копіювати UA</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Clickstream Trail */}
          <div className="pt-2 space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#777168] flex items-center gap-1.5">
              <Route size={13} className="text-[#c4a160]" />
              <span>Повна хронологія дій та переходів ({j.steps?.length || 0} кроків):</span>
            </div>

            <div className="relative pl-6 space-y-3 border-l-2 border-white/10 ml-2">
              {(j.steps || []).map((step, idx) => (
                <div key={idx} className="relative space-y-1">
                  <span className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-[#c4a160] border-2 border-[#11100e]" />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <span className="text-[#777168]">{formatTelemetryTimestamp(step.timestamp, j.id)}</span>
                      <span className="font-bold text-[#eeece5] bg-[#08090a] px-2 py-0.5 rounded border border-white/[0.08]">
                        {step.path}
                      </span>
                      <span
                        className={`text-xs ${
                          step.action?.includes("Скопійовано")
                            ? "text-emerald-300 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30"
                            : step.action?.includes("Проскролено")
                            ? "text-cyan-300 font-medium bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20"
                            : step.action?.includes("⚡")
                            ? "text-amber-300 font-semibold"
                            : "text-[#a39c91]"
                        }`}
                      >
                        {step.action}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#777168]">
                      Час на кроці: ~{formatDuration(step.durationSec)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
