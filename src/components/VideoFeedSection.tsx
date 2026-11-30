"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Heart,
  ChevronUp,
  ChevronDown,
  Maximize2,
  Minimize2,
  Sparkles,
  ArrowUpRight,
  Film,
} from "lucide-react";
import type { Lang } from "@/data/portfolio-data";
import {
  INITIAL_VIDEO_CLIPS,
  VIDEO_CATEGORIES,
  type VideoCategory,
  type VideoClip,
} from "@/lib/video-feed-contract";
import { getNextClipIndex, getPublishedClips } from "@/lib/video-feed-logic";
import { VideoFeedCanvasDemo } from "@/components/VideoFeedCanvasDemo";

const COPY = {
  en: {
    eyebrow: "Bonus / End-of-page Lab Reel",
    title: "Made it to the bottom? Chill & swipe through real engineering shorts.",
    subtitle:
      "Vertical R&D feed: PLC commissioning, ESP32-C6 mesh failover tests, oscilloscope captures, and late-night hardware builds. Swipe up/down or use the arrows.",
    caseLink: "Open full system case",
    playlistTitle: "Lab Reel Queue",
     swipeHint: "Swipe ↑↓ or tap arrows to flip clips · Double-tap to like",
    playing: "NOW PLAYING",
    unmuteHint: "Tap sound icon for audio",
  },
  pl: {
    eyebrow: "Bonus / Rolki z Laboratorium R&D",
    title: "Dotarłeś do końca? Odpocznij i przewiń krótkie wideo z uruchomień.",
    subtitle:
      "Pionowy feed inżynierski: uruchomienia PLC, testy sieci mesh ESP32-C6, przebiegi z oscyloskopu i nocne prototypowanie. Przesuwaj góra/dół lub użyj strzałek.",
    caseLink: "Zobacz pełne studium",
    playlistTitle: "Kolejka Wideo R&D",
    swipeHint: "Przesuń ↑↓ lub kliknij strzałki · Podwójny tap = ❤️",
    playing: "ODTWARZANE",
    unmuteHint: "Kliknij głośnik, aby włączyć dźwięk",
  },
} as const;

