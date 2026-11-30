# Engineering Video Feed ("Lab Shorts & R&D Action") — Design Specification

**Date:** 2026-10-24  
**Project:** `roman-deyneko-portfolio`  
**Status:** Draft for Review

---

## 1. Goal & User Experience

Build a self-contained, TikTok-style vertical engineering video player and showcase (**"Lab Shorts & R&D Action"**) positioned **at the very end of the main portfolio page** (`src/app/page.tsx`, immediately after `<Contact />` and before `<Footer />`), accompanied by a full video management tab in the Admin Panel (`/admin`).

### Key UX Principles
1. **End-of-Page Reward:** Visitors who scroll to the bottom of the portfolio discover an engaging, relaxed engineering showcase where they can flip through real hardware tests, PLC/SCADA runs, and R&D clips.
2. **Pure On-Site TikTok Mechanics (No External TikTok Links):** No external links to TikTok or third-party social iframes. All playback, swipe navigation, double-tap likes, sound toggling, and progress scrubbing work natively on the site.
3. **Interactive "Cyber-Phone" 9:16 Frame + Fullscreen Mode:**
   - Embedded 9:16 smartphone-inspired vertical viewport with industrial gold (`#c4a160`) and obsidian (`#11100e`) styling.
   - Auto-plays muted when scrolled into view (`IntersectionObserver`), with a prominent 1-click sound toggle (`Mute / Unmute`).
   - Single tap toggles Play/Pause with an animated center indicator; double tap triggers a floating heart animation and increments the clip's like counter.
   - Swipe up/down (touch), Up/Down buttons, or keyboard arrows (`ArrowUp` / `ArrowDown`) switch between clips with wrap-around navigation.
   - Optional **Fullscreen mode** expands the vertical feed to the full viewport for mobile and desktop immersion.
   - Desktop companion playlist next to the phone frame allows direct selection and category filtering (`All`, `Hardware`, `PLC & SCADA`, `Mesh & IoT`, `Lab Fun`).
4. **Built-in Demo Synthesizer Fallback:** If a starter clip has no uploaded `.mp4` file yet (or uses a `demo://` scheme), the player renders an interactive animated hardware/oscilloscope canvas simulation so the feed works out of the box before custom videos are uploaded.

---

## 2. Modular Architecture & File Structure

Following the repository's **Modular Triad** (`contract` → `logic` → `transport/view`) and strict typing rules (no `any`, no `Record<string, unknown>`, 80–250 lines target per new module):

```text
src/
├── lib/
│   ├── video-feed-contract.ts        # [CONTRACT] Strict types, DTOs, categories, starter clips
│   ├── video-feed-logic.ts           # [LOGIC] Pure sorting, filtering, wrap-around nav, validation
│   └── video-feed-logic.test.ts      # [TEST] Unit tests for pure video feed logic
├── app/
│   ├── api/
│   │   └── videos/
│   │       ├── route.ts              # [API] GET list, POST upload/create, PATCH update/like, DELETE
│   │       └── stream/
│   │           └── [filename]/
│   │               └── route.ts      # [STREAM] HTTP 206 Partial Content video file streaming
│   ├── admin/
│   │   └── page.tsx                  # [ADMIN SHELL] Adds "videos" tab mounting AdminVideoManager
│   └── page.tsx                      # [HOME PAGE] Mounts <VideoFeedSection lang={lang} /> after <Contact />
└── components/
    ├── VideoFeedSection.tsx          # [VIEW] Cyber-Phone TikTok player, overlay, fullscreen & playlist
    └── AdminVideoManager.tsx         # [ADMIN VIEW] Upload MP4/WebM/MOV, edit metadata, reorder, delete
```

---

## 3. Data Contract (`src/lib/video-feed-contract.ts`)

```ts
export type VideoCategory = "hardware" | "plc-scada" | "mesh-iot" | "lab-fun";

export interface VideoClip {
  id: string;
  titleEn: string;
  titlePl: string;
  descriptionEn: string;
  descriptionPl: string;
  category: VideoCategory;
  videoUrl: string; // e.g. "/api/videos/stream/clip-123.mp4" or "demo://mesh-oscilloscope"
  posterUrl?: string;
  tags: string[];
  relatedProjectId?: string; // Optional link to "/projects/[id]"
  likes: number;
  durationSec: number;
  published: boolean;
  order: number;
  createdAt: string;
}
```

### Persistent Storage (`./data`)
- **Metadata File:** `data/videos.json` managed via `readJsonData` / `writeJsonData` from `src/lib/server-storage.ts`.
- **Binary Video Directory:** `data/videos/` inside `getStorageDir()` so uploaded video files survive Docker container restarts (`./data:/app/data` volume).
- **Allowed Video Formats:** `.mp4`, `.webm`, `.mov` (up to `100 MB` per file).

---

## 4. API & Streaming Specifications

1. **`GET /api/videos`**
   - Returns `{ clips: VideoClip[] }` sorted by `order` ascending. Initializes `data/videos.json` with starter engineering clips if absent.
2. **`POST /api/videos` (Admin Authenticated)**
   - Accepts `multipart/form-data` (with binary `file` or direct `videoUrl` + metadata fields).
   - Validates admin token cookie/header via existing admin auth mechanism.
   - Sanitizes filename, writes binary to `data/videos/<timestamp>-<slug>.<ext>`, appends new `VideoClip` to `data/videos.json`.
3. **`PATCH /api/videos`**
   - Public action: `{ action: "like", id: string }` increments `likes` atomically.
   - Admin actions (requires admin auth): `{ action: "update", clip: ... }` or `{ action: "reorder", orderedIds: string[] }`.
4. **`DELETE /api/videos?id=<id>` (Admin Authenticated)**
   - Removes clip from `data/videos.json` and unlinks local file in `data/videos/` if it belongs to local storage.
5. **`GET /api/videos/stream/[filename]`**
   - Path-traversal guard (`path.basename(filename)`).
   - Supports `Range: bytes=start-end` header, returning `206 Partial Content` with `Content-Range`, `Accept-Ranges: bytes`, and proper MIME type (`video/mp4`, `video/webm`, `video/quicktime`).

---

## 5. Error Handling & Testing

- **Path Traversal & Security:** Stream route rejects any filename containing `/`, `..`, or unsupported extensions. Upload route enforces admin authentication and file size/type limits.
- **Browser Autoplay Policy:** Videos always start `muted={true}` on scroll-in and expose a clear unmute button; playback promises catch `NotAllowedError` gracefully without console errors.
- **Unit Testing:** `src/lib/video-feed-logic.test.ts` verifies clip sorting, category filtering, next/previous cyclic index calculation, filename sanitization, and MIME validation.
- **Static & Build Validation:** `npm run lint` and `npx tsc --noEmit` must pass with zero errors. Also update `PROJECT_CONTEXT.md` per repository rules.
