// ============================================================
// Portfolio Data — Roman Deyneko (Hardware, Embedded & Full-Stack)
// ============================================================

export type Perspective = "engineer" | "business";

export interface Stat {
  value: string;
  label: string;
  icon: string;
}

// ─── DUAL-PERSPECTIVE STATS ─────────────────────────────────
export const PERSPECTIVE_STATS: Record<Perspective, Record<"en" | "pl", Stat[]>> = {
  engineer: {
    en: [
      { value: "IEC 61131-3", label: "Structured Text & Controls", icon: "Cpu" },
      { value: "SCADA / MES", label: "Ignition, OPC UA & MQTT", icon: "Database" },
      { value: "<10ms P2P", label: "ESP32 Mesh & Fieldbuses", icon: "Radio" },
      { value: "OpenCV / Sick", label: "Vision & Optical Inspection", icon: "Cpu" },
    ],
    pl: [
      { value: "IEC 61131-3", label: "Structured Text & Sterowanie", icon: "Cpu" },
      { value: "SCADA / MES", label: "Ignition, OPC UA & MQTT", icon: "Database" },
      { value: "<10ms P2P", label: "Mesh ESP32 & Magistrale", icon: "Radio" },
      { value: "OpenCV / Sick", label: "Wizja & Inspekcja Optyczna", icon: "Cpu" },
    ],
  },
  business: {
    en: [
      { value: "+33% OEE", label: "Plant Throughput Increase", icon: "TrendingUp" },
      { value: "71.1k PLN", label: "Annual Gas Fuel Savings", icon: "Zap" },
      { value: "-40%", label: "Unscheduled Downtime Cut", icon: "ShieldCheck" },
      { value: "120 ECTS", label: "M.Sc. Management (ISO / Lean)", icon: "Server" },
    ],
    pl: [
      { value: "+33% OEE", label: "Wzrost Przepustowości Linii", icon: "TrendingUp" },
      { value: "71.1k PLN", label: "Roczne Oszczędności Gazu", icon: "Zap" },
      { value: "-40%", label: "Redukcja Mikroprzestojów", icon: "ShieldCheck" },
      { value: "120 ECTS", label: "Mgr Zarządzania (ISO / Lean)", icon: "Server" },
    ],
  },
};

// ─── DUAL-PERSPECTIVE VALUE CARD OVERLAYS ───────────────────
export interface PerspectiveOverlay {
  metric: string;
  metricLabel: string;
  description: string;
}

export const VALUE_CARD_PERSPECTIVES: Record<Perspective, Record<"en" | "pl", Record<string, PerspectiveOverlay>>> = {
  engineer: {
    en: {
      "hardware-robotics": {
        metric: "IEC 61131-3 (ST)",
        metricLabel: "Controls & Prototyping",
        description: "Controls engineering & machine prototyping: Siemens S7 & Beckhoff PLC programming in Structured Text (ST), servo motion drives, OpenCV/Sick machine vision, EPLAN schematics, and Factory I/O 3D virtual commissioning.",
      },
      "embedded-mesh": {
        metric: "ESP32 & STM32",
        metricLabel: "Embedded MCUs & IoT",
        description: "Production firmware on 32-bit MCUs (ESP32-C6 RISC-V, STM32) and FreeRTOS: custom hardware interface modules, zero-router P2P wireless mesh (<10ms), RS485 fieldbuses, and Linux edge gateways.",
      },
      "industrial-mes": {
        metric: "Ignition & MES",
        metricLabel: "IMS, SCADA & Data",
        description: "Designing and deploying SCADA solutions (Ignition / GE iFix), integrating manufacturing equipment with MES, AVEVA PI historians, relational SQL databases, and Python FastAPI telemetry streams.",
      },
      "system-reliability": {
        metric: "RS-232 & GPIB",
        metricLabel: "Measurement & Quality",
        description: "Automated test & measurement software (Python, C#) interfacing instruments via RS-232, USB, Ethernet, and GPIB. Statistical process control (MSA, Gage R&R, SPC, DOE), machine safety (Kat. 3/4), and Zero Punch Loss.",
      },
    },
    pl: {
      "hardware-robotics": {
        metric: "IEC 61131-3 (ST)",
        metricLabel: "Sterowanie & Prototypowanie",
        description: "Inżynieria sterowania i budowa maszyn prototypowych: programowanie PLC Siemens S7 i Beckhoff w Structured Text (ST), napędy serwo, wizja maszynowa OpenCV/Sick, schematy EPLAN i wirtualne uruchomienia w Factory I/O.",
      },
      "embedded-mesh": {
        metric: "ESP32 & STM32",
        metricLabel: "Mikrokontrolery & IoT",
        description: "Firmware wbudowany na MCU 32-bit (ESP32-C6 RISC-V, STM32) i FreeRTOS: autorskie moduły sprzętowe, bezrouterowa sieć mesh P2P (<10ms), magistrale RS-485 i przemysłowe bramki Linux Edge.",
      },
      "industrial-mes": {
        metric: "Ignition & MES",
        metricLabel: "IMS, SCADA & Bazy Danych",
        description: "Projektowanie i wdrażanie systemów SCADA (Ignition / GE iFix), integracja maszyn z MES, archiwizatory AVEVA PI, relacyjne bazy danych SQL oraz asynchroniczne potoki telemetrii w Python FastAPI.",
      },
      "system-reliability": {
        metric: "RS-232 & GPIB",
        metricLabel: "Pomiary & Kontrola Jakości",
        description: "Zautomatyzowane oprogramowanie pomiarowe (Python, C#) łączące aparaturę przez RS-232, USB, Ethernet i GPIB. Statystyczna kontrola procesu (MSA, Gage R&R, SPC, DOE), bezpieczeństwo maszyn (Kat. 3/4) i standard Zero Punch Loss.",
      },
    },
  },
  business: {
    en: {
      "hardware-robotics": {
        metric: "+33% OEE",
        metricLabel: "Line Throughput",
        description: "Machine cyclogram & PLC logic optimization (San-Pajda, Goodvalley) eliminating micro-downtime (-40%) and delivering 71,124 PLN/year verified energy savings.",
      },
      "embedded-mesh": {
        metric: "99.2%+",
        metricLabel: "Hardware Availability",
        description: "Zero external Wi-Fi router dependency ensures continuous autonomous operation, sensor telemetry, and edge diagnostics in harsh factory RF environments.",
      },
      "industrial-mes": {
        metric: "≤12h",
        metricLabel: "Order Fulfillment SLA",
        description: "Automated end-to-end connectivity from customer orders to machine execution queues, enabling real-time OEE visibility and high-throughput dispatching.",
      },
      "system-reliability": {
        metric: "Zero Defect",
        metricLabel: "Quality & Safety Standard",
        description: "Rigorous statistical qualification (MSA, Gage R&R, SPC), Category 3/4 safety interlocks, and transactional offline persistence delivering 100% data integrity.",
      },
    },
    pl: {
      "hardware-robotics": {
        metric: "+33% OEE",
        metricLabel: "Przepustowość Linii",
        description: "Optymalizacja cyklogramów maszyn i logiki PLC (Siemens S7) w San-Pajda i Goodvalley, redukcja mikroprzestojów (-40%) i 71 124 PLN/rok potwierdzonych oszczędności gazu.",
      },
      "embedded-mesh": {
        metric: "99.2%+",
        metricLabel: "Dostępność Sprzętowa",
        description: "Brak zależności od zewnętrznego routera Wi-Fi gwarantuje nieprzerwaną autonomiczną pracę, telemetrię czujników i diagnostykę w warunkach silnych zakłóceń EM.",
      },
      "industrial-mes": {
        metric: "≤12h",
        metricLabel: "SLA Realizacji Zleceń",
        description: "Automatyczny przepływ od zamówienia klienta do kolejki wykonawczej obrabiarki, zapewniający pełną widoczność OEE i szybką realizację zleceń.",
      },
      "system-reliability": {
        metric: "Zero Usterek",
        metricLabel: "Standard Jakości & Bezpieczeństwa",
        description: "Rygorystyczna kwalifikacja statystyczna (MSA, Gage R&R, SPC), blokady bezpieczeństwa Kat. 3/4 oraz transakcyjna baza offline zapewniająca 100% integralności danych.",
      },
    },
  },
};

export interface Project {
  id: string;
  title: string;
  category: string;
  tags: string[];
  shortDescription: string;
  fullDescription: string;
  metrics: { label: string; value: string }[];
  accentColor: string;
}

export interface SkillItem {
  name: string;
  badge: "Core" | "Advanced" | "Proficient";
  experience: string;
  icon?: string;
}

export interface SkillTab {
  id: string;
  label: string;
  skills: SkillItem[];
}

export interface EducationItem {
  degree: string;
  field: string;
  institution: string;
  location: string;
  years: string;
  description: string;
  accentColor: string;
}

export interface Language {
  name: string;
  level: string;
  flag: string;
  color: string;
}

export interface ValueCard {
  id: string;
  icon: string;
  title: string;
  description: string;
  metric: string;
  metricLabel: string;
  tags: string[];
  accentColor: string;
  span?: "wide" | "tall" | "normal";
}

export type ExpoAlignmentId =
  | "automation-plc"
  | "embedded-mesh"
  | "wfm-operations"
  | "hardware-mobile"
  | "world-of-ai"
  | "hr-tech"
  | "cyber-security"
  | "data-center";

export interface ExpoAlignment {
  id: ExpoAlignmentId;
  expoName: string;
  badge: string;
  vector: string;
  challenge: string;
  solution: string;
  metric: string;
  metricLabel: string;
  stack: string[];
  proofSystems: string[];
  ctaText: string;
  ctaTargetId: string;
}

