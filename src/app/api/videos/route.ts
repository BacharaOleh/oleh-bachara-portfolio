import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { getStorageDir, readJsonData, writeJsonData } from "@/lib/server-storage";
import { getOrInitSecurityConfig, verifySessionToken } from "@/app/api/admin-auth/route";
import {
  INITIAL_VIDEO_CLIPS,
  type VideoCategory,
  type VideoClip,
} from "@/lib/video-feed-contract";
import {
  reorderVideoClips,
  validateVideoUploadMeta,
} from "@/lib/video-feed-logic";

export const dynamic = "force-dynamic";

const VIDEOS_JSON_FILE = "videos.json";

function getVideosDirectory(): string {
  const baseDir = getStorageDir();
  const videosDir = path.join(/*turbopackIgnore: true*/ baseDir, "videos");
  if (!fs.existsSync(/*turbopackIgnore: true*/ videosDir)) {
    fs.mkdirSync(/*turbopackIgnore: true*/ videosDir, { recursive: true, mode: 0o775 });
  }
  return videosDir;
}

function loadClips(): VideoClip[] {
  const stored = readJsonData<VideoClip[]>(VIDEOS_JSON_FILE, INITIAL_VIDEO_CLIPS);
  if (!Array.isArray(stored) || stored.length === 0) {
    writeJsonData(VIDEOS_JSON_FILE, INITIAL_VIDEO_CLIPS);
    return INITIAL_VIDEO_CLIPS;
  }
  return stored.slice().sort((a, b) => a.order - b.order);
}

function isAuthorizedAdmin(req: Request, bodyToken?: string): boolean {
  const authHeader = req.headers.get("authorization") || "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const token = bearerToken || bodyToken || "";
  if (!token) return false;
  const security = getOrInitSecurityConfig();
  return verifySessionToken(token, security.sessionSecret);
}

function parseCategory(raw: string): VideoCategory {
  if (raw === "hardware" || raw === "plc-scada" || raw === "mesh-iot" || raw === "lab-fun") {
    return raw;
  }
  return "hardware";
}

function parseTags(raw: string): string[] {
  return raw
    .split(/[, ]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
    .map((t) => (t.startsWith("#") ? t : `#${t}`))
    .slice(0, 8);
}

export async function GET(): Promise<NextResponse> {
  const clips = loadClips();
  return NextResponse.json({ clips });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "Очікується multipart/form-data." },
        { status: 400 }
      );
    }

    const formData = await req.formData();
    const formToken = String(formData.get("token") || "");
    if (!isAuthorizedAdmin(req, formToken)) {
      return NextResponse.json({ error: "Неавторизований доступ." }, { status: 401 });
    }

    const titleEn = String(formData.get("titleEn") || "").trim();
    const titlePl = String(formData.get("titlePl") || titleEn).trim();
    const descriptionEn = String(formData.get("descriptionEn") || "").trim();
    const descriptionPl = String(formData.get("descriptionPl") || descriptionEn).trim();
    const category = parseCategory(String(formData.get("category") || "hardware"));
    const tags = parseTags(String(formData.get("tags") || "#Engineering #R&D"));
    const relatedProjectIdRaw = String(formData.get("relatedProjectId") || "").trim();
    const durationSec = Math.max(5, Math.min(300, Number(formData.get("durationSec") || 20)));
    const externalUrl = String(formData.get("videoUrl") || "").trim();
    const fileEntry = formData.get("file");

    if (!titleEn) {
      return NextResponse.json({ error: "Вкажіть назву відео (EN)." }, { status: 400 });
    }

    let resolvedVideoUrl = externalUrl;

    if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
      const validation = validateVideoUploadMeta(fileEntry.name, fileEntry.size);
      if (!validation.ok) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }

      const storedFilename = `${Date.now()}-${validation.sanitizedFilename}`;
      const videosDir = getVideosDirectory();
      const targetPath = path.join(/*turbopackIgnore: true*/ videosDir, storedFilename);
      const arrayBuffer = await fileEntry.arrayBuffer();
      fs.writeFileSync(/*turbopackIgnore: true*/ targetPath, Buffer.from(arrayBuffer));
      resolvedVideoUrl = `/api/videos/stream/${storedFilename}`;
    }

    if (!resolvedVideoUrl) {
      return NextResponse.json(
        { error: "Завантажте відеофайл (.mp4, .webm, .mov) або вкажіть прямий URL." },
        { status: 400 }
      );
    }

    const existing = loadClips();
    const newClip: VideoClip = {
      id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      titleEn,
      titlePl: titlePl || titleEn,
      descriptionEn,
      descriptionPl: descriptionPl || descriptionEn,
      category,
      videoUrl: resolvedVideoUrl,
      tags: tags.length > 0 ? tags : ["#Engineering"],
      relatedProjectId: relatedProjectIdRaw || undefined,
      likes: 1,
      durationSec,
      published: true,
      order: existing.length,
      createdAt: new Date().toISOString(),
    };

    const updated = [...existing, newClip];
    writeJsonData(VIDEOS_JSON_FILE, updated);

    return NextResponse.json({ ok: true, clip: newClip, clips: updated });
  } catch (err) {
    console.error("[api/videos POST] Error:", err);
    return NextResponse.json({ error: "Помилка збереження відео." }, { status: 500 });
  }
}

