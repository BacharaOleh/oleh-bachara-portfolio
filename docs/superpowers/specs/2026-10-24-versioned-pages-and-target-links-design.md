# Portfolio Versioning (`/v1..v4+`) & Target Invite Links Architecture

**Date:** 2026-10-24  
**Project:** `roman-deyneko-portfolio`  
**Status:** Architectural Specification

---

## 1. Системна Концепція (Дві Інтегровані Фічі)

Система поєднує дві взаємопов'язані можливості:
1. **Фіча 1 — Таргетоване Версіонування Сайту (`/v1`, `/v2`, `/v3`, `/v4`, та кастомні `v5+`) з керуванням в Адмінці:**
   Дозволяє мати окремі версії портфоліо під різні типи компаній (заводи/PLC, Embedded R&D, ІТ/MES, C-level/R&D Lead). Кожна версія динамічно адаптує заголовки й метрики `Hero`, порядок кейсів у `SelectedWork`, активну вкладку `ExpoFocusNavigator`, пресет `RecruiterFitMatcher`, перспективу `ValueProposition` та стартову категорію відео у `VideoFeedSection`. Усі параметри версій редагуються прямо в `/admin`.
2. **Фіча 2 — Генератор Органічних Таргет-Ссилок (`/v1/siemens`, `/in/anna`) та Автоматична Прив'язка Дій:**
   Дозволяє в `/admin` за кілька секунд згенерувати коротку органічну ссилку, підписати її (напр. *«Анна HR — Siemens Mobility»*), обрати яку версію (`v1..v4`) та мову (`EN`/`PL`) показувати, і за бажанням увімкнути персоналізований бейдж на сторінці (*«Prepared for Siemens Mobility»*). При переході за ссилкою всі сесії, перегляди сторінок, глибина скролу, завантаження CV та кліки цієї людини автоматично прив'язуються до цієї ссилки.

---

## 2. Діаграма Архітектури та Потоку Даних

```mermaid
flowchart TD
    Admin["Адмін-панель (/admin)\nAdminTargetingManager.tsx"] -->|CRUD Версій та Ліків| API["/api/target-links\n(data/portfolio-versions.json\ndata/target-links.json)"]
    
    TargetUser["Таргет (HR / Tech Lead)\nвідкриває nekorom.eu/v1/siemens"] --> Route["App Router:\n/[versionId]/[slug]/page.tsx\nабо /[versionId]/page.tsx"]
    
    Route -->|Запитує конфіг версії v1 + лінк siemens| API
    Route -->|Рендерить адаптовану сторінку| View["PortfolioLandingView.tsx\n(Hero + Кейси + FitMatcher + LabShorts)"]
    
    View -->|Зберігає атрибуцію в localStorage/sessionStorage| Tracker["VisitorTracker.tsx +\nintent-tracker.ts"]
    Tracker -->|Кожна дія містить targetLinkId, targetLabel, versionId| TelemetryAPI["/api/visitors & /api/intent"]
    TelemetryAPI -->|Агрегація дій по кожній ссилці| Admin
```

---

## 3. Модульна Тріада та Структура Файлів

Відповідно до правил репозиторію (`Contract` → `Logic` → `Transport / View`, сувора типізація без `any`, плоский потік керування):

```text
src/
├── lib/
│   ├── target-versioning-contract.ts      # [ОНТОЛОГІЯ] Типи PortfolioVersionConfig, TargetInviteLink, TargetAttribution, пресети v1..v4
│   ├── target-versioning-logic.ts         # [ЯДРО] Чиста логіка: резолв версій/лінків, сортування кейсів, санітизація slug, агрегація дій
│   └── target-versioning-logic.test.ts    # [ТЕСТИ] Юніт-тести для всієї логіки версіонування та трекінг-ссилок
├── app/
│   ├── api/
│   │   └── target-links/
│   │       └── route.ts                   # [API] GET/POST/PATCH/DELETE для версій (v1..vN) та таргет-ссилок у ./data/
│   ├── [versionId]/
│   │   ├── page.tsx                       # [ROUTE] Таргетована сторінка версії: /v1, /v2, /v3, /v4...
│   │   └── [slug]/
│   │       └── page.tsx                   # [ROUTE] Персональна таргет-ссилка: /v1/siemens, /v2/beckhoff, /in/anna
│   └── page.tsx                           # [HOME] Дефолтна головна сторінка через спільний PortfolioLandingView
└── components/
    ├── PortfolioLandingView.tsx           # [VIEW] Адаптивний композитор секцій портфоліо під обрану версію та інвайт-лінк
    └── AdminTargetingManager.tsx          # [ADMIN VIEW] Керування версіями (v1..v4+) + Генератор ссилок і таймлайн дій таргетів
```

---

## 4. Контракти Даних (`src/lib/target-versioning-contract.ts`)

