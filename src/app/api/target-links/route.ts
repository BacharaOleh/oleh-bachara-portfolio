import { NextResponse } from "next/server";
import { readJsonData, writeJsonData } from "@/lib/server-storage";
import { getOrInitSecurityConfig, verifySessionToken } from "@/app/api/admin-auth/route";
import {
  CODE_PORTFOLIO_VERSIONS,
  type TargetInviteLink,
  type VersionRuntimeSettings,
} from "@/lib/target-versioning-contract";
import {
  ensureUniqueSlug,
  generateStealthSlug,
} from "@/lib/target-versioning-logic";
import type { Lang } from "@/data/portfolio-data";

export const dynamic = "force-dynamic";

const TARGET_LINKS_FILE = "target-links.json";
const VERSION_SETTINGS_FILE = "version-settings.json";

const DEFAULT_SETTINGS: VersionRuntimeSettings = {
  disabledVersions: [],
  defaultRootVersionId: "default",
};

const SEED_LINKS: TargetInviteLink[] = [];

export function getStoredTargetLinks(): TargetInviteLink[] {
  const stored = readJsonData<TargetInviteLink[]>(TARGET_LINKS_FILE, SEED_LINKS);
  if (!Array.isArray(stored)) return [];
  return stored;
}

export function getVersionRuntimeSettings(): VersionRuntimeSettings {
  const stored = readJsonData<VersionRuntimeSettings>(
    VERSION_SETTINGS_FILE,
    DEFAULT_SETTINGS
  );
  if (!stored || !Array.isArray(stored.disabledVersions)) {
    return DEFAULT_SETTINGS;
  }
  return stored;
}

export function registerTargetLinkHit(
  slug: string,
  isPreview = false
): TargetInviteLink | null {
  const normalizedSlug = slug.trim().toLowerCase();
  const links = getStoredTargetLinks();
  const idx = links.findIndex((l) => l.slug.toLowerCase() === normalizedSlug);
  if (idx === -1) return null;

  const found = links[idx];
  if (!found.active) return null;

  if (!isPreview) {
    found.clicks = (found.clicks || 0) + 1;
    found.lastVisitedAt = new Date().toISOString();
    writeJsonData(TARGET_LINKS_FILE, links);
  }
  return found;
}

function isAuthorizedAdmin(req: Request, bodyToken?: string): boolean {
  const authHeader = req.headers.get("authorization") || "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const token = bearerToken || bodyToken || "";
  if (!token) return false;
  const security = getOrInitSecurityConfig();
  return verifySessionToken(token, security.sessionSecret);
}

export async function GET(): Promise<NextResponse> {
  const links = getStoredTargetLinks();
  const settings = getVersionRuntimeSettings();
  return NextResponse.json({
    versions: CODE_PORTFOLIO_VERSIONS,
    settings,
    links,
  });
}

interface CreateLinkBody {
  token?: string;
  label?: string;
  versionId?: string;
  desiredSlug?: string;
  useStealthSlug?: boolean;
  recipientBadge?: string;
  defaultLang?: Lang;
  notes?: string;
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    const body = (await req.json()) as CreateLinkBody;
    if (!isAuthorizedAdmin(req, body.token)) {
      return NextResponse.json({ error: "Неавторизований доступ." }, { status: 401 });
    }

    const label = (body.label || "").trim();
    if (!label) {
      return NextResponse.json(
        { error: "Вкажіть підпис ссилки (наприклад: Siemens Mobility — HR Anna)." },
        { status: 400 }
      );
    }

    const existing = getStoredTargetLinks();
    const rawCandidate = body.useStealthSlug
      ? generateStealthSlug()
      : (body.desiredSlug || label).trim();
    const slug = ensureUniqueSlug(rawCandidate, existing);

    const versionId = (body.versionId || "v1").trim().toLowerCase();
    const defaultLang: Lang = body.defaultLang === "pl" ? "pl" : "en";
    const recipientBadge = (body.recipientBadge || "").trim() || undefined;
    const notes = (body.notes || "").trim() || undefined;

    const newLink: TargetInviteLink = {
      id: `lnk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      slug,
      versionId,
      label,
      recipientBadge,
      defaultLang,
      notes,
      active: true,
      clicks: 0,
      createdAt: new Date().toISOString(),
    };

    const updated = [newLink, ...existing];
    writeJsonData(TARGET_LINKS_FILE, updated);

    return NextResponse.json({ ok: true, link: newLink, links: updated });
  } catch (err) {
    console.error("[api/target-links POST] Error:", err);
    return NextResponse.json({ error: "Помилка створення ссилки." }, { status: 500 });
  }
}

interface PatchLinkBody {
  action?: "hit" | "toggle_link" | "update_settings";
  token?: string;
  id?: string;
  slug?: string;
  isAdminDevice?: boolean;
  disabledVersions?: string[];
  defaultRootVersionId?: string;
}

export async function PATCH(req: Request): Promise<NextResponse> {
  try {
    const body = (await req.json()) as PatchLinkBody;

    if (body.action === "hit" && body.slug) {
      const link = registerTargetLinkHit(body.slug, Boolean(body.isAdminDevice));
      return NextResponse.json({ ok: Boolean(link), link });
    }

    if (!isAuthorizedAdmin(req, body.token)) {
      return NextResponse.json({ error: "Неавторизований доступ." }, { status: 401 });
    }

    if (body.action === "toggle_link" && body.id) {
      const links = getStoredTargetLinks();
      const updated = links.map((l) =>
        l.id === body.id ? { ...l, active: !l.active } : l
      );
      writeJsonData(TARGET_LINKS_FILE, updated);
      return NextResponse.json({ ok: true, links: updated });
    }

    if (body.action === "update_settings") {
      const current = getVersionRuntimeSettings();
      const nextSettings: VersionRuntimeSettings = {
        disabledVersions: Array.isArray(body.disabledVersions)
          ? body.disabledVersions
          : current.disabledVersions,
        defaultRootVersionId:
          typeof body.defaultRootVersionId === "string"
            ? body.defaultRootVersionId
            : current.defaultRootVersionId,
      };
      writeJsonData(VERSION_SETTINGS_FILE, nextSettings);
      return NextResponse.json({ ok: true, settings: nextSettings });
    }

    return NextResponse.json({ error: "Невідома дія." }, { status: 400 });
  } catch (err) {
    console.error("[api/target-links PATCH] Error:", err);
    return NextResponse.json({ error: "Помилка оновлення." }, { status: 500 });
  }
}

export async function DELETE(req: Request): Promise<NextResponse> {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id") || "";
    const token = url.searchParams.get("token") || "";

    if (!isAuthorizedAdmin(req, token)) {
      return NextResponse.json({ error: "Неавторизований доступ." }, { status: 401 });
    }
    if (!id) {
      return NextResponse.json({ error: "Не вказано ID." }, { status: 400 });
    }

    const links = getStoredTargetLinks();
    const remaining = links.filter((l) => l.id !== id);
    writeJsonData(TARGET_LINKS_FILE, remaining);

    return NextResponse.json({ ok: true, links: remaining });
  } catch (err) {
    console.error("[api/target-links DELETE] Error:", err);
    return NextResponse.json({ error: "Помилка видалення." }, { status: 500 });
  }
}