interface PatchBody {
  action?: "like" | "update" | "reorder";
  token?: string;
  id?: string;
  orderedIds?: string[];
  updates?: Partial<VideoClip>;
}

export async function PATCH(req: Request): Promise<NextResponse> {
  try {
    const body = (await req.json()) as PatchBody;
    const clips = loadClips();

    if (body.action === "like" && body.id) {
      const updated = clips.map((clip) =>
        clip.id === body.id ? { ...clip, likes: clip.likes + 1 } : clip
      );
      writeJsonData(VIDEOS_JSON_FILE, updated);
      const likedClip = updated.find((c) => c.id === body.id) || null;
      return NextResponse.json({ ok: true, clip: likedClip, clips: updated });
    }

    if (!isAuthorizedAdmin(req, body.token)) {
      return NextResponse.json({ error: "Неавторизований доступ." }, { status: 401 });
    }

    if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
      const reordered = reorderVideoClips(clips, body.orderedIds);
      writeJsonData(VIDEOS_JSON_FILE, reordered);
      return NextResponse.json({ ok: true, clips: reordered });
    }

    if (body.action === "update" && body.id && body.updates) {
      const u = body.updates;
      const updated = clips.map((clip) => {
        if (clip.id !== body.id) return clip;
        return {
          ...clip,
          titleEn: typeof u.titleEn === "string" && u.titleEn.trim() ? u.titleEn.trim() : clip.titleEn,
          titlePl: typeof u.titlePl === "string" && u.titlePl.trim() ? u.titlePl.trim() : clip.titlePl,
          descriptionEn:
            typeof u.descriptionEn === "string" ? u.descriptionEn.trim() : clip.descriptionEn,
          descriptionPl:
            typeof u.descriptionPl === "string" ? u.descriptionPl.trim() : clip.descriptionPl,
          category: u.category ? parseCategory(u.category) : clip.category,
          tags: Array.isArray(u.tags) ? u.tags : clip.tags,
          relatedProjectId:
            typeof u.relatedProjectId === "string"
              ? u.relatedProjectId.trim() || undefined
              : clip.relatedProjectId,
          published: typeof u.published === "boolean" ? u.published : clip.published,
          durationSec:
            typeof u.durationSec === "number" && u.durationSec > 0 ? u.durationSec : clip.durationSec,
        };
      });
      writeJsonData(VIDEOS_JSON_FILE, updated);
      return NextResponse.json({ ok: true, clips: updated });
    }

    return NextResponse.json({ error: "Невідома дія." }, { status: 400 });
  } catch (err) {
    console.error("[api/videos PATCH] Error:", err);
    return NextResponse.json({ error: "Помилка оновлення відео." }, { status: 500 });
  }
}

export async function DELETE(req: Request): Promise<NextResponse> {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id") || "";
    const queryToken = url.searchParams.get("token") || "";

    if (!isAuthorizedAdmin(req, queryToken)) {
      return NextResponse.json({ error: "Неавторизований доступ." }, { status: 401 });
    }
    if (!id) {
      return NextResponse.json({ error: "Не вказано ID відео." }, { status: 400 });
    }

    const clips = loadClips();
    const target = clips.find((c) => c.id === id);
    if (!target) {
      return NextResponse.json({ error: "Відео не знайдено." }, { status: 404 });
    }

    const remaining = clips
      .filter((c) => c.id !== id)
      .map((c, index) => ({ ...c, order: index }));

    writeJsonData(VIDEOS_JSON_FILE, remaining);

    if (target.videoUrl.startsWith("/api/videos/stream/")) {
      const filename = path.basename(target.videoUrl);
      const filePath = path.join(/*turbopackIgnore: true*/ getVideosDirectory(), filename);
      if (fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
        try {
          fs.unlinkSync(/*turbopackIgnore: true*/ filePath);
        } catch {
          // Non-blocking cleanup
        }
      }
    }

    return NextResponse.json({ ok: true, clips: remaining });
  } catch (err) {
    console.error("[api/videos DELETE] Error:", err);
    return NextResponse.json({ error: "Помилка видалення відео." }, { status: 500 });
  }
}
