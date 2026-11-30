"use client";

import { useRef, useCallback, useEffect, type MouseEvent } from "react";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

/**
 * SpotlightCard — карточка з магнітним слідом курсора (Linear.app style).
 * Оновлює позицію променя напряму через DOM/rAF без React ре-рендерів на mousemove.
 */
export function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(99, 102, 241, 0.12)",
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const spotLayerRef = useRef<HTMLDivElement>(null);
  const borderLayerRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number>(0);
  const pointerRef = useRef<{ clientX: number; clientY: number }>({ clientX: 0, clientY: 0 });
  const hoverCapableRef = useRef<boolean | null>(null);

  useEffect(() => {
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const isHoverCapable = (): boolean => {
    if (hoverCapableRef.current !== null) return hoverCapableRef.current;
    if (typeof window === "undefined") return false;
    hoverCapableRef.current = !window.matchMedia("(hover: none)").matches;
    return hoverCapableRef.current;
  };

  const handleMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    if (!isHoverCapable() || !cardRef.current) return;
    pointerRef.current.clientX = e.clientX;
    pointerRef.current.clientY = e.clientY;

    if (rafIdRef.current) return;
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = 0;
      const cardEl = cardRef.current;
      const spotEl = spotLayerRef.current;
      const borderEl = borderLayerRef.current;
      if (!cardEl) return;
      const rect = cardEl.getBoundingClientRect();
      const x = pointerRef.current.clientX - rect.left;
      const y = pointerRef.current.clientY - rect.top;
      if (spotEl) {
        spotEl.style.background = `radial-gradient(500px circle at ${x}px ${y}px, ${spotlightColor}, transparent 70%)`;
        spotEl.style.opacity = "1";
      }
      if (borderEl) {
        borderEl.style.opacity = "0.6";
      }
    });
  }, [spotlightColor]);

  const handleMouseLeave = useCallback(() => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = 0;
    }
    if (spotLayerRef.current) {
      spotLayerRef.current.style.opacity = "0";
    }
    if (borderLayerRef.current) {
      borderLayerRef.current.style.opacity = "0";
    }
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
      style={{ isolation: "isolate" }}
    >
      {/* Spotlight radial gradient that follows cursor */}
      <div
        ref={spotLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{ opacity: 0 }}
      />
      {/* Border glow on hover */}
      <div
        ref={borderLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: 0,
          boxShadow: "inset 0 0 0 1px rgba(99, 102, 241, 0.35)",
        }}
      />
      <div className="relative z-[2]">{children}</div>
    </div>
  );
}
