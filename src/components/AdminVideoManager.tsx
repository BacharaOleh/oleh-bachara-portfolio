"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Film,
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Heart,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Plus,
} from "lucide-react";
import {
  INITIAL_VIDEO_CLIPS,
  VIDEO_CATEGORIES,
  type VideoCategory,
  type VideoClip,
} from "@/lib/video-feed-contract";

const PROJECT_OPTIONS = [
  { id: "", label: "— Без прив'язки до кейсу —" },
  { id: "san-pajda-automation", label: "01 · San-Pajda (Turbomixer & SCADA)" },
  { id: "goodvalley-automation", label: "02 · Goodvalley (PLC S7-1500 & Sensorics)" },
  { id: "wfm-industrial-mes", label: "03 · WFM & Industrial MES Platform" },
  { id: "embedded-mesh-iot", label: "04 · Distributed Embedded Mesh & Edge IoT" },
];

export function AdminVideoManager() {
  const [clips, setClips] = useState<VideoClip[]>(INITIAL_VIDEO_CLIPS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  // Create form state
  const [titleEn, setTitleEn] = useState<string>("");
  const [titlePl, setTitlePl] = useState<string>("");
  const [descriptionEn, setDescriptionEn] = useState<string>("");
  const [descriptionPl, setDescriptionPl] = useState<string>("");
  const [category, setCategory] = useState<VideoCategory>("hardware");
  const [tagsInput, setTagsInput] = useState<string>("#Hardware #R&D #Automation");
  const [relatedProjectId, setRelatedProjectId] = useState<string>("");
  const [durationSec, setDurationSec] = useState<number>(20);
  const [videoUrlInput, setVideoUrlInput] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const getAdminToken = (): string => {
    if (typeof window === "undefined") return "";
    return (
      sessionStorage.getItem("admin_session_token") ||
      localStorage.getItem("admin_session_token") ||
      ""
    );
  };

  const fetchClips = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/videos");
      if (res.ok) {
        const data = (await res.json()) as { clips?: VideoClip[] };
        if (Array.isArray(data.clips)) {
          setClips(data.clips);
        }
      }
    } catch {
      // Keep current state
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/videos")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { clips?: VideoClip[] } | null) => {
        if (active && data && Array.isArray(data.clips)) {
          setClips(data.clips);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!titleEn.trim()) {
      setStatusMessage({ text: "Вкажіть назву ролика (EN).", isError: true });
      return;
    }
    if (!selectedFile && !videoUrlInput.trim()) {
      setStatusMessage({
        text: "Оберіть відеофайл (.mp4, .webm, .mov) або вкажіть прямий URL.",
        isError: true,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = getAdminToken();
      const formData = new FormData();
      formData.append("token", token);
      formData.append("titleEn", titleEn.trim());
      formData.append("titlePl", (titlePl || titleEn).trim());
      formData.append("descriptionEn", descriptionEn.trim());
      formData.append("descriptionPl", (descriptionPl || descriptionEn).trim());
      formData.append("category", category);
      formData.append("tags", tagsInput);
      formData.append("relatedProjectId", relatedProjectId);
      formData.append("durationSec", String(durationSec));
      if (videoUrlInput.trim()) {
        formData.append("videoUrl", videoUrlInput.trim());
      }
      if (selectedFile) {
        formData.append("file", selectedFile);
      }

      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        clips?: VideoClip[];
      };

      if (!res.ok || !data.ok) {
        setStatusMessage({
          text: data.error || "Помилка додавання відео.",
          isError: true,
        });
        return;
      }

      if (Array.isArray(data.clips)) {
        setClips(data.clips);
      }
      setTitleEn("");
      setTitlePl("");
      setDescriptionEn("");
      setDescriptionPl("");
      setVideoUrlInput("");
      setSelectedFile(null);
      setStatusMessage({
        text: "Відео успішно додано в стрічку Lab Shorts!",
        isError: false,
      });
    } catch {
      setStatusMessage({ text: "Помилка з'єднання з сервером.", isError: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublished = async (clip: VideoClip) => {
    const token = getAdminToken();
    try {
      const res = await fetch("/api/videos", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "update",
          token,
          id: clip.id,
          updates: { published: !clip.published },
        }),
      });
      const data = (await res.json()) as { clips?: VideoClip[] };
      if (res.ok && Array.isArray(data.clips)) {
        setClips(data.clips);
      }
    } catch {
      // Ignore error
    }
  };

  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= clips.length) return;

    const next = clips.slice();
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    const orderedIds = next.map((c) => c.id);

    setClips(next.map((c, idx) => ({ ...c, order: idx })));

    const token = getAdminToken();
    try {
      const res = await fetch("/api/videos", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "reorder", token, orderedIds }),
      });
      const data = (await res.json()) as { clips?: VideoClip[] };
      if (res.ok && Array.isArray(data.clips)) {
        setClips(data.clips);
      }
    } catch {
      // Ignore error
    }
  };

  const handleDeleteClip = async (clip: VideoClip) => {
    if (!window.confirm(`Видалити відео «${clip.titleEn}»?`)) return;
    const token = getAdminToken();
    try {
      const res = await fetch(
        `/api/videos?id=${encodeURIComponent(clip.id)}&token=${encodeURIComponent(token)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = (await res.json()) as { clips?: VideoClip[] };
      if (res.ok && Array.isArray(data.clips)) {
        setClips(data.clips);
      }
    } catch {
      // Ignore error
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#eeece5] tracking-tight flex items-center gap-2">
            <Film size={18} className="text-[#c4a160]" />
            Керування Відео-стрічкою (Lab Shorts 9:16)
          </h2>
          <p className="text-xs text-[#a39c91] font-mono">
            Додавання відео прикладів роботи та інженерних шортсів у фінальний TikTok-блок сайту (всього: {clips.length})
          </p>
        </div>
        <button
          type="button"
          onClick={fetchClips}
          className="px-3.5 py-2 rounded-xl bg-[#11100e] border border-white/10 hover:border-[#c4a160]/50 text-xs font-mono text-[#eeece5] flex items-center gap-2 self-start cursor-pointer"
        >
          <RefreshCw size={13} className={isLoading ? "animate-spin text-[#c4a160]" : ""} />
          Оновити список
        </button>
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-mono flex items-center gap-2.5 ${
            statusMessage.isError
              ? "bg-red-500/10 border-red-500/30 text-red-300"
              : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
          }`}
        >
          {statusMessage.isError ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Upload / Add Video Form */}
      <form
        onSubmit={handleUploadSubmit}
        className="p-5 rounded-2xl bg-[#11100e] border border-white/10 space-y-4"
      >
        <div className="text-xs font-mono uppercase tracking-wider text-[#c4a160] flex items-center gap-2">
          <Plus size={14} /> Додати нове інженерне відео
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
              Назва відео (EN) *
            </label>
            <input
              type="text"
              required
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="e.g. ESP32-C6 Fieldbus Stress Test"
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
              Назва відео (PL — необов&apos;язково, якщо порожньо — дублює EN)
            </label>
            <input
              type="text"
              value={titlePl}
              onChange={(e) => setTitlePl(e.target.value)}
              placeholder="np. Test obciążeniowy magistrali ESP32-C6"
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
              Короткий опис (EN)
            </label>
            <textarea
              rows={2}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              placeholder="Short technical explanation of what happens in the video..."
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
              Короткий опис (PL)
            </label>
            <textarea
              rows={2}
              value={descriptionPl}
              onChange={(e) => setDescriptionPl(e.target.value)}
              placeholder="Krótki opis techniczny nagrania..."
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">Категорія</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as VideoCategory)}
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
            >
              {VIDEO_CATEGORIES.filter((c) => c.id !== "all").map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
              Прив&apos;язка до кейсу
            </label>
            <select
              value={relatedProjectId}
              onChange={(e) => setRelatedProjectId(e.target.value)}
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
            >
              {PROJECT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">Теги</label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="#ESP32 #SCADA #PLC"
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
              Тривалість (сек)
            </label>
            <input
              type="number"
              min={5}
              max={300}
              value={durationSec}
              onChange={(e) => setDurationSec(Number(e.target.value) || 20)}
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
              Завантажити відеофайл (.mp4, .webm, .mov до 100 МБ)
            </label>
            <input
              type="file"
              accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-1.5 text-xs font-mono text-[#eeece5] file:mr-3 file:rounded-lg file:border-0 file:bg-[#c4a160] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#11100e]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#a39c91] mb-1">
              Або прямий URL на відео / сімулятор (demo://mesh-packets)
            </label>
            <input
              type="text"
              value={videoUrlInput}
              onChange={(e) => setVideoUrlInput(e.target.value)}
              placeholder="https://... або залиште порожнім при виборі файлу"
              className="w-full bg-[#08090a] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-[#eeece5] focus:border-[#c4a160] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-[#c4a160] text-[#11100e] font-mono text-xs font-bold hover:bg-[#d4b270] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Upload size={14} />
            {isSubmitting ? "Завантаження..." : "Додати відео в стрічку"}
          </button>
        </div>
      </form>

      {/* Clips List */}
      <div className="space-y-3">
        {clips.map((clip, idx) => (
          <div
            key={clip.id}
            className="p-4 rounded-2xl bg-[#11100e] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#c4a160]/15 text-[#c4a160] font-semibold">
                  #{idx + 1} · {clip.category}
                </span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    clip.published
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-white/5 text-[#777168]"
                  }`}
                >
                  {clip.published ? "Опубліковано" : "Приховано"}
                </span>
                <span className="text-[10px] font-mono text-[#777168] flex items-center gap-1">
                  <Heart size={11} className="text-red-400" /> {clip.likes}
                </span>
                <span className="text-[10px] font-mono text-[#777168] truncate max-w-[220px]">
                  {clip.videoUrl}
                </span>
              </div>

              <h3 className="text-sm font-bold text-[#eeece5]">{clip.titleEn}</h3>
              <p className="text-xs text-[#a39c91] line-clamp-1">{clip.descriptionEn}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleMoveOrder(idx, "up")}
                disabled={idx === 0}
                title="Вище"
                className="p-2 rounded-lg bg-[#08090a] border border-white/10 text-[#eeece5] hover:border-[#c4a160] disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp size={14} />
              </button>
              <button
                type="button"
                onClick={() => handleMoveOrder(idx, "down")}
                disabled={idx === clips.length - 1}
                title="Нижче"
                className="p-2 rounded-lg bg-[#08090a] border border-white/10 text-[#eeece5] hover:border-[#c4a160] disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                onClick={() => handleTogglePublished(clip)}
                title={clip.published ? "Приховати" : "Опублікувати"}
                className="p-2 rounded-lg bg-[#08090a] border border-white/10 text-[#eeece5] hover:border-[#c4a160] cursor-pointer"
              >
                {clip.published ? <Eye size={14} /> : <EyeOff size={14} className="text-[#777168]" />}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteClip(clip)}
                title="Видалити"
                className="p-2 rounded-lg bg-red-500/10 border border-red-500/25 text-red-400 hover:bg-red-500/20 cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
