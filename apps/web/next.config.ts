import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@mewe/db", "@mewe/core"],
  poweredByHeader: false,
  // Lets a second dev server run beside the main build (e.g. NEXT_DIST_DIR=.next-test).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Legacy CodeIgniter URLs → new structure (keeps old SEO value).
  // Product ids and old /apps/<dir>/... demo folders are mapped in code (products route, apps/[slug] routes).
  // Trailing slashes are normalised in middleware instead, so /insights/ can keep its slash.
  skipTrailingSlashRedirect: true,
  // Search-engine verification files and the AI corpus come from the insights pipeline's folder.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/:file(google[0-9a-f]+\\.html)", destination: "/insights/:file" },
        { source: "/:file([0-9a-f]{32}\\.txt)", destination: "/insights/:file" },
        { source: "/llms-full.txt", destination: "/insights/llms-full.txt" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        // Nothing on the site is meant to be framed by other sites (clickjacking).
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self), geolocation=()" },
      ],
    }];
  },
  async redirects() {
    return [
      { source: "/category/ViewCategory/:id/:slug/:page*", destination: "/apps/category/:slug", permanent: true },
      { source: "/category/:path*", destination: "/apps", permanent: true },
      // Common marketing URLs people and crawlers guess (MM-P1-02).
      { source: "/categories/:slug", destination: "/apps/category/:slug", permanent: true },
      { source: "/categories", destination: "/apps", permanent: true },
      { source: "/features", destination: "/apps", permanent: true },
      { source: "/solutions", destination: "/apps", permanent: true },
      { source: "/templates", destination: "/apps", permanent: true },
      { source: "/integrations", destination: "/apps", permanent: true },
      { source: "/blog", destination: "/insights/", permanent: true },
      { source: "/ai", destination: "/", permanent: true },
      { source: "/users/register", destination: "/sign-up", permanent: true },
      { source: "/users/ForgetPassword", destination: "/forgot-password", permanent: true },
      { source: "/users/Support", destination: "/contact", permanent: true },
      { source: "/users/:path*", destination: "/sign-in", permanent: true },
    ];
  },
};

export default config;
