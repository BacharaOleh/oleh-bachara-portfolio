// ============================================================
// Video Feed Contract — Engineering Shorts & Work Clips
// ============================================================

export type VideoCategory = "hardware" | "plc-scada" | "mesh-iot" | "lab-fun";

export interface VideoClip {
  id: string;
  titleEn: string;
  titlePl: string;
  descriptionEn: string;
  descriptionPl: string;
  category: VideoCategory;
  /**
   * Either a streamed local video path ("/api/videos/stream/...")
   * an external direct MP4/WebM URL, or a procedural engineering
   * canvas simulation URI ("demo://mesh-packets" | "demo://plc-de-jitter" | "demo://pid-thermal" | "demo://mes-twin").
   */
  videoUrl: string;
  posterUrl?: string;
  tags: string[];
  relatedProjectId?: string;
  likes: number;
  durationSec: number;
  published: boolean;
  order: number;
  createdAt: string;
}

export interface VideoValidationSuccess {
  ok: true;
  sanitizedFilename: string;
  mimeType: "video/mp4" | "video/webm" | "video/quicktime";
}

export interface VideoValidationFailure {
  ok: false;
  error: string;
}

export type VideoValidationResult = VideoValidationSuccess | VideoValidationFailure;

export const MAX_VIDEO_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB

export const ALLOWED_VIDEO_EXTENSIONS: Record<
  string,
  "video/mp4" | "video/webm" | "video/quicktime"
> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};

export interface CategoryMeta {
  id: VideoCategory | "all";
  labelEn: string;
  labelPl: string;
}

export const VIDEO_CATEGORIES: CategoryMeta[] = [
  { id: "all", labelEn: "All Clips", labelPl: "Wszystkie" },
  { id: "hardware", labelEn: "Hardware & R&D", labelPl: "Hardware & R&D" },
  { id: "plc-scada", labelEn: "PLC & SCADA", labelPl: "PLC & SCADA" },
  { id: "mesh-iot", labelEn: "Mesh & IoT", labelPl: "Mesh & IoT" },
  { id: "lab-fun", labelEn: "Lab Vibes", labelPl: "Klimat Labu" },
];

export const INITIAL_VIDEO_CLIPS: VideoClip[] = [
  {
    id: "clip-esp32-mesh-failover",
    titleEn: "ESP32-C6 Zero-Router Mesh: <10ms Self-Healing Test",
    titlePl: "Mesh ESP32-C6 Bez Routera: Test Samonaprawy <10ms",
    descriptionEn:
      "Killing Node #2 mid-transmission to watch ESP-NOW reroute industrial RS-485 telemetry packets in 6.4 milliseconds without dropping a single frame.",
    descriptionPl:
      "Odłączenie węzła #2 w trakcie transmisji — protokół ESP-NOW przekierowuje pakiety RS-485 w 6.4 ms bez utraty ani jednej ramki danych.",
    category: "mesh-iot",
    videoUrl: "demo://mesh-packets",
    tags: ["#ESP32C6", "#ESP_NOW", "#FreeRTOS", "#RS485", "#ZeroRouter"],
    relatedProjectId: "embedded-mesh-iot",
    likes: 148,
    durationSec: 18,
    published: true,
    order: 0,
    createdAt: "2026-10-15T12:00:00.000Z",
  },
  {
    id: "clip-goodvalley-sensor-dejitter",
    titleEn: "Siemens S7-1500: Optical Sensor De-Jitter at 1200 pcs/h",
    titlePl: "Siemens S7-1500: Filtracja Drgań Czujnika przy 1200 szt./h",
    descriptionEn:
      "How wet food-grade conveyor reflections caused false triggers — and how our Structured Text (IEC 61131-3) debounce filter cut micro-stops by 40%.",
    descriptionPl:
      "Jak odbicia światła na mokrej taśmie powodowały fałszywe impulsy — i jak nasz filtr w Structured Text (IEC 61131-3) zmniejszył mikroprzestoje o 40%.",
    category: "plc-scada",
    videoUrl: "demo://plc-de-jitter",
    tags: ["#SiemensS7", "#StructuredText", "#TIA_Portal", "#IndustrialVision"],
    relatedProjectId: "goodvalley-automation",
    likes: 112,
    durationSec: 22,
    published: true,
    order: 1,
    createdAt: "2026-10-16T15:30:00.000Z",
  },
  {
    id: "clip-san-pajda-pid-thermal",
    titleEn: "Turbomixer SCADA & Gas Oven PID Thermal Curve",
    titlePl: "SCADA Turbomiksera & Krzywa Cieplna PID Pieca Gazowego",
    descriptionEn:
      "Tuning multi-zone PID loops and dynamic damper recipes — boosting oven throughput by +33% and saving 71,124 PLN/year in gas.",
    descriptionPl:
      "Strojenie wielostrefowych pętli PID i receptur przepustnic — wzrost wydajności pieca o +33% i 71 124 PLN rocznych oszczędności gazu.",
    category: "plc-scada",
    videoUrl: "demo://pid-thermal",
    tags: ["#SCADA", "#PID_Control", "#EnergyOptimization", "#WinCC"],
    relatedProjectId: "san-pajda-automation",
    likes: 94,
    durationSec: 20,
    published: true,
    order: 2,
    createdAt: "2026-10-18T18:10:00.000Z",
  },
  {
    id: "clip-lab-night-debugging",
    titleEn: "2:00 AM Lab Bench: Oscilloscope, Logic Analyzer & Coffee",
    titlePl: "2:00 w Nocy w Labie: Oscyloskop, Analizator Stanów i Kawa",
    descriptionEn:
      "Behind the scenes of hardware R&D: probing UART/RS-232 frames, testing custom PCB protection, and syncing live telemetry to React 19 Canvas.",
    descriptionPl:
      "Kulisy R&D: badanie ramek UART/RS-232 na żywo, testy zabezpieczeń PCB i synchronizacja telemetrii z cyfrowym bliźniakiem 2D.",
    category: "lab-fun",
    videoUrl: "demo://mes-twin",
    tags: ["#HardwareLife", "#Oscilloscope", "#PCB_Debug", "#Mechatronics"],
    relatedProjectId: "wfm-industrial-mes",
    likes: 215,
    durationSec: 16,
    published: true,
    order: 3,
    createdAt: "2026-10-20T22:45:00.000Z",
  },
];