export function VideoFeedSection({
  lang,
  defaultCategory = "all",
}: {
  lang: Lang;
  defaultCategory?: VideoCategory | "all";
}) {
  const t = COPY[lang];
  const [allClips, setAllClips] = useState<VideoClip[]>(INITIAL_VIDEO_CLIPS);
  const [category, setCategory] = useState<VideoCategory | "all">(defaultCategory);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isInView, setIsInView] = useState<boolean>(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [heartBurst, setHeartBurst] = useState<boolean>(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);

  const updateProgressBar = useCallback((ratio: number) => {
    const el = progressBarRef.current;
    if (!el) return;
    const clamped = Math.min(1, Math.max(0, ratio));
    el.style.transform = `scaleX(${clamped})`;
  }, []);

  useEffect(() => {
    const target = sectionRef.current;
    if (!target || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    fetch("/api/videos")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { clips?: VideoClip[] } | null) => {
        if (data && Array.isArray(data.clips) && data.clips.length > 0) {
          setAllClips(data.clips);
        }
        try {
          const savedLikes = localStorage.getItem("portfolio_liked_clips");
          if (savedLikes) {
            setLikedIds(JSON.parse(savedLikes) as Record<string, boolean>);
          }
        } catch {
          // Ignore storage error
        }
      })
      .catch(() => {
        // Fallback to INITIAL_VIDEO_CLIPS
      });
  }, []);

  const clips = getPublishedClips(allClips, category);
  const safeIndex = clips.length > 0 ? Math.min(activeIndex, clips.length - 1) : 0;
  const currentClip: VideoClip | undefined = clips[safeIndex];
  const isDemoClip = currentClip ? currentClip.videoUrl.startsWith("demo://") : false;

  const isFeedActive = isInView || isFullscreen;

  const goDirection = useCallback(
    (dir: "next" | "prev") => {
      if (clips.length <= 1) return;
      updateProgressBar(0);
      setActiveIndex((prev) => getNextClipIndex(prev, clips.length, dir));
      setIsPlaying(true);
    },
    [clips.length, updateProgressBar]
  );

  // Sync HTML5 <video> element when clip, playback, or viewport visibility changes
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || isDemoClip) return;
    vid.muted = isMuted;
    if (isPlaying && isFeedActive) {
      vid.play().catch(() => {
        vid.muted = true;
        setIsMuted(true);
        vid.play().catch(() => {});
      });
    } else {
      vid.pause();
    }
  }, [currentClip?.id, isPlaying, isFeedActive, isMuted, isDemoClip]);

  // Keyboard navigation in Fullscreen mode
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        goDirection("next");
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goDirection("prev");
      } else if (e.key === "Escape") {
        setIsFullscreen(false);
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen, goDirection]);

  const triggerLike = (clip: VideoClip) => {
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 650);

    if (likedIds[clip.id]) return;

    const nextLiked = { ...likedIds, [clip.id]: true };
    setLikedIds(nextLiked);
    try {
      localStorage.setItem("portfolio_liked_clips", JSON.stringify(nextLiked));
    } catch {
      // Ignore storage error
    }

    setAllClips((prev) =>
      prev.map((c) => (c.id === clip.id ? { ...c, likes: c.likes + 1 } : c))
    );

    fetch("/api/videos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "like", id: clip.id }),
    }).catch(() => {});
  };

  const handleViewportTap = () => {
    if (!currentClip) return;
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      triggerLike(currentClip);
    } else {
      setIsPlaying((prev) => !prev);
    }
    lastTapRef.current = now;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    const deltaY = touchStartYRef.current - endY;
    touchStartYRef.current = null;
    if (Math.abs(deltaY) < 42) return;
    if (deltaY > 0) {
      goDirection("next");
    } else {
      goDirection("prev");
    }
  };

  if (!currentClip) return null;

  const title = lang === "en" ? currentClip.titleEn : currentClip.titlePl;
  const description = lang === "en" ? currentClip.descriptionEn : currentClip.descriptionPl;
  const isLiked = Boolean(likedIds[currentClip.id]);

  return (
    <section
      id="lab-shorts"
      ref={sectionRef}
      className="scroll-mt-20 py-16 sm:py-24 lg:py-32 border-t border-white/[0.08] bg-gradient-to-b from-transparent via-[#0d0c0a] to-[#08090a] overflow-hidden w-full max-w-full"
    >
      <div className="container-custom">
        {/* Section Header */}
        <div className="grid gap-6 sm:gap-10 border-b editorial-rule pb-8 sm:pb-12 lg:grid-cols-12">
          <div className="lg:col-span-3 flex items-center gap-2">
            <Sparkles size={15} className="text-[#c4a160]" />
            <p className="kicker">{t.eyebrow}</p>
          </div>
          <div className="lg:col-span-9 space-y-4">
            <h2 className="display-lg max-w-4xl text-[#eeece5]">{t.title}</h2>
            <p className="text-sm sm:text-base text-[#a39c91] max-w-2xl">{t.subtitle}</p>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {VIDEO_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategory(cat.id);
                      setActiveIndex(0);
                      updateProgressBar(0);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer ${
                      active
                        ? "bg-[#c4a160] text-[#11100e] font-semibold shadow-[0_0_20px_rgba(196,161,96,0.3)]"
                        : "bg-[#11100e] text-[#a39c91] hover:text-[#eeece5] border border-white/10"
                    }`}
                  >
                    {lang === "en" ? cat.labelEn : cat.labelPl}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Grid: Cyber-Phone 9:16 Player + Playlist */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Cyber-Phone Container */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div
              className={
                isFullscreen
                  ? "fixed inset-0 z-[120] bg-black/95 flex items-center justify-center p-2 sm:p-6"
                  : "relative w-full max-w-[365px]"
              }
            >
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className={`relative aspect-[9/16] w-full ${
                  isFullscreen ? "max-w-[430px] max-h-[92vh]" : "max-w-[365px]"
                } rounded-[2.4rem] border-[3px] border-[#c4a160]/45 bg-[#090a0c] shadow-[0_25px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(196,161,96,0.12)] overflow-hidden select-none`}
              >
                {/* Dynamic Island Top Notch */}
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-4 py-1 rounded-full bg-black/85 border border-white/10">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-mono tracking-wider text-[#eeece5]">
                    {String(safeIndex + 1).padStart(2, "0")} / {String(clips.length).padStart(2, "0")}
                  </span>
                </div>

                {/* Video / Demo Viewport */}
                <div
                  onClick={handleViewportTap}
                  className="relative h-full w-full cursor-pointer"
                >
                  {isDemoClip ? (
                    <VideoFeedCanvasDemo
                      demoUri={currentClip.videoUrl}
                      isPlaying={isPlaying}
                      isActive={isFeedActive}
                      isMuted={isMuted}
                      durationSec={currentClip.durationSec}
                      onProgress={updateProgressBar}
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      key={currentClip.videoUrl}
                      src={currentClip.videoUrl}
                      poster={currentClip.posterUrl}
                      playsInline
                      loop
                      muted={isMuted}
                      onTimeUpdate={(e) => {
                        const el = e.currentTarget;
                        if (el.duration > 0) {
                          updateProgressBar(el.currentTime / el.duration);
                        }
                      }}
                      className="h-full w-full object-cover"
                    />
                  )}

                  {/* Pause Indicator */}
                  {!isPlaying && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45">
                      <div className="h-16 w-16 rounded-full bg-[#c4a160]/90 text-[#11100e] flex items-center justify-center shadow-lg">
                        <Play size={28} fill="currentColor" className="ml-1" />
                      </div>
                    </div>
                  )}

                  {/* Double-tap Heart Burst */}
                  {heartBurst && (
                    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                      <Heart
                        size={88}
                        fill="#ef4444"
                        className="text-red-500 animate-ping opacity-90"
                      />
                    </div>
                  )}
                </div>

                {/* Right Vertical Action Rail (TikTok style) */}
                <div className="absolute right-3 bottom-28 z-30 flex flex-col items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => triggerLike(currentClip)}
                    aria-label="Like video"
                    className="group flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span
                      className={`h-11 w-11 rounded-full flex items-center justify-center border transition-colors ${
                        isLiked
                          ? "bg-red-500/25 border-red-500/60 text-red-400 scale-105"
                          : "bg-black/75 border-white/15 text-[#eeece5] hover:border-[#c4a160]"
                      }`}
                    >
                      <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-[#eeece5] drop-shadow">
                      {currentClip.likes}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    className="h-11 w-11 rounded-full bg-black/75 border border-white/15 text-[#eeece5] hover:border-[#c4a160] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {isMuted ? <VolumeX size={19} /> : <Volume2 size={19} className="text-[#c4a160]" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => goDirection("prev")}
                    aria-label="Previous video"
                    className="h-10 w-10 rounded-full bg-black/75 border border-white/15 text-[#eeece5] hover:border-[#c4a160] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronUp size={20} />
                  </button>

                  <button
                    type="button"
                    onClick={() => goDirection("next")}
                    aria-label="Next video"
                    className="h-10 w-10 rounded-full bg-black/75 border border-white/15 text-[#eeece5] hover:border-[#c4a160] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronDown size={20} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFullscreen((f) => !f)}
                    aria-label="Toggle fullscreen"
                    className="h-10 w-10 rounded-full bg-black/75 border border-white/15 text-[#eeece5] hover:border-[#c4a160] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
                  </button>
                </div>

                {/* Bottom Metadata Overlay */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-5 pt-16 pr-16">
                  {currentClip.relatedProjectId && (
                    <Link
                      href={`/projects/${currentClip.relatedProjectId}`}
                      className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#c4a160]/20 border border-[#c4a160]/50 text-[10px] font-mono text-[#c4a160] hover:bg-[#c4a160] hover:text-[#11100e] transition-colors mb-2"
                    >
                      <span>{t.caseLink}</span>
                      <ArrowUpRight size={12} />
                    </Link>
                  )}

                  <h3 className="text-sm sm:text-base font-bold text-[#eeece5] leading-snug line-clamp-2">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs text-[#cbc5b9] line-clamp-2 leading-relaxed">
                    {description}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {currentClip.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-mono text-[#c4a160] bg-white/[0.06] px-2 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Progress Bar */}
                <div className="absolute bottom-0 inset-x-0 z-30 h-1 bg-white/15">
                  <div
                    ref={progressBarRef}
                    className="h-full w-full origin-left bg-[#c4a160]"
                    style={{ transform: "scaleX(0)", willChange: "transform" }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-3 text-[11px] font-mono text-[#777168] text-center">
              {t.swipeHint}
            </p>
          </div>

          {/* Playlist Queue Column */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#c4a160]">
                <Film size={15} />
                <span>{t.playlistTitle}</span>
              </div>
              <span className="text-xs font-mono text-[#777168]">{t.unmuteHint}</span>
            </div>

            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {clips.map((clip, idx) => {
                const isCurrent = idx === safeIndex;
                const itemTitle = lang === "en" ? clip.titleEn : clip.titlePl;
                const itemDesc = lang === "en" ? clip.descriptionEn : clip.descriptionPl;

                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      updateProgressBar(0);
                      setIsPlaying(true);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                      isCurrent
                        ? "bg-[#161411] border-[#c4a160]/60 shadow-[0_0_25px_rgba(196,161,96,0.1)]"
                        : "bg-[#11100e]/70 border-white/[0.08] hover:border-white/20"
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-[#c4a160] uppercase">
                          #{idx + 1} · {clip.category}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                            <Pause size={10} /> {t.playing}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-[#eeece5] truncate">{itemTitle}</h4>
                      <p className="text-xs text-[#a39c91] line-clamp-2">{itemDesc}</p>
                    </div>

                    <div className="shrink-0 flex flex-col items-end justify-between gap-2 text-xs font-mono text-[#777168]">
                      <span>{clip.durationSec}s</span>
                      <span className="flex items-center gap-1 text-[#c4a160]">
                        <Heart size={12} fill="currentColor" /> {clip.likes}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