export interface ConversionOffer {
  id: "industrial" | "startup" | "recruiter";
  targetAudience: string;
  title: string;
  description: string;
  deliverables: string[];
  badge: string;
  actionText: string;
  actionUrl: string;
}

// ─── CONTACT INFORMATION & SOCIAL LINKS ─────────────────────
export const SOCIAL_LINKS = {
  linkedin: "https://linkedin.com/in/roman-deyneko",
  github: "https://github.com/NeKoRoM",
  email: "mailto:m.pnikut@gmail.com",
  telegram: "https://t.me/NeKoRoM",
  phone: "+48 791 265 019",
  tel: "tel:+48791265019",
  whatsapp: "https://wa.me/48791265019",
};

// ─── STATS ──────────────────────────────────────────────────
export const STATS: Record<"en" | "pl", Stat[]> = {
  en: [
    { value: "IEC 61131-3", label: "PLC Structured Text (ST)", icon: "Cpu" },
    { value: "SCADA / MES", label: "Ignition, OPC UA & MQTT", icon: "Database" },
    { value: "<10ms", label: "ESP32 Mesh & Fieldbuses", icon: "Radio" },
    { value: "OpenCV / Sick", label: "Vision & Metrology", icon: "Cpu" },
  ],
  pl: [
    { value: "IEC 61131-3", label: "Structured Text (ST) PLC", icon: "Cpu" },
    { value: "SCADA / MES", label: "Ignition, OPC UA & MQTT", icon: "Database" },
    { value: "<10ms", label: "Mesh ESP32 & Magistrale", icon: "Radio" },
    { value: "OpenCV / Sick", label: "Wizja & Metrologia", icon: "Cpu" },
  ],
};

// ─── VALUE PROPOSITION CARDS ────────────────────────────────
export const VALUE_CARDS: Record<"en" | "pl", ValueCard[]> = {
  en: [
    {
      id: "hardware-robotics",
      icon: "Crosshair",
      title: "Controls Engineering, PLC (ST) & Machine Prototyping",
      description:
        "Controls development from concept to functional prototype: Siemens S7 & Beckhoff PLC programming in Structured Text (IEC 61131-3), servo motion drives, OpenCV/Sick optical inspection, and Factory I/O 3D virtual commissioning.",
      metric: "IEC 61131-3",
      metricLabel: "Controls & Prototyping",
      tags: ["Structured Text (ST)", "Siemens S7", "Beckhoff", "Motion & Servos", "OpenCV / Sick", "Factory I/O"],
      accentColor: "indigo",
      span: "wide",
    },
    {
      id: "embedded-mesh",
      icon: "Radio",
      title: "Embedded Microcontrollers, Custom Modules & IoT",
      description:
        "Production firmware on 32-bit MCUs (ESP32-C6 RISC-V, STM32) with FreeRTOS: custom hardware interface modules, zero-router P2P wireless mesh (<10ms), RS485 fieldbuses, and hardened Linux edge gateways.",
      metric: "<10ms",
      metricLabel: "Packet Latency",
      tags: ["ESP32-C6 / STM32", "FreeRTOS", "Custom PCB Modules", "RS-485 / Modbus", "P2P Mesh <10ms"],
      accentColor: "cyan",
      span: "normal",
    },
    {
      id: "industrial-mes",
      icon: "Database",
      title: "IMS Architecture, SCADA Platforms & MES Integration",
      description:
        "Designing and deploying SCADA solutions (Ignition / GE iFix), integrating manufacturing equipment with MES, AVEVA PI historians, relational SQL databases, and real-time Python FastAPI telemetry streams.",
      metric: "Ignition & MES",
      metricLabel: "OPC UA, MQTT & SQL",
      tags: ["Ignition SCADA", "MES Integration", "OPC UA / MQTT", "Python / SQL", "AVEVA PI Historian"],
      accentColor: "violet",
      span: "normal",
    },
    {
      id: "system-reliability",
      icon: "Shield",
      title: "Measurement Systems, Instrument Interfacing & Quality",
      description:
        "Automated test & measurement software (Python, C#) interfacing instruments via RS-232, USB, Ethernet, and GPIB. Statistical process control (MSA, Gage R&R, SPC, DOE), machine safety (Kat. 3/4), and Zero Punch Loss.",
      metric: "RS-232 & GPIB",
      metricLabel: "Automated Test & SPC",
      tags: ["RS-232 / USB / GPIB", "Python & C# Test SW", "Statistical MSA / SPC", "Kat. 3/4 Safety", "OEE Optimization"],
      accentColor: "emerald",
      span: "wide",
    },
  ],
  pl: [
    {
      id: "hardware-robotics",
      icon: "Crosshair",
      title: "Inżynieria Sterowania (Controls), PLC (ST) & Prototypowanie",
      description:
        "Rozwój układów sterowania od koncepcji po działający prototyp: programowanie PLC Siemens S7 i Beckhoff w Structured Text (IEC 61131-3), napędy serwo, inspekcja optyczna OpenCV/Sick i wirtualne uruchomienia Factory I/O.",
      metric: "IEC 61131-3",
      metricLabel: "Sterowanie & Prototypy",
      tags: ["Structured Text (ST)", "Siemens S7", "Beckhoff", "Napędy Serwo", "OpenCV / Sick", "Factory I/O"],
      accentColor: "indigo",
      span: "wide",
    },
    {
      id: "embedded-mesh",
      icon: "Radio",
      title: "Mikrokontrolery Wbudowane, Moduły Sprzętowe & IoT",
      description:
        "Oprogramowanie układowe na MCU 32-bit (ESP32-C6 RISC-V, STM32) z FreeRTOS: autorskie moduły interfejsowe, bezrouterowa sieć mesh P2P (<10ms), magistrale RS-485 i przemysłowe bramki Linux Edge.",
      metric: "<10ms",
      metricLabel: "Opóźnienie Pakietu",
      tags: ["ESP32-C6 / STM32", "FreeRTOS", "Autorskie Moduły PCB", "RS-485 / Modbus", "Mesh P2P <10ms"],
      accentColor: "cyan",
      span: "normal",
    },
    {
      id: "industrial-mes",
      icon: "Database",
      title: "Architektura IMS, Platformy SCADA & Integracja MES",
      description:
        "Projektowanie i wdrażanie systemów SCADA (Ignition / GE iFix), integracja maszyn produkcyjnych z MES, archiwizatory AVEVA PI, relacyjne bazy danych SQL oraz telemetria w Python FastAPI.",
      metric: "Ignition & MES",
      metricLabel: "OPC UA, MQTT & SQL",
      tags: ["Ignition SCADA", "Integracja MES", "OPC UA / MQTT", "Python / SQL", "AVEVA PI Historian"],
      accentColor: "violet",
      span: "normal",
    },
    {
      id: "system-reliability",
      icon: "Shield",
      title: "Systemy Pomiarowe, Interfejsy Przyrządów & Jakość",
      description:
        "Zautomatyzowane oprogramowanie pomiarowe (Python, C#) łączące aparaturę przez RS-232, USB, Ethernet i GPIB. Statystyczna kontrola procesu (MSA, Gage R&R, SPC, DOE), bezpieczeństwo maszyn (Kat. 3/4) i standard Zero Punch Loss.",
      metric: "RS-232 & GPIB",
      metricLabel: "Pomiary & Statystyka SPC",
      tags: ["RS-232 / USB / GPIB", "Python & C# Testy", "Statystyka MSA / SPC", "Bezpieczeństwo Kat. 3/4", "Optymalizacja OEE"],
      accentColor: "emerald",
      span: "wide",
    },
  ],
};

