import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function config(phase: string): NextConfig {
  const base: NextConfig = {
    // /profil menjadi /profil/index.html sehingga langsung cocok dengan cPanel.
    trailingSlash: true,
    images: { unoptimized: true },
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };

  if (phase === PHASE_DEVELOPMENT_SERVER) {
    // Saat pengembangan, /api dan /uploads diteruskan ke server PHP lokal.
    const target = process.env.PHP_SERVER || "http://localhost:8000";
    return {
      ...base,
      skipTrailingSlashRedirect: true,
      async rewrites() {
        return [
          { source: "/api/:path*", destination: `${target}/api/:path*` },
          { source: "/uploads/:path*", destination: `${target}/uploads/:path*` },
        ];
      },
    };
  }

  return { ...base, output: "export" };
}
