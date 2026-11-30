# Engineering Video Feed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a self-contained TikTok-style vertical engineering video feed ("Lab Shorts & R&D Action") at the very end of the main portfolio page, backed by persistent storage in `./data/videos` and a full video manager in `/admin`.

**Architecture:** Follows the Modular Triad (`video-feed-contract.ts` → `video-feed-logic.ts` → API routes & UI components). Videos and metadata persist in `./data/videos/` and `./data/videos.json`, streamed via an HTTP 206 Range endpoint, with interactive procedural engineering simulations (`demo://...`) as zero-config starter clips alongside uploaded `.mp4/.webm/.mov` videos.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Lucide React, Node.js 26 native test runner.

**Spec:** `docs/superpowers/specs/2026-10-24-engineering-video-feed-design.md`

## Global Constraints

- Strict TypeScript typing: no `any`, no `Record<string, unknown>`, explicit parameter and return types on all functions.
- No external links to TikTok or social embeds; 100% self-contained on-site TikTok-style player.
- Positioned at the very end of `<main>` in `src/app/page.tsx` immediately after `<Contact />` and before `<Footer />`.
- Persistent storage inside `DATA_DIR` (`./data/videos.json` and `./data/videos/`).

## Review Focus

- Path traversal attempt in `/api/videos/stream/[filename]` (`../admin-security.json`) must be rejected.
- Unsupported file extensions or oversized video uploads (>100 MB) must return a clear typed validation error.
- Empty filtered clip list when switching categories must not throw out-of-bounds index errors.
- Wrap-around navigation at index `0` (previous) and `length - 1` (next) must cycle smoothly.
- Reordering clips in admin must deterministically update `order` fields without losing unpublished clips.

---

### Task 1: Video Feed Contract & Pure Logic with TDD

**Files:**
- Create: `src/lib/video-feed-contract.ts`
- Create: `src/lib/video-feed-logic.ts`
- Test: `src/lib/video-feed-logic.test.ts`

**Interfaces:**
- Produces:
  - `VideoCategory`, `VideoClip`, `VideoValidationResult`, `INITIAL_VIDEO_CLIPS` in `src/lib/video-feed-contract.ts`
  - `getPublishedClips(clips: VideoClip[], category: VideoCategory | "all"): VideoClip[]`
  - `getNextClipIndex(currentIndex: number, total: number, direction: "next" | "prev"): number`
  - `sanitizeVideoFilename(originalName: string): string | null`
  - `validateVideoUploadMeta(filename: string, sizeBytes: number): VideoValidationResult`
  - `reorderVideoClips(clips: VideoClip[], orderedIds: string[]): VideoClip[]`

- [ ] **Step 1: Write the failing test in `src/lib/video-feed-logic.test.ts`**
- [ ] **Step 2: Run `node --test src/lib/video-feed-logic.test.ts` to verify RED**
- [ ] **Step 3: Implement `src/lib/video-feed-contract.ts` and `src/lib/video-feed-logic.ts`**
- [ ] **Step 4: Run `node --test src/lib/video-feed-logic.test.ts` to verify GREEN**

---

### Task 2: Persistent Video API & HTTP 206 Range Streaming Route

**Files:**
- Modify: `src/app/api/admin-auth/route.ts` (export `verifySessionToken` for reuse in `/api/videos`)
- Create: `src/app/api/videos/route.ts`
- Create: `src/app/api/videos/stream/[filename]/route.ts`

**Interfaces:**
- Consumes: `VideoClip`, `INITIAL_VIDEO_CLIPS`, `sanitizeVideoFilename`, `validateVideoUploadMeta`, `reorderVideoClips`
- Produces:
  - `GET /api/videos`, `POST /api/videos`, `PATCH /api/videos`, `DELETE /api/videos`
  - `GET /api/videos/stream/[filename]` with HTTP 206 Range support

- [ ] **Step 1: Export `verifySessionToken` in `src/app/api/admin-auth/route.ts`**
- [ ] **Step 2: Implement `src/app/api/videos/route.ts` and `src/app/api/videos/stream/[filename]/route.ts`**
- [ ] **Step 3: Verify TypeScript compilation of API routes**

---

### Task 3: Cyber-Phone TikTok Player & End-of-Page Integration

**Files:**
- Create: `src/components/VideoFeedCanvasDemo.tsx`
- Create: `src/components/VideoFeedSection.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `GET /api/videos`, `PATCH /api/videos`, `VideoClip`, `getPublishedClips`, `getNextClipIndex`
- Produces: `<VideoFeedSection lang={lang} />` mounted after `<Contact lang={lang} />` in `src/app/page.tsx`

- [ ] **Step 1: Create `src/components/VideoFeedCanvasDemo.tsx` for animated 9:16 hardware/PLC/mesh visual clips**
- [ ] **Step 2: Create `src/components/VideoFeedSection.tsx` with Cyber-Phone frame, swipe/wheel/keyboard navigation, double-tap heart animation, sound toggle, progress bar, playlist, and fullscreen mode**
- [ ] **Step 3: Mount `<VideoFeedSection lang={lang} />` at the bottom of `<main>` in `src/app/page.tsx`**

---

### Task 4: Admin Video Manager & Documentation Update

**Files:**
- Create: `src/components/AdminVideoManager.tsx`
- Modify: `src/app/admin/page.tsx`
- Modify: `PROJECT_CONTEXT.md`

**Interfaces:**
- Consumes: `/api/videos` (`GET`, `POST`, `PATCH`, `DELETE`), `VideoClip`, `VideoCategory`
- Produces: `<AdminVideoManager adminToken={sessionToken} />` inside `activeTab === "videos"` in `src/app/admin/page.tsx`

- [ ] **Step 1: Create `src/components/AdminVideoManager.tsx` with file upload, bilingual form, reorder, publish toggle, preview, and delete**
- [ ] **Step 2: Wire `"videos"` tab into `src/app/admin/page.tsx`**
- [ ] **Step 3: Update `PROJECT_CONTEXT.md` and run `node --test src/lib/video-feed-logic.test.ts`, `npx tsc --noEmit`, and `npm run lint`**
