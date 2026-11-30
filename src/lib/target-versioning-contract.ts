// ============================================================
// Target Versioning & Invite Links Contract (Code-First Versions)
// ============================================================
// Add or edit portfolio versions (v1, v2, v3, v4, v5...) directly in
// CODE_PORTFOLIO_VERSIONS below. Each version adapts Hero copy,
// case study order, Expo vector, FitMatcher preset, and Lab Shorts filter.

import type { Lang, Perspective } from "@/data/portfolio-data";
import type { VideoCategory } from "@/lib/video-feed-contract";

export type LeadTemperature = "waiting" | "viewed" | "hot";

export interface HeroMetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface HeroVersionCopy {
  eyebrow: string;
  title: string;
  leadPart1: string;
  meshLinkText: string;
  leadPart2: string;
  metrics: HeroMetricItem[];
}

export interface CodePortfolioVersion {
  id: string; // URL path segment: "v1" | "v2" | "v3" | "v4" ...
  name: string;
  targetCompanyType: string;
  badgeColor: string;
  defaultLang: Lang;
  defaultPerspective: Perspective;
  defaultVectorId: "automation-plc" | "embedded-mesh" | "wfm-operations" | "hardware-mobile";
  defaultFitPresetId:
    | "controls-engineer"
    | "ims-engineer"
    | "msi-measurement"
    | "automation-supervisor"
    | "embedded-mesh"
    | "cto-lead";
  defaultVideoCategory: VideoCategory | "all";
  projectOrder: string[];
  heroCopy: Record<Lang, HeroVersionCopy>;
}

export interface TargetInviteLink {
  id: string;
  slug: string; // e.g. "siemens", "beckhoff", "r7k2"
  versionId: string; // "v1" | "v2" | "v3" | "v4" | "default"
  label: string; // Admin signature: "Anna HR — Siemens Mobility"
  recipientBadge?: string; // Optional VIP pill on Hero: "Siemens Mobility"
  defaultLang: Lang;
  notes?: string;
  active: boolean;
  clicks: number;
  createdAt: string;
  lastVisitedAt?: string;
}

export interface TargetAttribution {
  targetLinkId: string;
  targetSlug: string;
  targetLabel: string;
  portfolioVersion: string;
  recipientBadge?: string;
}

export interface VersionRuntimeSettings {
  disabledVersions: string[];
  defaultRootVersionId: string; // "default" or "v1" | "v2" | "v3" | "v4"
}

