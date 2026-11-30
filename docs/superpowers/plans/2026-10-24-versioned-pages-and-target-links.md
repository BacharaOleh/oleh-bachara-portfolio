# Portfolio Versioning (`/v1..v4+`) & Target Invite Links Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a multi-version portfolio targeting engine (`/v1`, `/v2`, `/v3`, `/v4`+) and an organic target link generator (`/v1/siemens` or stealth `/v1/k8x2`) in `/admin` with 1-click creation, auto-clipboard copy, pitch templates, live lead temperature scoring, and automatic attribution of every visitor session and intent event to the generated link.

**Architecture:** Follows the Modular Triad (`target-versioning-contract.ts` → `target-versioning-logic.ts` → API routes & React views). Version configurations (`data/portfolio-versions.json`) and target links (`data/target-links.json`) persist in `./data`. Dynamic routes `/[versionId]` and `/[versionId]/[slug]` render `<PortfolioLandingView />` tailored to the target company type and persist target attribution in `localStorage`/`sessionStorage` so `VisitorTracker` and `trackIntent` attach all actions to the target link.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Lucide React, Node.js 26 native test runner.

**Spec:** `docs/superpowers/specs/2026-10-24-versioned-pages-and-target-links-design.md`

## Global Constraints

- Strict TypeScript typing: zero `any`, zero `Record<string, unknown>`, explicit parameter and return types on all functions.
- Persistent storage inside `DATA_DIR` (`./data/portfolio-versions.json` and `./data/target-links.json`).
- Reserved top-level routes (`admin`, `cv`, `mesh`, `mesh-network`, `projects`, `api`) are never intercepted by `/[versionId]`.
- Admin preview mode (`?preview=admin` or `isAdminDevice`) does not increment target link click counters.

## Review Focus

- Slug collision when generating two links for the same company name must deterministically append a short suffix or remain unique.
- Invalid or unknown `versionId` on `/[versionId]` (e.g. `/unknown-page`) must call Next.js `notFound()`.
- `orderProjectsForVersion` must preserve all projects even if `projectOrder` in a custom version has missing or stale IDs.
- Target attribution stored in browser storage must automatically attach `targetLinkId`, `targetSlug`, `targetLabel`, and `portfolioVersion` to both `/api/visitors` (`VisitorJourney`) and `/api/intent` (`IntentRecord`).
- Lead temperature scoring (`cold` / `warm` / `hot`) must accurately reflect visitor engagement (clicks, duration >= 45s, CV download, or case study view).

---

### Task 1: Versioning & Target Links Contract + Pure Logic (TDD)

**Files:**
- Create: `src/lib/target-versioning-contract.ts`
- Create: `src/lib/target-versioning-logic.ts`
- Test: `src/lib/target-versioning-logic.test.ts`

**Interfaces:**
- Produces:
  - `PortfolioVersionConfig`, `TargetInviteLink`, `TargetAttribution`, `TargetLinkSummary`, `LeadTemperature`, `INITIAL_PORTFOLIO_VERSIONS` in `src/lib/target-versioning-contract.ts`
  - `sanitizeTargetSlug(raw: string): string`
  - `generateStealthSlug(seed?: string): string`
  - `ensureUniqueSlug(desiredSlug: string, existingLinks: TargetInviteLink[]): string`
  - `resolveVersionByCode(versions: PortfolioVersionConfig[], code: string): PortfolioVersionConfig | null`
  - `orderProjectsForVersion<T extends { id: string }>(projects: readonly T[], projectOrder: string[]): T[]`
  - `computeLeadTemperature(totalClicks: number, totalDurationSec: number, converted: boolean, stepsCount: number): LeadTemperature`
  - `buildPitchTemplate(linkUrl: string, version: PortfolioVersionConfig, lang: "en" | "pl", companyName?: string): string`

- [ ] **Step 1: Write failing tests in `src/lib/target-versioning-logic.test.ts`**
- [ ] **Step 2: Run unit tests to verify RED**
- [ ] **Step 3: Implement `src/lib/target-versioning-contract.ts` and `src/lib/target-versioning-logic.ts`**
- [ ] **Step 4: Run unit tests to verify GREEN**

---

### Task 2: Target Links & Versions API + End-to-End Telemetry Attribution

**Files:**
- Create: `src/app/api/target-links/route.ts`
- Modify: `src/lib/visitor-telemetry.ts`
- Modify: `src/lib/intent-tracker.ts`
- Modify: `src/components/VisitorTracker.tsx`
- Modify: `src/app/api/visitors/route.ts`
- Modify: `src/app/api/intent/route.ts`