### 4.1. Конфігурація Версії Сайту (`PortfolioVersionConfig`)
```ts
export interface HeroVersionCopy {
  badgeText?: string;
  eyebrow: string;
  title: string;
  leadPart1: string;
  meshLinkText: string;
  leadPart2: string;
  metrics: Array<{
    value: string;
    label: string;
    detail: string;
  }>;
}

export interface PortfolioVersionConfig {
  id: string; // "v1" | "v2" | "v3" | "v4" або кастомний "v5"...
  code: string; // Короткий код у URL: "v1", "v2", "v3", "v4"
  name: string; // Назва в адмінці: "v1 · Industrial PLC & SCADA"
  targetCompanyType: string; // Опис цільових фірм
  defaultLang: "en" | "pl";
  defaultPerspective: "engineer" | "business";
  defaultVectorId: "automation-plc" | "embedded-mesh" | "wfm-operations" | "hardware-mobile";
  defaultFitPresetId: string; // Пресет для RecruiterFitMatcher
  defaultVideoCategory: "all" | "hardware" | "plc-scada" | "mesh-iot" | "lab-fun";
  projectOrder: string[]; // Порядок відображення 4 кейсів у SelectedWork
  heroCopy: {
    en: HeroVersionCopy;
    pl: HeroVersionCopy;
  };
  enabled: boolean;
  updatedAt: string;
}
```

### 4.2. Стартові 4 Версії (`INITIAL_PORTFOLIO_VERSIONS`)
| Код URL | Назва версії | Цільові компанії | Кейс №1 та №2 | Фокус у Hero та FitMatcher |
| :--- | :--- | :--- | :--- | :--- |
| **`/v1`** | **PLC, SCADA & Controls** | Заводи, інтегратори АСУ ТП, Siemens S7, Beckhoff, Ignition | `San-Pajda` → `Goodvalley` | IEC 61131-3 ST, TIA Portal, SCADA/WinCC, PID, -40% простоїв |
| **`/v2`** | **Embedded, MCU & IoT Mesh** | Hardware R&D, виробники електроніки, MilTech, IoT | `Embedded Mesh` → `Goodvalley` | ESP32-C6 / STM32, FreeRTOS, <10ms P2P Mesh, RS-485, захист PCB |
| **`/v3`** | **Industrial MES & Full-Stack** | ІТ-компанії, MES/ERP платформи, Digital Twin, IIoT | `WFM & MES` → `Embedded Mesh` | Python FastAPI, React 19 Canvas 2D Twin, OPC UA / MQTT, SQL, Kotlin POS |
| **`/v4`** | **Head of R&D & Tech Lead** | C-Level, директори виробництва, R&D керівники | `San-Pajda` → `WFM & MES` | +33% OEE, 71.1k PLN/рік економії, CAPEX ROI, 493 ECTS (2× Inż. + Mgr) |

### 4.3. Персональна Таргет-Ссилка (`TargetInviteLink`)
```ts
export interface TargetInviteLink {
  id: string;
  slug: string; // напр. "siemens", "beckhoff", "r7k2"
  versionId: string; // "v1" | "v2" | "v3" | "v4" | "default"
  label: string; // Підпис для адміна: "Анна HR — Siemens Mobility"
  recipientBadge?: string; // Опціональний бейдж на сайті: "Prepared for Siemens Mobility"
  defaultLang: "en" | "pl";
  notes?: string;
  active: boolean;
  clicks: number;
  createdAt: string;
  lastVisitedAt?: string;
}
```

### 4.4. Наскрізна Атрибуція Дій (`TargetAttribution`)
У `VisitorJourney` (`src/app/api/visitors/route.ts`) та `IntentRecord` (`src/app/api/intent/route.ts`) додаються опціональні поля:
- `targetLinkId?: string`
- `targetSlug?: string`
- `targetLabel?: string`
- `portfolioVersion?: string`

Коли відвідувач відкриває `/v1/siemens` (або `/in/siemens`, або `/v2`):
1. `PortfolioLandingView` записує активну атрибуцію в `localStorage` (`portfolio_target_attribution`) та `sessionStorage`.
2. `VisitorTracker` та `trackIntent` автоматично читають цю атрибуцію і прикріплюють її до **кожного** запиту у `/api/visitors` та `/api/intent` (переходи на `/cv`, `/mesh`, `/projects/[id]`, скрол, скачування PDF, кліки по контактах).

---

## 5. Інтерфейс Управління в Адмін-Панелі (`AdminTargetingManager.tsx`)

У `/admin` додається вкладка **«Таргет & Версії»** з двома режимами:
1. **🎯 Персональні Таргет-Ссилки:**
   - Швидке створення: вводите підпис (*«Анна HR — Siemens»*), обираєте версію (`v1..v4`), бажаний короткий код (`siemens` або автогенерація), мову (`EN`/`PL`) та опціональний вітальний бейдж на сторінці.
   - Отримуєте чисте посилання `https://nekorom.eu/v1/siemens` з кнопкою копіювання в 1 клік.
   - Під кожною ссилкою в реальному часі підтягуються всі сесії та дії людини, яка по ній перейшла (час на сайті, переглянуті сторінки, скрол, чи завантажила CV, кліки по контактах).
2. **🧩 Управління Версіями Сторінок (`v1`, `v2`, `v3`, `v4` + створення нових):**
   - Візуальний редактор кожної версії: можна змінити заголовки й опис Hero (`EN`/`PL`), змінити порядок кейсів (який проект показувати першим), обрати дефолтний вектор, пресет FitMatcher та категорію відео, або створити нову версію (наприклад `v5`).