// ─── CASE STUDIES ───────────────────────────────────────────
export const PROJECTS: Record<"en" | "pl", Project[]> = {
  en: [
    {
      id: "san-pajda-automation",
      title: "San-Pajda: Turbomixer SCADA & Oven Energy Optimization",
      category: "Lead Industrial Automation Engineer (Fabryka Ciastek San-Pajda)",
      tags: ["Siemens S7", "Turbomixer SCADA", "Oven Optimization", "Throughput +33%", "71.1k PLN/yr Savings", "Gantt 57d"],
      shortDescription:
        "Engineered Turbomixer control architecture (57-day deployment, 25.4k PLN CAPEX) and optimized meringue gas oven baking lines, achieving +33% throughput and 71,124 PLN/yr gas savings.",
      fullDescription:
        "As Lead Industrial Automation Engineer at Fabryka Ciastek San-Pajda Sp. z o.o. in Jarosław, architected and executed the end-to-end Turbomixer continuous aeration integration and gas baking oven modernization. Deployed Siemens S7 PLC controls and upper-level SCADA supervision on a strict 57-day Gantt timeline under 25,400 PLN direct CAPEX. Refactored gas burner PID curves and conveyor baking speed for meringue production, achieving a +33% oven capacity increase and 71,124 PLN/year verified gas fuel savings.",
      metrics: [
        { label: "Throughput", value: "+33%" },
        { label: "Gas Savings", value: "71.1k PLN/yr" },
        { label: "Turbomixer CAPEX", value: "25.4k PLN" },
        { label: "Timeline", value: "57 Days" },
      ],
      accentColor: "amber",
    },
    {
      id: "goodvalley-automation",
      title: "Goodvalley: Food Processing Lines, MES & Mesh Automation",
      category: "Industrial Automation & Commissioning Engineer (Goodvalley)",
      tags: ["Siemens S7", "Plant MES", "workTime WFM", "ESP-NOW Mesh", "Energy Telemetry", "Warehouse WMS"],
      shortDescription:
        "Commissioned processing lines (Siemens S7, -40% downtime), deployed plant MES & workTime WFM, engineered ESP-NOW mesh telemetry, energy meters readout, and warehouse picking software.",
      fullDescription:
        "Conducted industrial automation commissioning, electrical diagnostics, and Siemens S7 PLC software refactoring across meat processing and multi-stage packaging lines at Goodvalley Agro-Industrial Complex in Przechlewo (-40% micro-downtime, 99.4% stability). Architected and deployed the plant MES platform and workTime WFM shift dispatching, engineered low-latency ESP-NOW wireless mesh telemetry, automated industrial energy meter data acquisition, and developed custom warehouse management software for spare parts and tool picking.",
      metrics: [
        { label: "Downtime", value: "-40%" },
        { label: "Architecture", value: "MES & Mesh" },
        { label: "Facility", value: "Przechlewo" },
        { label: "Line Stability", value: "99.4%" },
      ],
      accentColor: "indigo",
    },
    {
      id: "wfm-industrial-mes",
      title: "WFM & Industrial MES Platform",
      category: "Industrial Software & Dispatching",
      tags: ["Python FastAPI", "React 19", "HTML5 Canvas", "Raspberry Pi", "Realtime Queues", "MES"],
      shortDescription:
        "End-to-end manufacturing execution system connecting factory floor telemetry, interactive Canvas floor plans, and production queues.",
      fullDescription:
        "Architected an industrial Manufacturing Execution System (MES) designed to coordinate workshop machinery, operator workflows, and real-time order dispatching. Features a responsive React 19 Canvas floor plan displaying live station states and spindle RPM telemetry. The asynchronous Python FastAPI backend orchestrates production jobs from intake to machine execution, enabling same-day parcel dispatch SLAs under 12 hours.",
      metrics: [
        { label: "Order SLA", value: "≤12h" },
        { label: "Floor Plan", value: "React 19 Canvas" },
        { label: "Backend", value: "FastAPI Async" },
        { label: "Architecture", value: "MES Dispatch" },
      ],
      accentColor: "emerald",
    },
    {
      id: "embedded-mesh-iot",
      title: "Distributed Embedded Mesh & Edge IoT",
      category: "Embedded Firmware & Protocols",
      tags: ["ESP32-C6", "PlatformIO", "ESP-NOW", "RS485", "Wiegand", "FreeRTOS"],
      shortDescription:
        "Zero-router low-latency wireless mesh and access control controllers for resilient industrial environments.",
      fullDescription:
        "Engineered ultra-low-latency peer-to-peer (P2P) mesh networks on ESP32-C6 microcontrollers utilizing the ESP-NOW protocol. Eliminates reliance on external Wi-Fi access points and routers, guaranteeing uninterrupted communication and sensor telemetry across industrial workshops. Integrated RS485 industrial buses and Wiegand access readers with sub-10ms packet delivery.",
      metrics: [
        { label: "Protocol", value: "ESP-NOW P2P" },
        { label: "MCU", value: "ESP32-C6" },
        { label: "System Uptime", value: "≥99.2%" },
        { label: "Packet Latency", value: "<10ms" },
      ],
      accentColor: "cyan",
    },
  ],
  pl: [
    {
      id: "san-pajda-automation",
      title: "San-Pajda: SCADA Turbomikser & Optymalizacja Energetyczna Pieca",
      category: "Główny Inżynier Automatyk (Fabryka Ciastek San-Pajda)",
      tags: ["Siemens S7", "SCADA Turbomikser", "Optymalizacja Pieca", "Wydajność +33%", "71.1k PLN/rok", "Gantt 57d"],
      shortDescription:
        "Zaprojektowałem architekturę sterowania turbomikserem (wdrożenie w 57 dni, 25.4k PLN CAPEX) oraz zoptymalizowałem linię pieca gazowego bezów (+33% wydajności, 71 124 PLN/rok oszczędności).",
      fullDescription:
        "Jako Główny Inżynier Automatyk w Fabryce Ciastek San-Pajda Sp. z o.o. w Jarosławiu zaprojektowałem i wdrożyłem układ napowietrzania ciasta Turbomixer oraz zoptymalizowałem proces wypieku w piecu gazowym. Zrealizowałem integrację sterowników Siemens S7 PLC i nadrzędnego systemu SCADA w rygorystycznym harmonogramie 57 dni (CAPEX: 25 400 PLN). Optymalizacja krzywych PID palników i prędkości pieca przyniosła wzrost wydajności o +33% oraz 71 124 PLN/rok udokumentowanych oszczędności gazu.",
      metrics: [
        { label: "Wydajność Linii", value: "+33%" },
        { label: "Oszczędność Gazu", value: "71.1k PLN/rok" },
        { label: "CAPEX Turbomiksera", value: "25.4k PLN" },
        { label: "Czas Realizacji", value: "57 Dni" },
      ],
      accentColor: "amber",
    },
    {
      id: "goodvalley-automation",
      title: "Goodvalley: Linie Przetwórstwa, MES & Automatyzacja Mesh",
      category: "Inżynier ds. Automatyzacji i Uruchomień Przemysłowych (Goodvalley)",
      tags: ["Siemens S7", "Platforma MES", "workTime WFM", "ESP-NOW Mesh", "Telemetria Energii", "System Magazynowy"],
      shortDescription:
        "Uruchomienia linii (Siemens S7, -40% przestojów), wdrożenie platformy MES i workTime WFM, telemetria mesh ESP-NOW, odczyt liczników energii i program magazynu części.",
      fullDescription:
        "Prowadzenie uruchomień automatyki przemysłowej, diagnostyki elektrycznej i refaktoringu programów PLC Siemens S7 na liniach przetwórstwa mięsnego i stacjach pakowania w kompleksie Goodvalley w Przechlewie (-40% mikroprzestojów, 99.4% stabilności). Zaprojektowałem i wdrożyłem zakładową platformę MES oraz dyspozytornię workTime WFM, rozwinąłem bezprzewodową sieć telemetryczną mesh ESP-NOW (<10ms), zautomatyzowałem zczytywanie przemysłowych liczników energii oraz stworzyłem dedykowany program magazynowy do ewidencji i pobierania części zamiennych/narzędzi.",
      metrics: [
        { label: "Przestoje", value: "-40%" },
        { label: "Architektura", value: "MES & Mesh" },
        { label: "Zakład", value: "Przechlewo" },
        { label: "Stabilność Linii", value: "99.4%" },
      ],
      accentColor: "indigo",
    },
    {
      id: "wfm-industrial-mes",
      title: "WFM & Przemysłowa Platforma MES",
      category: "Oprogramowanie Przemysłowe & Dyspozytornia",
      tags: ["Python FastAPI", "React 19", "HTML5 Canvas", "Raspberry Pi", "Kolejki Zleceń", "MES"],
      shortDescription:
        "Kompleksowy system realizacji produkcji łączący telemetrię parku maszynowego, interaktywny plan hali na Canvas i kolejki zleceń.",
      fullDescription:
        "Zaprojektowałem i wdrożyłem przemysłowy system klasy MES koordynujący pracę maszyn CNC, operatorów i automatyczne kolejkowanie zleceń. System oferuje interaktywny plan hali w React 19 Canvas z odświeżaniem statusów maszyn i telemetrii obrotów wrzeciona w czasie rzeczywistym. Asynchroniczny backend w Python FastAPI zarządza zleceniami od wpłynięcia do fizycznego wykonania na maszynie, zapewniając realizację wysyłki w czasie poniżej 12 godzin.",
      metrics: [
        { label: "SLA Wysyłki", value: "≤12h" },
        { label: "Plan Hali", value: "React 19 Canvas" },
        { label: "Backend", value: "FastAPI Async" },
        { label: "Architektura", value: "Kolejkowanie MES" },
      ],
      accentColor: "emerald",
    },
    {
      id: "embedded-mesh-iot",
      title: "Rozproszony Mesh Wbudowany & Edge IoT",
      category: "Firmware Wbudowany & Protokoły",
      tags: ["ESP32-C6", "PlatformIO", "ESP-NOW", "RS485", "Wiegand", "FreeRTOS"],
      shortDescription:
        "Bezrouterowa, niskolatencyjna sieć kratowa i kontrolery kontroli dostępu dla wymagających środowisk przemysłowych.",
      fullDescription:
        "Opracowałem niskolatencyjne sieci kratowe P2P na mikrokontrolerach ESP32-C6 z wykorzystaniem protokołu ESP-NOW. Rozwiązanie eliminuje zależność od zewnętrznych routerów Wi-Fi, gwarantując niezawodną łączność i telemetrię czujników w trudnych warunkach zakłóceń elektromagnetycznych. Zintegrowano magistrale przemysłowe RS485 i protokoły Wiegand z czasem dostarczania pakietów poniżej 10 ms.",
      metrics: [
        { label: "Protokół", value: "ESP-NOW P2P" },
        { label: "MCU", value: "ESP32-C6" },
        { label: "Dostępność", value: "≥99.2%" },
        { label: "Opóźnienie", value: "<10ms" },
      ],
      accentColor: "cyan",
    },
  ],
};