export const CODE_PORTFOLIO_VERSIONS: CodePortfolioVersion[] = [
  {
    id: "v1",
    name: "v1 · Industrial PLC, SCADA & Controls",
    targetCompanyType: "Заводи, інтегратори АСУ ТП, машинобудування (Siemens S7, Beckhoff, Ignition, WinCC)",
    badgeColor: "amber",
    defaultLang: "pl",
    defaultPerspective: "engineer",
    defaultVectorId: "automation-plc",
    defaultFitPresetId: "controls-engineer",
    defaultVideoCategory: "plc-scada",
    projectOrder: [
      "san-pajda-automation",
      "goodvalley-automation",
      "wfm-industrial-mes",
      "embedded-mesh-iot",
    ],
    heroCopy: {
      en: {
        eyebrow: "⚡ Controls & PLC Automation Engineer · Siemens S7 / Beckhoff · SCADA Architect",
        title: "Industrial PLC Controls (IEC 61131-3 ST), SCADA Integration & Line Commissioning.",
        leadPart1:
          "I program, commission, and optimize production lines from EPLAN schematics to floor startup: Siemens S7-1200/1500 (TIA Portal) & Beckhoff TwinCAT in Structured Text, multi-zone PID loops, ",
        meshLinkText: "industrial fieldbus & wireless telemetry",
        leadPart2:
          ", SCADA/HMI visualization (WinCC, Ignition), and optical sensor de-jitter on wet high-speed conveyors.",
        metrics: [
          { value: "IEC 61131-3", label: "Structured Text PLC", detail: "Siemens S7-1500 & Beckhoff" },
          { value: "+33% OEE", label: "Oven & Line Output", detail: "71,124 PLN/yr Gas Savings" },
          { value: "-40% Stops", label: "Sensor De-Jitter", detail: "Goodvalley High-Speed Lines" },
          { value: "57 Days", label: "Turnkey SCADA", detail: "25.4k PLN CAPEX Delivery" },
        ],
      },
      pl: {
        eyebrow: "⚡ Inżynier Automatyki (Controls / PLC) · Siemens S7 / Beckhoff · Architekt SCADA",
        title: "Sterowanie PLC (IEC 61131-3 ST), Wdrożenia SCADA & Uruchomienia Linii Produkcyjnych.",
        leadPart1:
          "Programuję, uruchamiam i optymalizuję linie przemysłowe od schematów EPLAN po rozruch na obiekcie: sterowniki Siemens S7-1200/1500 (TIA Portal) i Beckhoff w Structured Text, pętle PID, ",
        meshLinkText: "magistrale przemysłowe i telemetria",
        leadPart2:
          ", systemy SCADA/HMI (WinCC, Ignition) oraz eliminacja drgań czujników optycznych na szybkich liniach spożywczych.",
        metrics: [
          { value: "IEC 61131-3", label: "Structured Text PLC", detail: "Siemens S7-1500 & Beckhoff" },
          { value: "+33% OEE", label: "Wzrost Wydajności", detail: "71 124 PLN/rok Oszczędności Gazu" },
          { value: "-40% Stopów", label: "Filtracja Czujników", detail: "Linie Przetwórcze Goodvalley" },
          { value: "57 Dni", label: "Wdrożenie Pod Klucz", detail: "Turbomikser SCADA (25.4k PLN)" },
        ],
      },
    },
  },
  {
    id: "v2",
    name: "v2 · Embedded Firmware, MCU & IoT Mesh",
    targetCompanyType: "Hardware R&D центри, виробники електроніки, IoT, MilTech, телеметрія (ESP32, STM32, C/C++)",
    badgeColor: "cyan",
    defaultLang: "en",
    defaultPerspective: "engineer",
    defaultVectorId: "embedded-mesh",
    defaultFitPresetId: "embedded-mesh",
    defaultVideoCategory: "mesh-iot",
    projectOrder: [
      "embedded-mesh-iot",
      "goodvalley-automation",
      "wfm-industrial-mes",
      "san-pajda-automation",
    ],
    heroCopy: {
      en: {
        eyebrow: "📡 Embedded Systems & Firmware Architect · ESP32-C6 / STM32 · Industrial IoT & PCB",
        title: "32-Bit Embedded Firmware, Zero-Router Mesh Networks & Custom Industrial Hardware.",
        leadPart1:
          "I design fault-tolerant embedded systems and custom interface electronics: C/C++ & FreeRTOS firmware on ESP32-C6 (RISC-V) and STM32, ",
        meshLinkText: "sub-10ms self-healing P2P wireless mesh",
        leadPart2:
          ", isolated RS-485/Modbus & Wiegand fieldbuses, Read-Only Linux edge gateways (Raspberry Pi 5), and automated GPIB/RS-232 lab test rigs.",
        metrics: [
          { value: "<10ms P2P", label: "Zero-Router Mesh", detail: "ESP32-C6 ESP-NOW Failover" },
          { value: "ESP32 / STM32", label: "Bare-Metal & RTOS", detail: "C/C++, FreeRTOS, Watchdogs" },
          { value: "RS-485 / UART", label: "Fieldbus & ESD PCB", detail: "Modbus RTU, Wiegand, GPIB" },
          { value: "100% Sync", label: "Linux Edge Gateway", detail: "Read-Only Rootfs + SQLite WAL" },
        ],
      },
      pl: {
        eyebrow: "📡 Architekt Systemów Wbudowanych (Embedded) · ESP32-C6 / STM32 · Hardware R&D",
        title: "Firmware Mikrokontrolerów 32-Bit, Sieci Kratowe Mesh <10ms & Elektronika Przemysłowa.",
        leadPart1:
          "Projektuję odporne systemy wbudowane i moduły sprzętowe: firmware C/C++ i FreeRTOS na ESP32-C6 (RISC-V) oraz STM32, ",
        meshLinkText: "samonaprawiające sieci bezprzewodowe mesh <10ms",
        leadPart2:
          ", izolowane magistrale RS-485/Modbus i Wiegand, przemysłowe bramki Linux Edge (Raspberry Pi 5) oraz stanowiska pomiarowe RS-232/GPIB.",
        metrics: [
          { value: "<10ms P2P", label: "Mesh Bez Routera", detail: "ESP32-C6 ESP-NOW Failover" },
          { value: "ESP32 / STM32", label: "Firmware & FreeRTOS", detail: "C/C++, DMA, Sprzętowy Watchdog" },
          { value: "RS-485 / UART", label: "Magistrale & PCB", detail: "Modbus RTU, Wiegand, GPIB" },
          { value: "100% Sync", label: "Bramki Linux Edge", detail: "Read-Only Rootfs + SQLite WAL" },
        ],
      },
    },
  },
  {
    id: "v3",
    name: "v3 · Industrial MES, Full-Stack & Digital Twin",
    targetCompanyType: "ІТ-компанії, продуктові MES/ERP/IIoT платформи, Software R&D (FastAPI, React 19, Kotlin)",
    badgeColor: "emerald",
    defaultLang: "en",
    defaultPerspective: "engineer",
    defaultVectorId: "wfm-operations",
    defaultFitPresetId: "ims-engineer",
    defaultVideoCategory: "lab-fun",
    projectOrder: [
      "wfm-industrial-mes",
      "embedded-mesh-iot",
      "san-pajda-automation",
      "goodvalley-automation",
    ],
    heroCopy: {
      en: {
        eyebrow: "🖥️ Industrial MES & Full-Stack Architect · Python FastAPI · React 19 Digital Twin",
        title: "Real-Time MES Platforms, 2D Shopfloor Digital Twins & Hardware-Connected Apps.",
        leadPart1:
          "I build high-throughput software platforms that bridge factory machinery with modern cloud/edge stacks: Python FastAPI telemetry backends, OPC UA & MQTT brokers, ",
        meshLinkText: "edge IoT sensor networks",
        leadPart2:
          ", interactive React 19 Canvas 2D shopfloor digital twins, SQL/AVEVA PI historians, and native Android (Kotlin) POS/terminal apps over Bluetooth & RS-232.",
        metrics: [
          { value: "FastAPI + SQL", label: "High-Throughput MES", detail: "Async OPC UA & MQTT Streams" },
          { value: "React 19 2D", label: "Live Digital Twin", detail: "60fps Interactive Shopfloor" },
          { value: "<12h SLA", label: "WFM & Dispatching", detail: "End-to-End Order Tracking" },
          { value: "Kotlin POS", label: "Android + Hardware", detail: "Bluetooth, USB & RS-232 SDK" },
        ],
      },
      pl: {
        eyebrow: "🖥️ Architekt Systemów MES & Full-Stack · Python FastAPI · Cyfrowy Bliźniak React 19",
        title: "Platformy Produkcyjne MES Live, Cyfrowe Bliźniaki 2D & Aplikacje Sprzętowe.",
        leadPart1:
          "Tworzę wydajne platformy programowe łączące park maszynowy z nowoczesnym stosem IT: backendy telemetrii w Python FastAPI, brokery OPC UA i MQTT, ",
        meshLinkText: "bramki i sieci czujników IoT",
        leadPart2:
          ", interaktywne cyfrowe bliźniaki hali w React 19 Canvas 2D, bazy SQL/AVEVA PI oraz natywne aplikacje Android (Kotlin) komunikujące się przez Bluetooth i RS-232.",
        metrics: [
          { value: "FastAPI + SQL", label: "Silnik Platformy MES", detail: "Potoki Danych OPC UA & MQTT" },
          { value: "React 19 2D", label: "Cyfrowy Bliźniak Live", detail: "Interaktywna Mapa Hali 60fps" },
          { value: "<12h SLA", label: "WFM & Dyspozytornia", detail: "Kompletny Przepływ Zleceń" },
          { value: "Kotlin POS", label: "Android + Sprzęt", detail: "Terminale Bluetooth & RS-232" },
        ],
      },
    },
  },
  {
    id: "v4",
    name: "v4 · Head of R&D, Tech Lead & Operations ROI",
    targetCompanyType: "Керівні ролі (Head of R&D, Tech Lead, Plant Engineering Manager, Директори)",
    badgeColor: "purple",
    defaultLang: "en",
    defaultPerspective: "business",
    defaultVectorId: "automation-plc",
    defaultFitPresetId: "cto-lead",
    defaultVideoCategory: "all",
    projectOrder: [
      "san-pajda-automation",
      "wfm-industrial-mes",
      "goodvalley-automation",
      "embedded-mesh-iot",
    ],
    heroCopy: {
      en: {
        eyebrow: "🚀 Head of R&D · Lead Systems Architect · 2× B.Eng. (CS + Automation) & M.Sc. Management",
        title: "Engineering Leadership Turning Hardware, PLC & MES R&D into Measurable Plant ROI.",
        leadPart1:
          "Combining 493 ECTS of triple academic grounding (B.Eng. Computer Science, B.Eng. Automation & Electronics, M.Sc. Management) with hands-on execution across PLC controls, ",
        meshLinkText: "distributed embedded systems",
        leadPart2:
          ", and MES software — delivering turnkey factory modernization with verified CAPEX savings and OEE growth.",
        metrics: [
          { value: "+33% OEE", label: "Throughput Growth", detail: "Verified Production Capacity" },
          { value: "71.1k PLN/yr", label: "Direct Energy ROI", detail: "Annual Gas Fuel Reduction" },
          { value: "-40% Stops", label: "Reliability Gain", detail: "Unscheduled Downtime Cut" },
          { value: "493 ECTS", label: "2× Inż. + Magister", detail: "CS + Automation + Management" },
        ],
      },
      pl: {
        eyebrow: "🚀 Head of R&D · Główny Architekt Systemów · 2× Inżynier (IT + Automatyka) & Mgr Zarządzania",
        title: "Przywództwo Techniczne Łączące R&D Sprzętu, Automatykę PLC i Systemy MES w Mierzalny ROI.",
        leadPart1:
          "Łączę potrójne wykształcenie (493 ECTS: Inż. Informatyki, Inż. Automatyki i Elektroniki, Mgr Zarządzania) z praktycznym wdrażaniem sterowania PLC, ",
        meshLinkText: "rozproszonych systemów wbudowanych",
        leadPart2:
          " oraz platform MES — realizując modernizacje linii pod klucz ze zweryfikowanym zwrotem z inwestycji (CAPEX/OPEX) i wzrostem OEE.",
        metrics: [
          { value: "+33% OEE", label: "Wzrost Wydajności", detail: "Zweryfikowana Przepustowość" },
          { value: "71.1k PLN/rok", label: "Bezpośredni Zwrot ROI", detail: "Roczna Oszczędność Gazu" },
          { value: "-40% Stopów", label: "Wzrost Niezawodności", detail: "Redukcja Mikroprzestojów" },
          { value: "493 ECTS", label: "2× Inż. + Magister", detail: "Informatyka + Automatyka + Zarządzanie" },
        ],
      },
    },
  },
];
