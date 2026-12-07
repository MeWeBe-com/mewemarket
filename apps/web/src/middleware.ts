import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";
import { internalWorkspacePath, publicCompanyPath, publicWorkspacePath } from "@mewe/core/urls";

// Fast cookie-presence check only; pages still verify the session server-side.
const PROTECTED = ["/dashboard", "/onboarding", "/account", "/invite/", "/admin"];

// Behind the proxy req.url has the internal host (127.0.0.1:port) and Cloudflare reaches the server over
// plain HTTP, so redirects are built on the public site address.
const origin = (req: NextRequest) => process.env.APP_URL ?? `https://${req.headers.get("x-forwarded-host") ?? req.headers.get("host")}`;

// www.mewemarket.com is collapsed onto the apex so crawlers index one host. 301 keeps GET/HEAD simple;
// 308 keeps the method and body for anything else. /api/* (incl. Stripe webhooks) never reaches middleware.
const CANONICAL_HOST = "mewemarket.com";

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0]!.trim().toLowerCase().replace(/:\d+$/, "");
  if (host === `www.${CANONICAL_HOST}`) {
    const permanent = req.method === "GET" || req.method === "HEAD" ? 301 : 308;
    return NextResponse.redirect(`https://${CANONICAL_HOST}${pathname}${search}`, permanent);
  }
  // Crawl-trap replays (6 Dec: 132 GETs a day on /sign-up?app=<slug>, all without a referrer, mostly one scraper):
  // the app pages used to link there. A GET with ?app= but neither the app-page button's from=app marker nor an
  // own-site referrer is sent, once, to that app's public page, which holds the real button. Clicks keep working.
  if (pathname === "/sign-up" && req.method === "GET" && req.nextUrl.searchParams.has("app")) {
    const appSlug = req.nextUrl.searchParams.get("app") ?? "";
    const ref = req.headers.get("referer") ?? "";
    const fromButton = req.nextUrl.searchParams.get("from") === "app";
    if (!fromButton && !ref.startsWith(`https://${CANONICAL_HOST}/`)) {
      const target = /^[a-z0-9-]{1,60}$/.test(appSlug) ? `/apps/${appSlug}` : "/apps";
      return NextResponse.redirect(`https://${CANONICAL_HOST}${target}`, 301);
    }
  }
  // skipTrailingSlashRedirect is on so /insights/ keeps its slash; every other path drops it.
  if (pathname.length > 1 && pathname.endsWith("/") && !pathname.startsWith("/insights/")) {
    return NextResponse.redirect(new URL(pathname.replace(/\/+$/, "") + search, origin(req)), 308);
  }
  // Old /w/acme/a/crm links → /acme/crm.
  const moved = publicWorkspacePath(pathname);
  if (moved) return NextResponse.redirect(new URL(moved + search, origin(req)), 308);
  // Public company pages (e.g. /acme/book, the booking page) need no sign-in.
  const publicPage = publicCompanyPath(pathname);
  if (publicPage) {
    const url = req.nextUrl.clone();
    url.pathname = publicPage;
    return NextResponse.rewrite(url);
  }
  // Workspace URLs are mewemarket.com/{company}/{product}; the pages live under /w/[slug].
  const internal = internalWorkspacePath(pathname);
  if (PROTECTED.some((p) => pathname.startsWith(p)) && !getSessionCookie(req)) {
    const url = new URL("/sign-in", origin(req));
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (internal) {
    // Signed out or not, workspace URLs are rendered: the workspace layout answers 404 for a company that
    // doesn't exist (so unknown URLs aren't a login wall, MM-P1-02) and sends a real company's page to sign-in.
    const url = req.nextUrl.clone();
    url.pathname = internal;
    const reqHeaders = new Headers(req.headers);
    reqHeaders.set("x-mewe-path", pathname + search);
    return NextResponse.rewrite(url, { request: { headers: reqHeaders } });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/|api/|favicon\\.ico|icon\\.svg).*)"] };
