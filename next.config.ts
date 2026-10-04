import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * GitHub Pages serves static files only, so the site is exported at build
   * time into ./out. `next start` cannot serve an export — that is what the
   * local preview uses a static server for instead.
   */
  output: "export",
  poweredByHeader: false,
  reactStrictMode: true,

  /**
   * Pages resolves /writeups/index.html for /writeups/ but is fussier about
   * extensionless paths, so every route is emitted with a trailing slash.
   */
  trailingSlash: true,

  /**
   * The custom domain is served from the apex, so there is no base path. The
   * variable is kept for parity with the deploy workflow, which sets it only
   * when no CNAME is present.
   */
  ...(process.env.NEXT_PUBLIC_BASE_PATH
    ? {
        basePath: process.env.NEXT_PUBLIC_BASE_PATH.replace(/\/$/, ""),
        assetPrefix: `${process.env.NEXT_PUBLIC_BASE_PATH.replace(/\/$/, "")}/`,
      }
    : {}),

  images: {
    // The export has no image optimisation server to call.
    unoptimized: true,
  },
};

export default nextConfig;