// ─── DOMAIN & INDUSTRY ALIGNMENTS (ENGINEERING VECTORS) ────────
export const EXPO_ALIGNMENTS: Record<"en" | "pl", ExpoAlignment[]> = {
  en: [
    {
      id: "automation-plc",
      expoName: "Controls Engineering & Machine Prototyping",
      badge: "Structured Text & Siemens S7",
      vector: "PLC Structured Text (IEC 61131-3), Servo Motion & 3D Virtual Commissioning",
      challenge:
        "Developing robust control systems for new custom machinery, eliminating sensor bounce and timing bottlenecks, and preventing costly downtime during on-site commissioning.",
      solution:
        "Hands-on development from concept to prototype: PLC programming in Structured Text (IEC 61131-3) on Siemens S7-1200/1500 (TIA Portal) and Beckhoff; servo drive and motion control; 3D virtual commissioning in Factory I/O (PLCSIM / Modbus TCP / OPC UA) delivering -40% micro-stoppages at Goodvalley and +33% throughput at San-Pajda; EPLAN schematics and optical inspection.",
      metric: "-40% / +33%",
      metricLabel: "Downtime Cut & Throughput Gain",
      stack: ["Siemens S7 (TIA Portal)", "Structured Text (ST)", "Beckhoff / Omron", "OpenCV & Sick Vision", "EPLAN Electric P8", "Factory I/O"],
      proofSystems: ["San-Pajda Turbomixer", "Goodvalley Packaging Lines", "Colorland Virtual Twin"],
      ctaText: "Explore Controls & Machine Prototyping",
      ctaTargetId: "san-pajda-automation",
    },
    {
      id: "embedded-mesh",
      expoName: "Embedded Microcontrollers & Fieldbuses",
      badge: "ESP32, STM32 & FreeRTOS",
      vector: "32-bit MCU Firmware, Custom Electronic Modules & Low-Latency Mesh",
      challenge:
        "Unreliable corporate Wi-Fi in harsh factory RF environments, lack of deterministic edge sensor acquisition, and interfacing legacy machinery with microcontrollers.",
      solution:
        "Custom electronic interface modules and production firmware on 32-bit MCUs (ESP32-C6 RISC-V, STM32) with FreeRTOS: decentralized peer-to-peer (P2P) wireless mesh (ESP-NOW) delivering sub-10ms packet latency without external routers; hardened Raspberry Pi edge gateway with Read-Only Rootfs; RS485 and Modbus RTU serial buses.",
      metric: "<10ms",
      metricLabel: "P2P Mesh Delivery Latency",
      stack: ["ESP32-C6 (RISC-V)", "STM32 / FreeRTOS", "Custom Interface PCBs", "RS-485 / Modbus RTU", "ESP-NOW Protocol"],
      proofSystems: ["c6 / espProg Nodes", "espNow Multi-Hop", "rpi2 IoT Gateway"],
      ctaText: "Explore Embedded MCUs & Fieldbuses",
      ctaTargetId: "embedded-mesh-iot",
    },
    {
      id: "wfm-operations",
      expoName: "IMS, SCADA & Industrial MES Architecture",
      badge: "Ignition SCADA, OPC UA & MQTT",
      vector: "Manufacturing Information Systems, Plant Telemetry & Data Historians",
      challenge:
        "Isolated machine controllers, missing production floor telemetry, unrecorded operational data during network interruptions, and manual energy monitoring.",
      solution:
        "Comprehensive IMS and SCADA architecture (Ignition / GE iFix): shop-floor machine integration via OPC UA, MQTT (Sparkplug B), and Modbus TCP; plant MES platform with asynchronous Python FastAPI queues; AVEVA PI historian and MS SQL/PostgreSQL databases; automated energy telemetry and transactional Zero Punch Loss standard.",
      metric: "100%",
      metricLabel: "Data Integrity & Zero Punch Loss",
      stack: ["Ignition SCADA", "MES Integration", "OPC UA & MQTT", "AVEVA PI Historian", "Python / FastAPI", "MS SQL Server"],
      proofSystems: ["workTime WFM", "rpi2 Gateway", "Goodvalley Production Ops"],
      ctaText: "Explore IMS, SCADA & MES Architecture",
      ctaTargetId: "wfm-industrial-mes",
    },
    {
      id: "hardware-mobile",
      expoName: "Measurement Systems, Instruments & PC Software",
      badge: "RS-232, USB, GPIB & Python/C#",
      vector: "Automated Test Software, Instrument Interfacing & Statistical Quality (MSA/SPC)",
      challenge:
        "Manual test processes, lack of automated instrument communication (OTDR, microscopes, power meters), and uncharacterized measurement variation on high-precision assemblies.",
      solution:
        "Automated measurement and test software solutions (Python, C# .NET) interfacing benchtop instruments over RS-232, USB Serial, GPIB, and Ethernet sockets. Rigorous statistical process control (MSA, Gage R&R, SPC, DOE), machine vision (OpenCV) for micro-geometry inspection, and real-time React 19 Canvas visualization.",
      metric: "60 FPS / <10ms",
      metricLabel: "Canvas Render & Protocol Response",
      stack: ["Python & C# Test Apps", "RS-232 / USB / GPIB", "Statistical MSA & SPC", "Camera Optical Inspection", "Zero Punch Loss"],
      proofSystems: ["MostCentrService / KasaMobile", "wiegandReader & rs485", "factory 2D Canvas Twin"],
      ctaText: "Explore Measurement & Test Systems",
      ctaTargetId: "wfm-industrial-mes",
    },
  ],
  pl: [
    {
      id: "automation-plc",
      expoName: "Inżynieria Sterowania (Controls) & Prototypowanie",
      badge: "Structured Text & Siemens S7",
      vector: "Structured Text (IEC 61131-3), Napędy Serwo & Wirtualne Uruchomienia 3D",
      challenge:
        "Projektowanie niezawodnych układów sterowania dla nowych maszyn prototypowych, eliminacja mikroprzestojów oraz unikanie kosztownych postojów podczas uruchomień na obiekcie.",
      solution:
        "Rozwój maszyn od koncepcji po prototyp: programowanie PLC w Structured Text (IEC 61131-3) na Siemens S7-1200/1500 (TIA Portal) i Beckhoff; napędy serwo i falowniki; wirtualne uruchomienia 3D w Factory I/O (PLCSIM / Modbus TCP / OPC UA) redukujące mikroprzestoje o -40% w Goodvalley i zwiększające wydajność o +33% w San-Pajda; schematy EPLAN i inspekcja optyczna.",
      metric: "-40% / +33%",
      metricLabel: "Redukcja Przestojów & Wzrost Wydajności",
      stack: ["Siemens S7 (TIA Portal)", "Structured Text (ST)", "Beckhoff / Omron", "OpenCV & Sick Vision", "EPLAN Electric P8", "Factory I/O"],
      proofSystems: ["Turbomikser San-Pajda", "Linie Pakujące Goodvalley", "Wirtualny Bliźniak Colorland"],
      ctaText: "Zobacz Inżynierię Sterowania & Prototypowanie",
      ctaTargetId: "san-pajda-automation",
    },
    {
      id: "embedded-mesh",
      expoName: "Mikrokontrolery Wbudowane & Magistrale Obiektowe",
      badge: "ESP32, STM32 & FreeRTOS",
      vector: "Firmware na MCU 32-bit, Autorskie Płytki Interfejsowe & Mesh <10ms",
      challenge:
        "Niestabilne zakładowe Wi-Fi w halach przemysłowych, brak deterministycznego zbierania danych z czujników oraz trudności w integracji starszych maszyn z elektroniką.",
      solution:
        "Projektowanie autorskich modułów sprzętowych i firmware na MCU 32-bit (ESP32-C6 RISC-V, STM32) z FreeRTOS: zdecentralizowana sieć kratowa P2P (ESP-NOW) o opóźnieniach <10ms bez zewnętrznego routera; przemysłowa bramka Raspberry Pi z partycją Read-Only Rootfs; magistrale szeregowe RS-485 i Modbus RTU.",
      metric: "<10ms",
      metricLabel: "Opóźnienie Transmisji Mesh P2P",
      stack: ["ESP32-C6 (RISC-V)", "STM32 / FreeRTOS", "Autorskie Płytki PCB", "RS-485 / Modbus RTU", "Protokół ESP-NOW"],
      proofSystems: ["Węzły c6 / espProg", "Mesh Multi-Hop espNow", "Bramka IoT rpi2"],
      ctaText: "Zobacz Mikrokontrolery & Magistrale",
      ctaTargetId: "embedded-mesh-iot",
    },
    {
      id: "wfm-operations",
      expoName: "Architektura IMS, SCADA & Przemysłowy MES",
      badge: "Ignition SCADA, OPC UA & MQTT",
      vector: "Systemy Danych Produkcyjnych, Telemetria & Bazy Historian",
      challenge:
        "Odizolowane sterowniki maszyn, brak ciągłej telemetrii wydajności, utrata danych produkcyjnych przy awariach sieci oraz ręczny monitoring zużycia energii.",
      solution:
        "Kompleksowa architektura systemów IMS i SCADA (Ignition / GE iFix): integracja parku maszynowego przez OPC UA, MQTT (Sparkplug B) i Modbus TCP; platforma MES z asynchronicznymi kolejkami w Python FastAPI; archiwizatory AVEVA PI i bazy MS SQL/PostgreSQL; telemetria liczników energii i standard Zero Punch Loss.",
      metric: "100%",
      metricLabel: "Integralność Danych & Zero Punch Loss",
      stack: ["Ignition SCADA", "Integracja MES", "OPC UA & MQTT", "AVEVA PI Historian", "Python / FastAPI", "MS SQL Server"],
      proofSystems: ["workTime WFM", "Bramka rpi2", "Operacje Produkcyjne Goodvalley"],
      ctaText: "Zobacz Architekturę IMS, SCADA & MES",
      ctaTargetId: "wfm-industrial-mes",
    },
    {
      id: "hardware-mobile",
      expoName: "Systemy Pomiarowe, Aparatura & Aplikacje PC",
      badge: "RS-232, USB, GPIB & Python/C#",
      vector: "Zautomatyzowany Soft Pomiarowy, Interfejsy Przyrządów & Statystyka MSA/SPC",
      challenge:
        "Ręczne procedury pomiarowe, brak automatycznej akwizycji danych z przyrządów (mierniki optyczne, mikroskopy, czujniki) oraz nieokreślona powtarzalność pomiarów.",
      solution:
        "Oprogramowanie do automatyzacji pomiarów i testów (Python, C# .NET) komunikujące się z aparaturą przez porty RS-232, USB Serial, GPIB i gniazda Ethernet. Statystyczna ocena systemów pomiarowych (MSA, Gage R&R, SPC, DOE), wizja komputerowa (OpenCV) do inspekcji mikrometrycznej oraz interaktywny pulpit w React 19 Canvas.",
      metric: "60 FPS / <10ms",
      metricLabel: "Render Canvas & Odpowiedź Magistrali",
      stack: ["Python & C# Testy", "RS-232 / USB / GPIB", "Statystyka MSA & SPC", "Optyczna Inspekcja Wizyjna", "Zero Punch Loss"],
      proofSystems: ["MostCentrService / KasaMobile", "Mosty wiegandReader & rs485", "Cyfrowy Bliźniak 2D factory"],
      ctaText: "Zobacz Systemy Pomiarowe & Aparaturę",
      ctaTargetId: "wfm-industrial-mes",
    },
  ],
};

