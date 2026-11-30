import path from "node:path";
import {
  ALLOWED_VIDEO_EXTENSIONS,
  MAX_VIDEO_UPLOAD_BYTES,
  type VideoCategory,
  type VideoClip,
  type VideoValidationResult,
} from "./video-feed-contract";

/**
 * Returns published clips optionally filtered by category and sorted by `order` ascending.
 */
export function getPublishedClips(
  clips: VideoClip[],
  category: VideoCategory | "all"
): VideoClip[] {
  return clips
    .filter((clip) => {
      if (!clip.published) return false;
      if (category === "all") return true;
      return clip.category === category;
    })
    .slice()
    .sort((a, b) => a.order - b.order);
}

/**
 * Computes the next or previous clip index with seamless wrap-around.
 */
export function getNextClipIndex(
  currentIndex: number,
  total: number,
  direction: "next" | "prev"
): number {
  if (total <= 1) return 0;

  const safeCurrent = Math.max(0, Math.min(currentIndex, total - 1));
  if (direction === "next") {
    return (safeCurrent + 1) % total;
  }
  return (safeCurrent - 1 + total) % total;
}

/**
 * Sanitizes a user-supplied video filename, rejecting path traversal attempts
 * and unsupported extensions. Returns a clean filename or `null` if invalid.
 */
export function sanitizeVideoFilename(originalName: string): string | null {
  if (!originalName || typeof originalName !== "string") return null;
  if (originalName.includes("..") || originalName.includes("/") || originalName.includes("\\")) {
    return null;
  }

  const ext = path.extname(originalName).toLowerCase();
  if (!(ext in ALLOWED_VIDEO_EXTENSIONS)) {
    return null;
  }

  const base = path
    .basename(originalName, path.extname(originalName))
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  const safeBase = base.length > 0 ? base : "clip";
  return `${safeBase}${ext}`;
}

/**
 * Validates video upload metadata (filename extension and byte size).
 */
export function validateVideoUploadMeta(
  filename: string,
  sizeBytes: number
): VideoValidationResult {
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, error: "Файл порожній або пошкоджений." };
  }
  if (sizeBytes > MAX_VIDEO_UPLOAD_BYTES) {
    return { ok: false, error: "Розмір відео перевищує ліміт 100 МБ." };
  }

  const sanitizedFilename = sanitizeVideoFilename(filename);
  if (!sanitizedFilename) {
    return {
      ok: false,
      error: "Непідтримуваний формат файлу. Дозволено лише .mp4, .webm, .mov.",
    };
  }

  const ext = path.extname(sanitizedFilename).toLowerCase();
  const mimeType = ALLOWED_VIDEO_EXTENSIONS[ext];
  if (!mimeType) {
    return {
      ok: false,
      error: "Непідтримуваний MIME-тип відео.",
    };
  }

  return {
    ok: true,
    sanitizedFilename,
    mimeType,
  };
}

/**
 * Deterministically reorders a list of clips based on an array of clip IDs.
 * Clips not present in `orderedIds` keep their relative order at the end.
 */
export function reorderVideoClips(
  clips: VideoClip[],
  orderedIds: string[]
): VideoClip[] {
  const byId = new Map<string, VideoClip>();
  for (const clip of clips) {
    byId.set(clip.id, clip);
  }

  const result: VideoClip[] = [];
  const seen = new Set<string>();

  for (const id of orderedIds) {
    const found = byId.get(id);
    if (found && !seen.has(id)) {
      result.push(found);
      seen.add(id);
    }
  }

  const remaining = clips
    .filter((c) => !seen.has(c.id))
    .slice()
    .sort((a, b) => a.order - b.order);

  for (const rem of remaining) {
    result.push(rem);
  }

  return result.map((clip, index) => ({
    ...clip,
    order: index,
  }));
}
