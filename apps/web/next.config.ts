import type { NextConfig } from "next";

/**
 * Content-Security-Policy (MM-P1-03). Next.js inlines its bootstrap scripts and styles, so 'unsafe-inline' stays
 * for those; everything else is limited to this site plus the few services it really uses:
 *  - Google Analytics (loaded only after cookie consent),
 *  - Stripe Checkout / billing portal (form posts redirect there),
 *  - hosted apps and the booking page, framed from their own origins (env URLs, *.mewemarket.com).
 */
function contentSecurityPolicy() {
  const origin = (u?: string) => { try { return u ? new URL(u).origin : null; } catch { return null; } };
  const hosted = ["TWENTY_URL", "INVOICESHELF_URL", "PLANE_URL", "CHATWOOT_URL", "DOCUMENSO_URL", "EA_URL", "OPENWEBUI_URL"]
    .map((k) => origin(process.env[k])).filter(Boolean) as string[];
  const ga = "https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' ${ga}`,
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    `frame-src 'self' https://*.mewemarket.com ${hosted.join(" ")}`.trim(),
    "form-action 'self' https://checkout.stripe.com https://billing.stripe.com",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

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
        { key: "Content-Security-Policy", value: contentSecurityPolicy() },
        // HTTPS only for a year (MM-P1-03). Subdomains are left out: hosted apps get their own and may start on HTTP.
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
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
      // Crawlers ask for /favicon.ico without reading the page; point them at the SVG icon.
      { source: "/favicon.ico", destination: "/icon.svg", permanent: false },
      { source: "/users/register", destination: "/sign-up", permanent: true },
      { source: "/users/ForgetPassword", destination: "/forgot-password", permanent: true },
      { source: "/users/Support", destination: "/contact", permanent: true },
      { source: "/users/:path*", destination: "/sign-in", permanent: true },
    ];
  },
};

export default config;