// ─── CONVERSION OFFERS (THE IRRESISTIBLE OFFER) ─────────────
export const CONVERSION_OFFERS: Record<"en" | "pl", ConversionOffer[]> = {
  en: [
    {
      id: "industrial",
      targetAudience: "Manufacturing & Machine Builders",
      badge: "Controls & Automation Audit",
      title: "45-Minute Line & Controls Engineering Audit",
      description:
        "During a focused technical session, we will review your machine cycle diagrams, Siemens S7 / Beckhoff ST logic, sensor timing, and line interlocks to identify 2–3 immediate micro-stoppages, cycle bottlenecks, or speed leaks.",
      deliverables: [
        "Identification of 2–3 micro-downtime causes & sensor lag",
        "Actionable PLC Structured Text & motion optimization plan",
        "Estimated cycle time reduction and line throughput gain",
      ],
      actionText: "Request 45-Min Controls Audit",
      actionUrl: "https://t.me/NeKoRoM?text=Hello%20Roman,%20I%20would%20like%20to%20request%20the%2045-Minute%20Controls%20Audit.",
    },
    {
      id: "startup",
      targetAudience: "IMS, SCADA & Measurement Systems",
      badge: "IMS Architecture & Prototyping",
      title: "SCADA, MES & Measurement Architecture Call",
      description:
        "Evaluate manufacturing data solutions and test automation: Ignition SCADA architecture, OPC UA / MQTT telemetry, Python / C# hardware interfacing (RS-232, GPIB, USB), and statistical quality systems (MSA / Gage R&R / SPC).",
      deliverables: [
        "Manufacturing data architecture (OPC UA, MQTT, InfluxDB)",
        "Automated measurement & instrument interfacing blueprint",
        "Virtual commissioning & 3D digital twin verification plan",
      ],
      actionText: "Book Architecture Review Call",
      actionUrl: "https://t.me/NeKoRoM?text=Hello%20Roman,%20I%20would%20like%20to%20book%20an%20Architecture%20Review%20Call.",
    },
    {
      id: "recruiter",
      targetAudience: "HR, Technical Recruiters & Hiring Managers",
      badge: "Fast-Track Direct Access",
      title: "Executive Instant Screening & Technical Dossier",
      description:
        "Download the verified 1-page ATS profile, review academic diplomas (493 ECTS: M.Sc. Management + 2x B.Sc. Eng. CS & Automation), verify EU legal work status, and book a direct 15-minute technical screening call.",
      deliverables: [
        "1-Page ATS PDF Resume (EN or PL with RODO)",
        "Triple competence verification (M.Sc. + 2x B.Sc. Eng.)",
        "Direct chat in Telegram / WhatsApp (+48 791 265 019)",
      ],
      actionText: "Open Telegram @NeKoRoM",
      actionUrl: "https://t.me/NeKoRoM",
    },
  ],
  pl: [
    {
      id: "industrial",
      targetAudience: "Zakłady Produkcyjne & Producenci Maszyn",
      badge: "Audyt Automatyki & Sterowania",
      title: "45-Minutowy Audyt Linii & Inżynierii Sterowania",
      description:
        "Podczas zwięzłej sesji technicznej przeanalizujemy cyklogramy maszyn, kod PLC (Siemens S7 / Beckhoff w ST), synchronizację czujników oraz blokady międzyoperacyjne, aby wskazać 2–3 źródła mikroprzestojów bez wstrzymywania produkcji.",
      deliverables: [
        "Identyfikacja 2–3 przyczyn mikroprzestojów linii i drgań czujników",
        "Konkretny plan optymalizacji kodu PLC (ST) i napędów",
        "Szacunek redukcji czasu cyklu i wzrostu wydajności linii",
      ],
      actionText: "Zamów 45-Min Audyt Automatyki",
      actionUrl: "https://t.me/NeKoRoM?text=Cześć%20Roman,%20chciałbym%20umówić%2045-minutowy%20audyt%20automatyki%20i%20PLC.",
    },
    {
      id: "startup",
      targetAudience: "Zespoły IMS, SCADA & Systemy Pomiarowe",
      badge: "Architektura IMS & R&D",
      title: "Konsultacja Architektury SCADA, MES & Pomiarów",
      description:
        "Przegląd rozwiązań danych produkcyjnych i automatyzacji testów: architektura SCADA (Ignition), telemetria OPC UA / MQTT, integracja przyrządów pomiarowych w Python / C# (RS-232, GPIB, USB) oraz statystyka jakości (MSA / Gage R&R / SPC).",
      deliverables: [
        "Architektura zbierania danych produkcyjnych (OPC UA, MQTT, InfluxDB)",
        "Koncepcja automatyzacji stanowisk pomiarowych i interfejsów RS-232/GPIB",
        "Plan wirtualnych uruchomień w Factory I/O i cyfrowego bliźniaka",
      ],
      actionText: "Umów Konsultację Architektury",
      actionUrl: "https://t.me/NeKoRoM?text=Cześć%20Roman,%20chciałbym%20umówić%20konsultację%20architektury%20IMS%20i%20pomiarów.",
    },
    {
      id: "recruiter",
      targetAudience: "HR, Rekruterzy & Hiring Managerowie",
      badge: "Szybki Kontakt w 1 Klik",
      title: "Executive Instant Screening & Dossier Techniczne",
      description:
        "Pobierz 1-stronicowy profil ATS, zweryfikuj potrójne wykształcenie (493 ECTS: Mgr Zarządzania + 2x Inż. Informatyki i Automatyki), potwierdź pełne prawa pracy w UE i porozmawiaj bezpośrednio w 15-minutowej rozmowie bez pośredników.",
      deliverables: [
        "1-stronicowe CV PDF w formacie ATS (PL z RODO lub EN)",
        "Potwierdzenie 3 dyplomów (Mgr + 2x Inż. PANS)",
        "Bezpośredni kontakt w Telegram / WhatsApp (+48 791 265 019)",
      ],
      actionText: "Napisz na Telegram @NeKoRoM",
      actionUrl: "https://t.me/NeKoRoM",
    },
  ],
};

