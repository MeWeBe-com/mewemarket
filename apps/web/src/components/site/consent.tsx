"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Google Analytics 4, only after the visitor accepts (UK PECR/GDPR): with no choice or "Reject", gtag.js is
// never requested and no _ga cookies are set. Mounted in the root layout so sign-up and checkout conversions
// (sign_up, begin_checkout, purchase) are measured too. Page views come from GA4's own history tracking.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-5N8J3BD22R";
const COOKIE = "mewe_consent";
const OPEN_EVENT = "mewe:cookie-settings";

type Choice = "granted" | "denied" | null;

function readChoice(): Choice {
  const m = document.cookie.match(/(?:^|; )mewe_consent=(granted|denied)/);
  return (m?.[1] as Choice) ?? null;
}

function saveChoice(c: "granted" | "denied") {
  document.cookie = `${COOKIE}=${c}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax; Secure`;
}

function clearGaCookies() {
  for (const name of document.cookie.split("; ").map((c) => c.split("=")[0]!)) {
    if (name === "_ga" || name.startsWith("_ga_")) {
      for (const domain of ["", "; Domain=.mewemarket.com", "; Domain=mewemarket.com"]) {
        document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
      }
    }
  }
}

type Gtag = (...a: unknown[]) => void;
const gtag = (): Gtag | undefined => (window as unknown as { gtag?: Gtag }).gtag;

/** Sends a GA4 event only if analytics was accepted (gtag exists only then). */
export function track(name: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  gtag()?.("event", name, params ?? {});
}

// Events sent on a form submit that leaves the site (begin_checkout → Stripe) are usually lost: GA4 batches hits
// for a few seconds and the page is gone first. They are queued in localStorage (only when analytics was accepted,
// so gtag exists) and sent from the next page load on mewemarket.com (playbook CHECKOUT_QUEUE rule).
const QUEUE = "mewe_ga_queue";
type Queued = { name: string; params?: Record<string, unknown>; t: number };

function queueEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined" || !gtag()) return;
  try {
    const q: Queued[] = JSON.parse(localStorage.getItem(QUEUE) ?? "[]");
    q.push({ name, params, t: Date.now() });
    localStorage.setItem(QUEUE, JSON.stringify(q.slice(-10)));
  } catch { /* storage blocked */ }
}

/** Sends queued events once gtag is ready; events older than a day are dropped. */
function flushQueue(): boolean {
  if (!gtag()) return false;
  let q: Queued[] = [];
  try { q = JSON.parse(localStorage.getItem(QUEUE) ?? "[]"); localStorage.removeItem(QUEUE); } catch { return true; }
  for (const e of q) if (e && typeof e.name === "string" && Date.now() - e.t < 86_400_000) track(e.name, e.params);
  return true;
}

/** Fires one event when it mounts (once per page per session), e.g. purchase on the billing success page. */
export function TrackEvent({ name, params }: { name: string; params?: Record<string, unknown> }) {
  useEffect(() => {
    const key = `mewe_ev_${name}_${location.pathname}${location.search}`;
    try { if (sessionStorage.getItem(key)) return; } catch { /* storage blocked */ }
    const fire = () => {
      if (!gtag()) return false;
      track(name, params);
      try { sessionStorage.setItem(key, "1"); } catch { /* storage blocked */ }
      return true;
    };
    if (!fire()) { const t = setTimeout(fire, 2000); return () => clearTimeout(t); }
  }, [name, params]);
  return null;
}

// The banner is shown on the public site pages only. Sign-in, sign-up, onboarding and every workspace page
// (served at /<workspace>/..., including billing and checkout start) never get it, so it can't sit on a form or
// a checkout button (MM-P1-06, founder rule 9 Dec). A choice made on the public site still applies everywhere,
// and with no choice nothing is loaded.
const BANNER_PAGES = /^\/(about|apps|contact|cookies|pricing|privacy|terms|tools|insights)?(\/|$)/;

// Main buttons the banner must never cover (founder rule, 9 Dec): sign-up links and checkout buttons in the page
// body, plus anything marked data-main-cta. Header and footer links don't count.
const MAIN_CTA = 'a[href^="/sign-up"]:not(header *):not(footer *), [data-main-cta], form[data-ga-event] button';

const overlaps = (r: DOMRect, top: number, bottom: number) => r.width > 0 && r.top < bottom && r.bottom > top;

