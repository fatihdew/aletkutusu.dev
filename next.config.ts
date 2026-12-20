import type { NextConfig } from "next";

// The PDF converter runs LibreOffice as WebAssembly with threads, which needs
// SharedArrayBuffer and therefore a cross-origin isolated page. Only that tool
// gets these headers: elsewhere they would block remote images (e.g. in Markdown).
const crossOriginIsolation = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
    experimental:{
      turbopackFileSystemCacheForDev: true,
    },
  async headers() {
    return [
      { source: "/pdf-donusturucu", headers: crossOriginIsolation },
      { source: "/pdf-motoru/:path*", headers: crossOriginIsolation },
    ];
  },
};

export default nextConfig;