// ─── TECH STACK TABS ────────────────────────────────────────
export const SKILL_TABS: Record<"en" | "pl", SkillTab[]> = {
  en: [
    {
      id: "embedded-hardware",
      label: "Controls, Hardware & Embedded",
      skills: [
        { name: "Structured Text (IEC 61131-3)", badge: "Core", experience: "Siemens S7, Beckhoff TwinCAT, CODESYS" },
        { name: "Siemens S7 (TIA Portal)", badge: "Core", experience: "ST, SCL, LAD, PLCSIM & S7-1200/1500" },
        { name: "ESP32-C6 & STM32 (FreeRTOS)", badge: "Core", experience: "C/C++ Firmware, PlatformIO & RISC-V" },
        { name: "ESP-NOW Wireless Mesh", badge: "Core", experience: "P2P Low-Latency Protocol (<10ms)" },
        { name: "Factory I/O 3D Simulation", badge: "Core", experience: "Virtual Commissioning & PLCSIM Digital Twins" },
        { name: "Computer Vision (OpenCV & Sick)", badge: "Core", experience: "Optical Defect Inspection & Alignment" },
        { name: "Servo Drives & Motion Systems", badge: "Core", experience: "VFDs, Positioning & Motion Control" },
        { name: "Control Cabinets & Safety (EPLAN)", badge: "Core", experience: "Electric P8, Wiring & Kat. 3/4 E-Stop" },
        { name: "Instrument Interfacing (RS-232/GPIB)", badge: "Core", experience: "Data Acquisition, COM & IEEE-488" },
        { name: "RS485 & Modbus RTU/TCP", badge: "Advanced", experience: "Industrial Fieldbuses & Telemetry" },
        { name: "Industrial Robotics (UR-5)", badge: "Advanced", experience: "Robotic Arm Manipulation & Vision Sorting" },
        { name: "CAD/CAM & CNC Laser", badge: "Advanced", experience: "SolidWorks, Fusion 360 & Nesting" },
      ],
    },
    {
      id: "fullstack-software",
      label: "Software, IMS & Measurement Systems",
      skills: [
        { name: "Python (Automation & Data Acquisition)", badge: "Core", experience: "FastAPI, NumPy, Serial COM & PyVISA" },
        { name: "C# / .NET Applications", badge: "Advanced", experience: "PC Measurement Software & GUI Tools" },
        { name: "SCADA Platforms (Ignition)", badge: "Core", experience: "Perspective, Vision, Scripting & Tags" },
        { name: "Industrial MES Integration", badge: "Core", experience: "Work-in-Progress & Order Dispatching" },
        { name: "OPC UA & MQTT (Sparkplug B)", badge: "Core", experience: "Industrial IoT Connectivity & Pub/Sub" },
        { name: "SQL Databases (MS SQL, Postgres)", badge: "Core", experience: "Relational Data Modeling & Historians" },
        { name: "AVEVA PI & Data Historians", badge: "Advanced", experience: "Telemetry Logging & Trend Analysis" },
        { name: "React 19 & HTML5 Canvas", badge: "Core", experience: "Real-Time 60 FPS Digital Twin Floor Plans" },
        { name: "Docker & Linux Edge (Raspberry Pi)", badge: "Core", experience: "Overlayfs Read-Only Rootfs, Watchdog" },
        { name: "Android SDK & Kotlin", badge: "Advanced", experience: "Industrial POS, Barcode Vision & BLE/SPP" },
        { name: "Git & CI/CD Pipelines", badge: "Core", experience: "GitHub Actions, Multi-stage Builds & Releases" },
      ],
    },
    {
      id: "industrial-management",
      label: "Engineering Leadership & Quality (M.Sc.)",
      skills: [
        { name: "Cross-Functional Leadership", badge: "Core", experience: "Bridging Mechanics, Controls & Software" },
        { name: "M.Sc. in Management (120 ECTS)", badge: "Core", experience: "PANS w Jarosławiu · Systems & Operations" },
        { name: "Statistical Quality (MSA, SPC, DOE)", badge: "Core", experience: "Gage R&R, Process Capability & Analysis" },
        { name: "Lean Manufacturing & OEE", badge: "Core", experience: "Bottleneck Elimination & Downtime Cut (-40%)" },
        { name: "Stage-Gate R&D Project Delivery", badge: "Core", experience: "From Concept to Prototype & Production" },
        { name: "Plant Energy & Cost Optimization", badge: "Core", experience: "71.1k PLN/yr Gas Savings & Line Commissioning" },
        { name: "Turbomixer Commissioning (57d)", badge: "Core", experience: "Full Cycle Deployment (25.4k PLN CAPEX)" },
        { name: "ISO Auditing (9001/14001/27001)", badge: "Advanced", experience: "Integrated Quality & CE Machinery Safety" },
        { name: "Agile & Scrum Engineering", badge: "Core", experience: "Sprint Planning, Jira, Confluence, Backlog" },
      ],
    },
  ],
  pl: [
    {
      id: "embedded-hardware",
      label: "Controls, Hardware & Systemy Wbudowane",
      skills: [
        { name: "Structured Text (IEC 61131-3)", badge: "Core", experience: "Siemens S7, Beckhoff TwinCAT, CODESYS" },
        { name: "Siemens S7 (TIA Portal)", badge: "Core", experience: "ST, SCL, LAD, PLCSIM i sterowniki S7-1200/1500" },
        { name: "ESP32-C6 & STM32 (FreeRTOS)", badge: "Core", experience: "Firmware C/C++, PlatformIO i RISC-V" },
        { name: "Sieć Mesh ESP-NOW", badge: "Core", experience: "Niskolatencyjny Protokół P2P (<10ms)" },
        { name: "Symulacja 3D Factory I/O", badge: "Core", experience: "Wirtualne Uruchomienia & Cyfrowy Bliźniak PLCSIM" },
        { name: "Wizja Maszynowa (OpenCV & Sick)", badge: "Core", experience: "Optyczna Inspekcja Wad i Geometrii" },
        { name: "Napędy Serwo & Układy Ruchu", badge: "Core", experience: "Falowniki, Pozycjonowanie i Motion Control" },
        { name: "Szafy Sterownicze & Bezpieczeństwo", badge: "Core", experience: "EPLAN Electric P8, Montaż i Kat. 3/4 E-Stop" },
        { name: "Interfejsy Aparatury (RS-232/GPIB)", badge: "Core", experience: "Akwizycja Danych, Porty COM i IEEE-488" },
        { name: "RS485 & Modbus RTU/TCP", badge: "Advanced", experience: "Magistrale Przemysłowe i Telemetria" },
        { name: "Robotyka Przemysłowa (UR-5)", badge: "Advanced", experience: "Manipulatory i Sortowanie Wizyjne" },
        { name: "CAD/CAM & Cięcie Laserowe", badge: "Advanced", experience: "SolidWorks, Fusion 360 i Nesting CNC" },
      ],
    },
    {
      id: "fullstack-software",
      label: "Oprogramowanie, IMS & Systemy Pomiarowe",
      skills: [
        { name: "Python (Automatyzacja & Pomiary)", badge: "Core", experience: "FastAPI, NumPy, Serial COM i PyVISA" },
        { name: "Aplikacje C# / .NET", badge: "Advanced", experience: "Soft Pomiarowy PC i Narzędzia GUI" },
        { name: "Platformy SCADA (Ignition)", badge: "Core", experience: "Perspective, Vision, Skrypty i Baza Tagów" },
        { name: "Integracja Przemysłowa MES", badge: "Core", experience: "Śledzenie Produkcji i Kolejkowanie Zleceń" },
        { name: "OPC UA & MQTT (Sparkplug B)", badge: "Core", experience: "Łączność Przemysłowa IoT i Architektura Pub/Sub" },
        { name: "Bazy Danych SQL (MS SQL, Postgres)", badge: "Core", experience: "Modelowanie Danych Relacyjnych i Historian" },
        { name: "AVEVA PI & Archiwizatory Danych", badge: "Advanced", experience: "Rejestracja Telemetrii i Trendy Procesowe" },
        { name: "React 19 & HTML5 Canvas", badge: "Core", experience: "Cyfrowy Bliźniak Hali w 60 FPS na Żywo" },
        { name: "Docker & Linux Edge (Raspberry Pi)", badge: "Core", experience: "Overlayfs Read-Only Rootfs, Watchdog" },
        { name: "Android SDK & Kotlin", badge: "Advanced", experience: "Przemysłowy POS, Skanery Kodów i BLE/SPP" },
        { name: "Git & Potoki CI/CD", badge: "Core", experience: "GitHub Actions, Budowanie i Wdrażanie" },
      ],
    },
    {
      id: "industrial-management",
      label: "Zarządzanie Inżynierskie & Jakość (Mgr)",
      skills: [
        { name: "Przywództwo Międzydyscyplinarne", badge: "Core", experience: "Łączenie Zespołów Mechaniki, Controls i Softu" },
        { name: "Mgr Zarządzania (120 ECTS)", badge: "Core", experience: "PANS w Jarosławiu · Systemy i Operacje" },
        { name: "Statystyczna Kontrola (MSA, SPC, DOE)", badge: "Core", experience: "Gage R&R, Zdolność Procesu i Analiza Przyczyn" },
        { name: "Lean Manufacturing & OEE", badge: "Core", experience: "Eliminacja Wąskich Gardeł i Przestojów (-40%)" },
        { name: "Dostarczanie Projektów R&D Stage-Gate", badge: "Core", experience: "Od Koncepcji przez Prototyp do Produkcji" },
        { name: "Optymalizacja Kosztów & Energii", badge: "Core", experience: "71.1k PLN/rok Gazu i Uruchomienia Linii" },
        { name: "Wdrożenie Turbomixera (57d)", badge: "Core", experience: "Pełny Cykl Wdrożenia (CAPEX: 25.4k PLN)" },
        { name: "Audyt ISO (9001/14001/27001)", badge: "Advanced", experience: "Zintegrowany Audyt Jakości i Bezpieczeństwo CE" },
        { name: "Inżynieria Zwinna Agile & Scrum", badge: "Core", experience: "Planowanie Sprintów, Jira, Confluence, Backlog" },
      ],
    },
  ],
};

