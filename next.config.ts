import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a plain static site (GitHub Pages). BASE_PATH is the sub-path it is served from.
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.BASE_PATH || "";

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export" as const, trailingSlash: false } : {}),
  // *.dynamic.ts(x) files need a server (the Vercel functions behind "Check a channel" and its
  // /check/<id> status page). The static GitHub Pages build leaves them out.
  pageExtensions: staticExport ? ["tsx", "ts"] : ["dynamic.tsx", "dynamic.ts", "tsx", "ts"],
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_CHECK_API: staticExport ? "0" : "1" },
  basePath,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: { unoptimized: true },
};

export default nextConfig;
