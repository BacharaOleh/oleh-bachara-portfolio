import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  output: "standalone",
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/projects",
        destination: "/#work",
        permanent: false,
      },
      {
        source: "/case/:id*",
        destination: "/projects/:id*",
        permanent: false,
      },
      {
        source: "/cases/:id*",
        destination: "/projects/:id*",
        permanent: false,
      },
      {
        source: "/project/:id*",
        destination: "/projects/:id*",
        permanent: false,
      },
      {
        source: "/turbomixer",
        destination: "/projects/san-pajda-automation",
        permanent: false,
      },
      {
        source: "/turbomixer-scada",
        destination: "/projects/san-pajda-automation",
        permanent: false,
      },
      {
        source: "/san-pajda",
        destination: "/projects/san-pajda-automation",
        permanent: false,
      },
      {
        source: "/goodvalley",
        destination: "/projects/goodvalley-automation",
        permanent: false,
      },
      {
        source: "/wfm",
        destination: "/projects/wfm-industrial-mes",
        permanent: false,
      },
      {
        source: "/mes",
        destination: "/projects/wfm-industrial-mes",
        permanent: false,
      },
      {
        source: "/in",
        destination: "/",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/cv.pdf",
        destination: "/cv-roman-deyneko.pdf",
      },
      {
        source: "/resume.pdf",
        destination: "/cv-roman-deyneko.pdf",
      },
      {
        source: "/cv-en.pdf",
        destination: "/cv-roman-deyneko-en.pdf",
      },
      {
        source: "/cv-pl.pdf",
        destination: "/cv-roman-deyneko-pl.pdf",
      },
    ];
  },
};

export default nextConfig;