// ─── EDUCATION & EXPERIENCE ─────────────────────────────────
export const EDUCATION: Record<"en" | "pl", EducationItem[]> = {
  en: [
    {
      degree: "Magister (M.Sc.)",
      field: "Zarządzanie (Management & Production Systems)",
      institution: "Państwowa Akademia Nauk Stosowanych w Jarosławiu",
      location: "Jarosław, Poland",
      years: "2023 – 2025 (120 ECTS · 360h Practicum)",
      description:
        "Second-cycle Master's program. Advanced coursework in integrated management systems auditing (ISO 9001/14001/27001), operations research, quality engineering, strategic CAPEX investment planning, and R&D product lifecycle management.",
      accentColor: "cyan",
    },
    {
      degree: "Inżynier (B.Sc. Eng.)",
      field: "Informatyka (Computer Science)",
      institution: "Państwowa Akademia Nauk Stosowanych w Jarosławiu",
      location: "Jarosław, Poland",
      years: "2019 – 2023 (213 ECTS · 800h Industrial Internships)",
      description:
        "First-cycle 7-semester engineering degree. Rigorous curriculum in embedded systems, microprocessor architecture, operating systems, networking (TCP/IP, mesh routing), data structures, Python, and C/C++.",
      accentColor: "indigo",
    },
    {
      degree: "Inżynier (B.Sc. Eng.)",
      field: "Automatyka i Elektronika Praktyczna (Automatic Control & Practical Electronics)",
      institution: "Państwowa Akademia Nauk Stosowanych w Jarosławiu",
      location: "Jarosław, Poland",
      years: "2022 – 2026 (160 ECTS · 720h Industrial Practicum)",
      description:
        "First-cycle engineering program. PLC automation (Siemens S7-1200/1500, TIA Portal), SCADA systems, industrial robotics, electrical drive control, sensorics, and hardware circuit & control cabinet engineering.",
      accentColor: "amber",
    },
  ],
  pl: [
    {
      degree: "Magister",
      field: "Zarządzanie (Systemy Zarządzania i Produkcji)",
      institution: "Państwowa Akademia Nauk Stosowanych w Jarosławiu",
      location: "Jarosław, Polska",
      years: "2023 – 2025 (120 ECTS · 360h Praktyk)",
      description:
        "Studia II stopnia magisterskie. Zaawansowane audytowanie zintegrowanych systemów zarządzania (ISO 9001/14001/27001), badania operacyjne, zarządzanie projektami i procesami produkcyjnymi, planowanie inwestycji CAPEX oraz projektowanie innowacyjnych produktów.",
      accentColor: "cyan",
    },
    {
      degree: "Inżynier",
      field: "Informatyka",
      institution: "Państwowa Akademia Nauk Stosowanych w Jarosławiu",
      location: "Jarosław, Polska",
      years: "2019 – 2023 (213 ECTS · 800h Praktyk Przemysłowych)",
      description:
        "Studia I stopnia inżynierskie, 7 semestrów. Specjalistyczny program obejmujący systemy wbudowane, architekturę mikroprocesorową, sieci komputerowe, struktury danych, C/C++, Python oraz inżynierię oprogramowania.",
      accentColor: "indigo",
    },
    {
      degree: "Inżynier",
      field: "Automatyka i Elektronika Praktyczna",
      institution: "Państwowa Akademia Nauk Stosowanych w Jarosławiu",
      location: "Jarosław, Polska",
      years: "2022 – 2026 (160 ECTS · 720h Praktyk Przemysłowych)",
      description:
        "Studia I stopnia inżynierskie. Programowanie sterowników PLC (Siemens S7, TIA Portal), systemy SCADA, robotyka przemysłowa, napędy elektryczne, sensoryka oraz projektowanie szaf sterowniczych i układów elektronicznych.",
      accentColor: "amber",
    },
  ],
};

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  description: string;
  tags: string[];
}

export const EXPERIENCE: Record<"en" | "pl", ExperienceItem[]> = {
  en: [
    {
      company: "Goodvalley Agro-Industrial Complex",
      role: "Industrial Automation & Commissioning Engineer",
      period: "2025 – Present",
      location: "Przechlewo, Poland",
      description:
        "Commissioned processing and multi-stage packaging lines (Siemens S7, TIA Portal, -40% micro-downtime). Architected and deployed the plant MES platform and workTime WFM system for shift scheduling and station tracking. Engineered distributed low-latency ESP-NOW wireless mesh telemetry nodes, automated telemetry data acquisition from industrial energy meters, and developed custom warehouse management software for spare parts and tool picking.",
      tags: ["Industrial MES", "workTime WFM", "ESP-NOW Mesh", "Energy Telemetry", "Warehouse WMS", "Siemens S7", "TIA Portal"],
    },
    {
      company: "Colorland Sp. z o.o.",
      role: "Industrial Automation Specialist",
      period: "07.2024 – 07.2025",
      location: "Rzeszów, Poland",
      description:
        "Factory I/O 3D virtual commissioning (Siemens PLCSIM, Modbus TCP, OPC UA). Developed OpenCV computer vision pipelines for industrial image analysis and vision inspection. Designed custom hardware interface modules for machine integration and reverse-engineered internal machine communication protocols. CNC laser cutting optimization (nesting) and UR-5 robotic sorting with Sick vision.",
      tags: ["OpenCV", "Machine Protocols", "Custom Modules", "Factory I/O", "Siemens PLCSIM", "CNC Laser", "UR-5"],
    },
    {
      company: "Fabryka Ciastek San-Pajda Sp. z o.o.",
      role: "Lead Industrial Automation Engineer",
      period: "02.2023 – 07.2024",
      location: "Jarosław, Poland",
      description:
        "Architected Turbomixer continuous aeration control and upper-level SCADA on a strict 57-day Gantt timeline (25.4k PLN CAPEX). Refactored gas oven PID burner curves and conveyor speeds for meringue production, boosting throughput by +33% and delivering 71,124 PLN/year verified gas fuel savings.",
      tags: ["Siemens S7", "SCADA", "Turbomixer", "Gas Oven", "+33% Throughput", "71.1k PLN/yr"],
    },
    {
      company: "MostCentrService / KasaMobile",
      role: "Android Developer & Embedded Systems Developer",
      period: "2021 – 2024",
      location: "Remote / Hybrid",
      description:
        "Developed commercial Android POS applications in Kotlin and Jetpack Compose (Clean Architecture, Hilt, Room). Integrated fiscal printers (Posnet, Novitus, Elzab, Datex), scales, and barcode scanners via RS-232 serial buses and Bluetooth SPP/BLE.",
      tags: ["Kotlin", "Jetpack Compose", "Android SDK", "RS-232", "Fiscal POS", "Bluetooth SPP"],
    },
    {
      company: "ZUT Kunzek",
      role: "Machine Assembly & Junior Automation Engineer (Monter Maszyn / Automatyk)",
      period: "2022 – 2023",
      location: "Jarosław, Poland",
      description:
        "Prefabrication, mechanical assembly, and wiring of industrial control cabinets (szafy sterownicze). Read and executed EPLAN electrical wiring diagrams, mounted Siemens/Mitsubishi PLCs, VFD inverters, safety relays, terminal blocks, Festo/SMC pneumatics, and conducted comprehensive I/O loop testing.",
      tags: ["Control Cabinets", "EPLAN", "Wiring", "PLCs & VFDs", "Pneumatics", "I/O Testing"],
    },
  ],
  pl: [
    {
      company: "Kompleks Agroprzemysłowy Goodvalley",
      role: "Inżynier ds. Automatyzacji i Uruchomień Przemysłowych",
      period: "2025 – Obecnie",
      location: "Przechlewo, Polska",
      description:
        "Uruchomienia linii przetwórstwa i stacji pakowania (Siemens S7, TIA Portal, -40% mikroprzestojów). Wdrożenie zakładowej platformy MES oraz systemu workTime WFM do harmonogramowania pracy i dyspozytorni. Rozbudowa rozproszonej bezprzewodowej sieci telemetrycznej mesh ESP-NOW, automatyzacja zczytywania danych z przemysłowych liczników energii oraz autorskie oprogramowanie magazynowe do ewidencji i pobierania części/narzędzi.",
      tags: ["Platforma MES", "workTime WFM", "Sieć Mesh ESP-NOW", "Telemetria Energii", "System Magazynowy", "Siemens S7", "TIA Portal"],
    },
    {
      company: "Colorland Sp. z o.o.",
      role: "Specjalista ds. Automatyki Przemysłowej",
      period: "07.2024 – 07.2025",
      location: "Rzeszów, Polska",
      description:
        "Wirtualne uruchomienia 3D w Factory I/O (Siemens PLCSIM, Modbus TCP, OPC UA). Zastosowanie OpenCV do analizy obrazu i inspekcji wizyjnej. Projektowanie autorskich modułów sprzętowych do integracji z maszynami przemysłowymi oraz analiza wewnętrznych protokołów transmisji danych w maszynach. Optymalizacja cięcia laserowego CNC (nesting) i robotyka sortująca UR-5 z kamerą Sick.",
      tags: ["OpenCV", "Protokoły Maszyn", "Moduły Integracyjne", "Factory I/O", "Siemens PLCSIM", "Cięcie Laserowe", "UR-5"],
    },
    {
      company: "Fabryka Ciastek San-Pajda Sp. z o.o.",
      role: "Główny Inżynier Automatyk",
      period: "02.2023 – 07.2024",
      location: "Jarosław, Polska",
      description:
        "Zaprojektowanie układu napowietrzania ciasta Turbomixer i nadrzędnej SCADA w 57 dni (CAPEX: 25 400 PLN). Optymalizacja krzywych PID palników pieca gazowego bezów (+33% wydajności, 71 124 PLN/rok udokumentowanych oszczędności gazu).",
      tags: ["Siemens S7", "SCADA", "Turbomikser", "Piec Gazowy", "Wydajność +33%", "71.1k PLN/rok"],
    },
    {
      company: "MostCentrService / KasaMobile",
      role: "Programista Android & Systemów Wbudowanych",
      period: "2021 – 2024",
      location: "Zdalnie / Hybrydowo",
      description:
        "Rozwój komercyjnych aplikacji kasowych POS na Androida w Kotlin i Jetpack Compose (Clean Architecture, Hilt, Room). Integracja drukarek fiskalnych (Posnet, Novitus, Elzab, Datex), wag i skanerów przez RS-232 i Bluetooth SPP/BLE.",
      tags: ["Kotlin", "Jetpack Compose", "Android SDK", "RS-232", "Kasy Fiskalne", "Bluetooth SPP"],
    },
    {
      company: "ZUT Kunzek",
      role: "Monter Maszyn i Linii Produkcyjnych / Młodszy Automatyk",
      period: "2022 – 2023",
      location: "Jarosław, Polska",
      description:
        "Montaż mechaniczny i prefabrykacja szaf sterowniczych. Czytanie schematów EPLAN, montaż aparatury modułowej (PLC Siemens/Mitsubishi, falowniki VFD, przekaźniki bezpieczeństwa), pneumatyka Festo/SMC, zaciskanie złączy i kompleksowe testy pętli I/O.",
      tags: ["Szafy Sterownicze", "EPLAN", "Okablowanie", "PLC i Falowniki", "Pneumatyka", "Testy I/O"],
    },
  ],
};

