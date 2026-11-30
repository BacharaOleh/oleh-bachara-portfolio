"use client";

import { useEffect, useRef } from "react";

interface VideoFeedCanvasDemoProps {
  demoUri: string;
  isPlaying: boolean;
  isActive?: boolean;
  isMuted: boolean;
  onProgress?: (progressRatio: number) => void;
  durationSec: number;
}

function buildStaticGridCanvas(w: number, h: number): HTMLCanvasElement {
  const offscreen = document.createElement("canvas");
  offscreen.width = w;
  offscreen.height = h;
  const octx = offscreen.getContext("2d");
  if (!octx) return offscreen;

  const bg = octx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0b0c0e");
  bg.addColorStop(0.5, "#121316");
  bg.addColorStop(1, "#090a0c");
  octx.fillStyle = bg;
  octx.fillRect(0, 0, w, h);

  octx.strokeStyle = "rgba(196, 161, 96, 0.07)";
  octx.lineWidth = 1;
  const gridStep = 36;
  octx.beginPath();
  for (let x = 0; x < w; x += gridStep) {
    octx.moveTo(x, 0);
    octx.lineTo(x, h);
  }
  for (let y = 0; y < h; y += gridStep) {
    octx.moveTo(0, y);
    octx.lineTo(w, y);
  }
  octx.stroke();
  return offscreen;
}