export function ConsentAndAnalytics() {
  const pathname = usePathname() ?? "/";
  const [choice, setChoice] = useState<Choice>(null);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<"bottom" | "top" | "hidden">("bottom");
  const [headerBottom, setHeaderBottom] = useState(0);
  const bar = useRef<HTMLDivElement>(null);
  const showBanner = open && BANNER_PAGES.test(pathname);

  // Sits at the bottom of the screen unless a main button is underneath it there; then it moves to the top, and
  // back once the bottom is clear. Re-checked on scroll, resize and page change.
  useEffect(() => {
    if (!showBanner) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const h = bar.current?.getBoundingClientRect().height ?? 0;
      if (!h) return;
      // At the top it sits just below the sticky site header, never over it (founder check, 10 Dec).
      const hb = Math.max(0, Math.round(document.querySelector("body > div header, header")?.getBoundingClientRect().bottom ?? 0));
      setHeaderBottom(hb);
      const ctas = [...document.querySelectorAll(MAIN_CTA)].map((el) => el.getBoundingClientRect());
      const bottomBusy = ctas.some((r) => overlaps(r, innerHeight - h, innerHeight));
      const topBusy = ctas.some((r) => overlaps(r, hb, hb + h));
      // Both edges busy (e.g. a row of plan buttons near the top and another button near the bottom): step aside
      // until a scroll frees one of them, rather than cover a button.
      setPlace(!bottomBusy ? "bottom" : !topBusy ? "top" : "hidden");
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check); };
    check();
    const late = setTimeout(check, 500); // fonts and images can move buttons after the first paint
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => { cancelAnimationFrame(frame); clearTimeout(late); removeEventListener("scroll", schedule); removeEventListener("resize", schedule); };
  }, [showBanner, pathname]);

  useEffect(() => {
    const c = readChoice();
    setChoice(c);
    setOpen(c === null);
    const reopen = () => setOpen(true);
    // Forms marked data-ga-event (e.g. the Stripe checkout buttons) send that event on submit.
    const submit = (e: Event) => {
      const el = e.target as HTMLElement | null;
      const ev = el?.getAttribute?.("data-ga-event");
      if (ev) queueEvent(ev, { plan: el!.getAttribute("data-ga-plan") ?? undefined });
    };
    window.addEventListener(OPEN_EVENT, reopen);
    document.addEventListener("submit", submit, true);
    return () => { window.removeEventListener(OPEN_EVENT, reopen); document.removeEventListener("submit", submit, true); };
  }, []);

  // Send anything queued on an earlier page (e.g. begin_checkout before the Stripe redirect) once gtag has loaded.
  useEffect(() => {
    if (choice !== "granted") return;
    const timers = [0, 1500, 4000].map((ms) => setTimeout(() => { flushQueue(); }, ms));
    return () => timers.forEach(clearTimeout);
  }, [choice, pathname]);

  function decide(c: "granted" | "denied") {
    saveChoice(c);
    if (c === "denied") {
      clearGaCookies();
      // gtag may already be on the page from an earlier "accept": stop it collecting further.
      const w = window as unknown as { gtag?: (...a: unknown[]) => void; [k: string]: unknown };
      w[`ga-disable-${GA_ID}`] = true;
      w.gtag?.("consent", "update", { analytics_storage: "denied" });
    }
    setChoice(c);
    setOpen(false);
  }

  return (
    <>
      {choice === "granted" && GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}</Script>
        </>
      )}
      {showBanner && (
        <div ref={bar} role="dialog" aria-label="Cookie choices" style={place === "top" ? { top: headerBottom } : undefined}
          className={`pointer-events-none fixed inset-x-0 z-50 p-2 sm:p-4 ${place === "top" ? "" : "bottom-0"} ${place === "hidden" ? "invisible" : ""}`}>
          <div className="pointer-events-auto mx-auto flex max-w-3xl flex-row items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs shadow-xl sm:gap-3 sm:rounded-2xl sm:p-4 sm:text-sm">
            <p className="flex-1 text-[var(--muted)]">
              We'd like to use Google Analytics cookies to see which pages are useful. They're only set if you accept.{" "}
              <a href="/cookies" className="underline hover:text-[var(--fg)]">Cookie policy</a>
            </p>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => decide("denied")} className="rounded-lg border border-[var(--border)] px-3 py-2 font-semibold hover:bg-black/5 sm:px-4 dark:hover:bg-white/5">Reject</button>
              <button onClick={() => decide("granted")} className="rounded-lg bg-[#5b5bf6] px-3 py-2 font-semibold text-white hover:bg-[#4338ca] sm:px-4">Accept</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettingsLink() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className="underline-offset-2 hover:text-[var(--fg)] hover:underline">
      Cookie settings
    </button>
  );
}