export const LANGUAGES: Record<"en" | "pl", Language[]> = {
  en: [
    { name: "Polish", level: "Fluent / Working Proficiency", flag: "🇵🇱", color: "indigo" },
    { name: "Ukrainian", level: "Native", flag: "🇺🇦", color: "yellow" },
    { name: "English", level: "Technical B2", flag: "🇬🇧", color: "cyan" },
  ],
  pl: [
    { name: "Polski", level: "Płynny (Biegle w mowie i piśmie)", flag: "🇵🇱", color: "indigo" },
    { name: "Ukraiński", level: "Ojczysty (Native)", flag: "🇺🇦", color: "yellow" },
    { name: "Angielski", level: "Techniczny B2", flag: "🇬🇧", color: "cyan" },
  ],
};

// ─── TRANSLATIONS ────────────────────────────────────────────
export const TRANSLATIONS = {
  en: {
    nav: {
      impact: "Impact",
      expos: "Vectors",
      projects: "Projects",
      demos: "Live Demos",
      skills: "Skills",
      education: "Education",
      contact: "Contact",
    },
    hero: {
      headline: "Controls Systems, Industrial SCADA &",
      headline2: "R&D Machine Prototyping",
      subtitle:
        "Controls & Automation Engineer · IMS & Industrial Systems Architect · R&D Machine Prototyping Lead. Bridging Siemens S7 & Beckhoff PLC controls (Structured Text IEC 61131-3), SCADA & MES integration (Ignition, OPC UA, MQTT), microcontrollers (ESP32), computer vision (OpenCV/Sick), and automated measurement setups.",
      cta_primary: "Explore Case Studies",
      cta_secondary: "Download CV (PDF)",
      cta_demo: "View Case Studies",
      available: "Poland (Pomorskie) · Open to Relocation / Hybrid / Remote EU",
    },
    expos: {
      eyebrow: "Applied Engineering Vectors",
      title: "Architected for Critical Industrial Domains",
      subtitle: "Direct alignment of Roman Deyneko's verified controls, SCADA, embedded hardware, and measurement systems with complex high-precision manufacturing challenges.",
    },
    impact: {
      eyebrow: "The Engineering ROI of Roman Deyneko",
      title: "Commercial Value &",
      highlight: "Industrial Impact",
      subtitle: "Delivering measurable engineering and business outcomes: +33% line throughput, 71.1k PLN/yr gas fuel savings, -40% downtime reduction, sub-10ms mesh latency, and zero punch loss reliability.",
    },
    projects: {
      eyebrow: "Selected Industrial Case Studies",
      title: "Engineered for",
      highlight: "Precision, Scale & Zero Failure",
      subtitle: "A deeper look into controls engineering, SCADA & MES integration, distributed ESP-NOW wireless mesh, and real-time React 19 Canvas digital twin platforms.",
    },
    demos: {
      eyebrow: "Interactive Architecture",
      title: "Direct System",
      highlight: "Demonstrations",
      subtitle: "Explore interactive views of ESP-NOW mesh telemetry, digital twin Canvas floor plans, and Raspberry Pi edge gateways.",
    },
    skills: {
      eyebrow: "Technical Competencies",
      title: "Tech Stack &",
      highlight: "Specializations",
      subtitle: "Battle-tested tools: Structured Text (IEC 61131-3), Siemens S7 (TIA Portal), Ignition SCADA, OPC UA / MQTT, ESP32 microcontrollers, Python, C#, and OpenCV computer vision.",
    },
    education: {
      eyebrow: "Academic Credentials",
      title: "Degrees &",
      highlight: "Qualifications",
      subtitle: "Magister (M.Sc. Management) & Inżynier (B.Sc. Eng. Automatyka & Informatyka) from PANS w Jarosławiu.",
    },
    contact: {
      title: "Let's Engineer Something Exceptional",
      subtitle: "Have an industrial controls, SCADA/MES, embedded microcontroller, measurement software, or automation project in mind? Let's connect.",
      name: "Full Name",
      email: "Email Address",
      projectType: "Project / Role Type",
      message: "Your Message",
      send: "Send Message",
      rodo: "I consent to the processing of my personal data for the purpose of responding to this inquiry, in accordance with RODO (GDPR) regulations.",
      projectTypes: [
        "Controls Engineering & Machine Prototyping (PLC ST)",
        "IMS / SCADA & MES Integration (Ignition / OPC UA)",
        "Measurement & Test Software (RS-232 / GPIB / Python)",
        "Automation System Engineering Leadership",
        "Embedded Systems & ESP-NOW Mesh (<10ms)",
        "Industrial Automation & Line Commissioning",
        "Other Engineering Project",
      ],
    },
  },
  pl: {
    nav: {
      impact: "Wyniki & ROI",
      expos: "Wektory",
      projects: "Realizacje",
      demos: "Architektura",
      skills: "Umiejętności",
      education: "Edukacja",
      contact: "Kontakt",
    },
    hero: {
      headline: "Systemy Sterowania (Controls), Przemysłowa SCADA &",
      headline2: "Prototypowanie Maszyn R&D",
      subtitle:
        "Inżynier Automatyki i Systemów Sterowania · Architekt IMS & SCADA · Lider Prototypowania Maszyn R&D. Łączy sterowniki Siemens S7 i Beckhoff (Structured Text IEC 61131-3), integrację SCADA i MES (Ignition, OPC UA, MQTT), mikrokontrolery (ESP32), wizję maszynową (OpenCV/Sick) oraz zautomatyzowane stanowiska pomiarowe.",
      cta_primary: "Zobacz Case Studies",
      cta_secondary: "Pobierz CV (PDF)",
      cta_demo: "Zobacz Case Studies",
      available: "Polska (woj. pomorskie) · Gotowość do relokacji / Hybryda / Zdalnie UE",
    },
    expos: {
      eyebrow: "Wektory Inżynierii Stosowanej",
      title: "Architektura dla Kluczowych Obszarów Przemysłu",
      subtitle: "Rozwiązania sterowania, SCADA, systemów wbudowanych oraz aparatury pomiarowej Romana Deyneko dla wyzwań precyzyjnego przemysłu i R&D.",
    },
    impact: {
      eyebrow: "Wartość Inżynierska & ROI",
      title: "Wpływ Inżynieryjny &",
      highlight: "Wymierne Wyniki Biznesowe",
      subtitle: "Dostarczanie mierzalnych rezultatów: +33% wydajności linii, 71.1k PLN/rok oszczędności gazu, redukcja mikroprzestojów o 40%, opóźnienia mesh <10ms oraz standard zerowej utraty danych.",
    },
    projects: {
      eyebrow: "Wybrane Studia Przypadków",
      title: "Zaprojektowane dla",
      highlight: "Precyzji, Skali i Niezawodności",
      subtitle: "Szczegółowy wgląd w układy sterowania i SCADA Turbomixera, integrację IMS/MES, optymalizację linii produkcyjnych PLC oraz rozproszone sieci ESP-NOW mesh.",
    },
    demos: {
      eyebrow: "Interaktywna Architektura",
      title: "Demonstracje",
      highlight: "Systemowe",
      subtitle: "Sprawdź architekturę sieci mesh ESP-NOW, cyfrowego bliźniaka hali produkcyjnej w Canvas oraz przemysłowe bramki Raspberry Pi.",
    },
    skills: {
      eyebrow: "Kompetencje Techniczne",
      title: "Stos Technologiczny &",
      highlight: "Narzędzia Inżynierskie",
      subtitle: "Sprawdzone narzędzia: Structured Text (IEC 61131-3), Siemens S7 (TIA Portal), Ignition SCADA, OPC UA / MQTT, mikrokontrolery ESP32, Python, C# oraz wizja maszynowa OpenCV.",
    },
    education: {
      eyebrow: "Wykształcenie",
      title: "Dyplomy i",
      highlight: "Kwalifikacje",
      subtitle: "Tytuł magistra (Zarządzanie) oraz 2x inżyniera (Automatyka i Elektronika oraz Informatyka) w PANS w Jarosławiu.",
    },
    contact: {
      title: "Zaprojektujmy coś wyjątkowego",
      subtitle: "Masz projekt inżynierii sterowania, SCADA/MES, mikrokontrolerów wbudowanych, oprogramowania pomiarowego lub automatyki? Porozmawiajmy.",
      name: "Imię i Nazwisko",
      email: "Adres E-mail",
      projectType: "Typ Projektu",
      message: "Twoja Wiadomość",
      send: "Wyślij Wiadomość",
      rodo: "Wyrażam zgodę na przetwarzanie moich danych osobowych w celu udzielenia odpowiedzi na niniejsze zapytanie, zgodnie z przepisami RODO.",
      projectTypes: [
        "Inżynieria Sterowania & Prototypowanie Maszyn (PLC ST)",
        "Integracja IMS, SCADA & MES (Ignition / OPC UA)",
        "Oprogramowanie Pomiarowe & Aparatura (RS-232 / GPIB)",
        "Przywództwo Inżynieryjne w Automatyce",
        "Systemy Wbudowane ESP32 & Mesh (<10ms)",
        "Automatyzacja Przemysłowa & Uruchomienia Linii",
        "Inne Projekty Inżynierskie",
      ],
    },
  },
} as const;

export type Lang = keyof typeof TRANSLATIONS;