**Interfaces:**
- Consumes: `PortfolioVersionConfig`, `TargetInviteLink`, `TargetAttribution`, `INITIAL_PORTFOLIO_VERSIONS`, `ensureUniqueSlug`
- Produces:
  - `GET /api/target-links`, `POST /api/target-links`, `PATCH /api/target-links`, `DELETE /api/target-links`
  - `saveTargetAttribution(attr: TargetAttribution): void` and `getActiveTargetAttribution(): TargetAttribution | null` in `src/lib/visitor-telemetry.ts`
  - `targetLinkId`, `targetSlug`, `targetLabel`, `portfolioVersion` persisted on `VisitorJourney` and `IntentRecord`

- [ ] **Step 1: Add `saveTargetAttribution` and `getActiveTargetAttribution` to `src/lib/visitor-telemetry.ts` and wire into `VisitorTracker.tsx` and `intent-tracker.ts`**
- [ ] **Step 2: Extend `VisitorJourney` (`src/app/api/visitors/route.ts`) and `IntentRecord` (`src/app/api/intent/route.ts`) to store target link attribution**
- [ ] **Step 3: Implement `src/app/api/target-links/route.ts` for managing versions (`v1..v4+`), target links, and hit tracking**

---

### Task 3: Adaptive Versioned Portfolio Views & Dynamic Routes (`/[versionId]` & `/[versionId]/[slug]`)

**Files:**
- Modify: `src/components/Hero.tsx` (accept optional `heroOverride`, `recipientBadge`, `versionCode`)
- Modify: `src/components/ExpoFocusNavigator.tsx` (accept optional `defaultTabId`)
- Modify: `src/components/SelectedWork.tsx` (accept optional `projectOrder`)
- Modify: `src/components/RecruiterFitMatcher.tsx` (accept optional `defaultPresetId`)
- Modify: `src/components/VideoFeedSection.tsx` (accept optional `defaultCategory`)
- Create: `src/components/PortfolioLandingView.tsx`
- Modify: `src/app/page.tsx`
- Create: `src/app/[versionId]/page.tsx`
- Create: `src/app/[versionId]/[slug]/page.tsx`

**Interfaces:**
- Consumes: `PortfolioVersionConfig`, `TargetInviteLink`, `orderProjectsForVersion`, `saveTargetAttribution`
- Produces:
  - Tailored rendering for `/v1`, `/v2`, `/v3`, `/v4` (and custom `v5+`) and `/[versionId]/[slug]` (plus `/in/[slug]`)

- [ ] **Step 1: Add version override props to `Hero.tsx`, `ExpoFocusNavigator.tsx`, `SelectedWork.tsx`, `RecruiterFitMatcher.tsx`, and `VideoFeedSection.tsx`**
- [ ] **Step 2: Create `src/components/PortfolioLandingView.tsx` and update `src/app/page.tsx` to use it**
- [ ] **Step 3: Create dynamic routes `src/app/[versionId]/page.tsx` and `src/app/[versionId]/[slug]/page.tsx`**

---

### Task 4: Admin Targeting & Version Manager UX (`AdminTargetingManager.tsx`)

**Files:**
- Create: `src/components/AdminTargetingManager.tsx`
- Modify: `src/app/admin/page.tsx`
- Modify: `PROJECT_CONTEXT.md`

**Interfaces:**
- Consumes: `/api/target-links`, `VisitorJourney[]`, `IntentRecord[]`, `computeLeadTemperature`, `buildPitchTemplate`
- Produces:
  - 1-click Smart Link Generator with Named vs Stealth slug toggle, auto-copy, EN/PL pitch copy buttons, live temperature badge (`⏳ / 👀 / 🔥`), mini-funnel checklist, and full per-link action timeline
  - Visual Version Editor (`v1..v4+`) with Hero text editor, 1-click project order arrows, clone version (`v5`), and safe admin preview button
  - Target badges displayed in the Visitors and Intent tabs of `/admin`

- [ ] **Step 1: Create `src/components/AdminTargetingManager.tsx`**
- [ ] **Step 2: Integrate `"targeting"` tab and target attribution badges into `src/app/admin/page.tsx`**
- [ ] **Step 3: Update `PROJECT_CONTEXT.md` and run all unit tests, `npx tsc --noEmit`, and `npm run lint`**
