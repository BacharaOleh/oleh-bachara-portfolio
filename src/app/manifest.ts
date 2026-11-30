import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Roman Deyneko — Controls & Automation Engineer · IMS & SCADA",
    short_name: "Roman Deyneko",
    description:
      "Personal engineering portfolio of Roman Deyneko: Controls & Automation Engineer · IMS & SCADA Architect · R&D Machine Prototyping Lead.",
    start_url: "/",
    display: "standalone",
    background_color: "#11100e",
    theme_color: "#11100e",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