export function VideoFeedCanvasDemo({
  demoUri,
  isPlaying,
  isActive = true,
  isMuted,
  onProgress,
  durationSec,
}: VideoFeedCanvasDemoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const elapsedRef = useRef<number>(0);
  const lastSoundTickRef = useRef<number>(0);
  const onProgressRef = useRef(onProgress);
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    elapsedRef.current = 0;
    lastSoundTickRef.current = 0;
  }, [demoUri]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!bgCanvasRef.current || bgCanvasRef.current.width !== canvas.width || bgCanvasRef.current.height !== canvas.height) {
      bgCanvasRef.current = buildStaticGridCanvas(canvas.width, canvas.height);
    }

    let animId = 0;
    let lastTime = performance.now();

    const playTelemetryBeep = (freq: number) => {
      if (isMutedRef.current || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new AudioCtx();
        }
        const audioCtx = audioCtxRef.current;
        if (audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.025, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.09);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.09);
      } catch {
        // Ignore WebAudio restriction
      }
    };

    const drawFrame = () => {
      const t = elapsedRef.current;
      const w = canvas.width;
      const h = canvas.height;

      if (bgCanvasRef.current) {
        ctx.drawImage(bgCanvasRef.current, 0, 0);
      }

      // Top HUD telemetry header inside canvas
      ctx.fillStyle = "rgba(196, 161, 96, 0.85)";
      ctx.font = "600 11px monospace";
      ctx.fillText(`R&D LAB REC // ${(t).toFixed(2)}s`, 24, 92);
      ctx.fillStyle = "rgba(52, 211, 153, 0.9)";
      ctx.fillText("● LIVE TELEMETRY 60FPS", w - 175, 92);

      if (demoUri.includes("mesh")) {
        // ESP32-C6 Mesh Failover visualization
        const nodes = [
          { x: w * 0.5, y: h * 0.25, label: "GATEWAY RPi5", ok: true },
          { x: w * 0.24, y: h * 0.42, label: "NODE #1 (RS485)", ok: true },
          { x: w * 0.76, y: h * 0.42, label: "NODE #2 (FAILOVER)", ok: Math.sin(t * 1.4) > -0.2 },
          { x: w * 0.32, y: h * 0.60, label: "NODE #3 (WIEGAND)", ok: true },
          { x: w * 0.68, y: h * 0.60, label: "NODE #4 (LINE B)", ok: true },
        ];

        const edges = [
          [0, 1],
          [0, 2],
          [1, 3],
          [2, 4],
          [1, 4],
          [3, 4],
        ];

        for (const [i, j] of edges) {
          const n1 = nodes[i];
          const n2 = nodes[j];
          const activeLink = n1.ok && n2.ok;
          ctx.strokeStyle = activeLink ? "rgba(196, 161, 96, 0.42)" : "rgba(239, 68, 68, 0.25)";
          ctx.lineWidth = activeLink ? 2 : 1;
          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.stroke();

          if (activeLink) {
            const p = (t * 1.3 + i * 0.25) % 1;
            const px = n1.x + (n2.x - n1.x) * p;
            const py = n1.y + (n2.y - n1.y) * p;
            ctx.fillStyle = "#34d399";
            ctx.beginPath();
            ctx.arc(px, py, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        for (const node of nodes) {
          ctx.fillStyle = node.ok ? "rgba(17, 16, 14, 0.92)" : "rgba(60, 18, 18, 0.92)";
          ctx.strokeStyle = node.ok ? "#c4a160" : "#ef4444";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#eeece5";
          ctx.font = "bold 10px monospace";
          ctx.textAlign = "center";
          ctx.fillText(node.label, node.x, node.y + 38);
        }
        ctx.textAlign = "left";
      } else if (demoUri.includes("plc")) {
        // Siemens S7-1500 De-Jitter Dual Oscilloscope
        const drawWave = (yCenter: number, title: string, color: string, filtered: boolean) => {
          ctx.fillStyle = "#a39c91";
          ctx.font = "600 11px monospace";
          ctx.fillText(title, 24, yCenter - 52);

          ctx.strokeStyle = color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let x = 24; x < w - 24; x += 3) {
            const phase = x * 0.045 - t * 6;
            const square = Math.sin(phase) > 0 ? 1 : -1;
            const jitter = !filtered && Math.sin(phase * 9.3) > 0.65 ? -square * 0.85 : 0;
            const y = yCenter + (square + jitter) * 32;
            if (x === 24) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        };

        drawWave(h * 0.34, "CH1: RAW OPTICAL SENSOR (WET REFLECTION NOISE)", "#ef4444", false);
        drawWave(h * 0.54, "CH2: IEC 61131-3 ST DEBOUNCE FILTER OUTPUT", "#34d399", true);
      } else if (demoUri.includes("pid")) {
        // PID Thermal Curve & Damper Optimization
        const yBase = h * 0.56;
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(24, h * 0.36);
        ctx.lineTo(w - 24, h * 0.36);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#c4a160";
        ctx.font = "11px monospace";
        ctx.fillText("TARGET SETPOINT: 195.0 °C (STABLE PID)", 28, h * 0.36 - 8);

        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 24; x < w - 24; x += 4) {
          const norm = (x - 24) / (w - 48);
          const damp = Math.exp(-norm * 4.2) * Math.sin(norm * 14 - t * 3);
          const y = h * 0.36 + (1 - norm < 0.05 ? 0 : damp * 85);
          if (x === 24) ctx.moveTo(x, yBase);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        // Logic Analyzer & 2D Shopfloor Pulse
        for (let ch = 0; ch < 4; ch++) {
          const y0 = h * 0.28 + ch * 64;
          ctx.fillStyle = "#c4a160";
          ctx.font = "10px monospace";
          ctx.fillText(`UART_RX_${ch} [115200 BAUD]`, 24, y0 - 18);
          ctx.strokeStyle = ch % 2 === 0 ? "#c4a160" : "#38bdf8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let x = 24; x < w - 24; x += 6) {
            const bit = Math.sin((x + ch * 40) * 0.12 - t * (5 + ch)) > 0 ? -12 : 12;
            const y = y0 + bit;
            if (x === 24) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
    };

    // Always paint current state once so preview is visible even when paused/offscreen
    drawFrame();

    const shouldAnimate = isActive && isPlaying;
    if (!shouldAnimate) {
      return;
    }

    const safeDuration = Math.max(5, durationSec);

    const render = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        animId = requestAnimationFrame(render);
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      elapsedRef.current = (elapsedRef.current + dt) % safeDuration;
      onProgressRef.current?.(elapsedRef.current / safeDuration);

      const tickSec = Math.floor(elapsedRef.current * 2);
      if (tickSec !== lastSoundTickRef.current) {
        lastSoundTickRef.current = tickSec;
        if (tickSec % 3 === 0) {
          playTelemetryBeep(demoUri.includes("mesh") ? 880 : demoUri.includes("plc") ? 660 : 520);
        }
      }

      drawFrame();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [demoUri, isPlaying, isActive, durationSec]);

  return (
    <canvas
      ref={canvasRef}
      width={380}
      height={675}
      className="h-full w-full object-cover select-none"
    />
  );
}
