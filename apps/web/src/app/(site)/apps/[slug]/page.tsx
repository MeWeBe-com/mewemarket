import { APP_EXAMPLE } from "@/lib/app-example";
import { APP_FAQ } from "@/lib/app-faq";
import { clipDescription } from "@/lib/meta";
import { SITE_ORIGIN, canonical } from "@/lib/canonical";
import { HOSTED_ALTERNATIVE, PLANS, RENAMED_APPS, appIsLive, getAppDef, getCatalogApp, getCategory, legacyAppDirSlug, listCatalogApps, retiredHostedTarget } from "@mewe/core";
import { ArrowRight, CalendarDays, Check, Columns3, Sigma, Table2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { AppIcon, tone } from "@/components/app-icon";
import { AppCard } from "@/components/site/app-card";
import { BUTTON_BASE, BUTTON_PRIMARY } from "@/components/ui";

export const revalidate = 3600;

// Search-led titles for the vertical apps people look for by name (charter growth lane 1).
// Every claim must match the app's live feature list. "Free" only on catalog apps the Free plan includes
// (invoices, crm, bookings, helpdesk and projects are hosted apps: Free has hostedApps 0, so no "free" there).
const SEARCH_TITLES: Record<string, string> = {
  church: "Free Church Management Software: Members, Services & Giving",
  "driving-school": "Driving School Software: Pupils, Lessons & Test Dates",
  donations: "Free Donor Management Software for Small Charities",
  "care-home": "Care Home Records Software: Residents, Care Notes & Incidents",
  catering: "Catering Management Software: Jobs, Quotes & Staffing",
  salon: "Free Salon Appointment Software & Client Records",
  dental: "Dental Practice Software: Patients, Recalls & Treatment Plans",
  clinic: "Clinic Management Software: Patients, Appointments & Notes",
  invoices: "Invoicing Software for Small Businesses: Invoices, Estimates & Reports",
  crm: "CRM for Small Business: Contacts, Deals & Pipeline",
  "gym-membership": "Free Gym Membership Software: Members, Classes & Renewals",
  hotel: "Free Hotel & Guesthouse Software: Rooms, Reservations & Housekeeping",
  tutoring: "Free Tutoring Software: Students, Lessons & Packages",
  school: "School Records Software: Students, Attendance & Grades",
  "music-lessons": "Free Music Teacher Software: Students, Lessons & Exams",
  volunteers: "Free Volunteer Management Software: Shifts & Hours",
  "vet-clinic": "Free Vet Practice Software: Pets, Appointments & Vaccinations",
  physiotherapy: "Free Physiotherapy Practice Software: Clients, Sessions & Notes",
  "restaurant-reservations": "Free Restaurant Reservation Software: Bookings & Covers",
  "field-service": "Free Field Service Software: Jobs, Technicians & Parts",
  "membership-dues": "Free Membership Management Software: Members, Renewals & Dues",
  "sports-club": "Free Sports Club Software: Players, Teams & Fixtures",
  "pharmacy-stock": "Free Pharmacy Stock Software: Batches & Expiry Dates",
  "recipe-costing": "Free Recipe Costing Software: Ingredients & Menu Prices",
  "service-contracts": "Free Service Contract Software: Renewals & Visits",
  "event-management": "Free Event Planning Software: Budgets & Attendees",
  fundraising: "Free Fundraising Software: Appeals, Targets & Income",
  "grant-applications": "Free Grant Tracking Software: Funders & Deadlines",
  courses: "Free Course Management Software: Enrolments & Sessions",
  complaints: "Free Complaints Log Software: Track & Resolve Complaints",
  "trade-shows": "Free Trade Show Planning Software: Costs & Leads",
  contacts: "Free Simple CRM: Contacts, Companies & Deal Pipeline",
  "asset-register": "Free Asset Register Software: Equipment, Locations & Servicing",
  "time-tracking": "Free Time Tracking Software: Hours, Projects & Billable Time",
  "risk-register": "Free Risk Register Software: Risks, Owners & Mitigations",
  "leave-management": "Free Leave Management Software: Requests & Absence Calendar",
  "shift-rota": "Free Shift Rota Software: Staff Shifts, Swaps & Hours",
  "affiliate-partners": "Free Affiliate Tracking Software: Partners & Payouts",
  "team-hr": "Free HR Software for Small Teams: Employees, Leave & Timesheets",
  bookmarks: "Free Team Bookmark Manager: Shared Links & Collections",
  "delivery-routes": "Free Delivery Routes Software: Drivers, Stops & Delivery Status",
  contracts: "Free Contract Management Software: Renewals, Key Dates & Obligations",
  "policy-library": "Free Policy Management Software: Policies & Staff Sign-Off Records",
  "compliance-checklist": "Free Compliance Checklist Software: Checks, Evidence & Due Dates",
  "bank-reconciliation": "Free Bank Reconciliation Software: Match Statement Lines",
  "training-records": "Free Training Records Software: Courses & Certificate Expiry",
  "tenants-leases": "Free Tenant & Lease Management Software for Small Landlords",
  "content-calendar": "Free Content Calendar: Plan Blog Posts, Videos & Newsletters",
  "bug-tracker": "Free Bug Tracker: Bug Reports, Severity & Releases",
  "meeting-notes": "Free Meeting Notes App: Agendas, Decisions & Action Items",
  wiki: "Free Team Wiki: Simple Knowledge Base for Small Teams",
  "table-orders": "Free Restaurant Table Ordering App: Orders, Tables & Kitchen Board",
  "ip-register": "Free IP & Trademark Register: Renewal Dates & Fees",
  "document-register": "Free Document Register: Versions, Owners & Review Dates",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const app = await getCatalogApp((await params).slug);
  if (!app) return {};
  const title = SEARCH_TITLES[app.slug];
  // A hosted app whose service isn't running yet: reachable, but not indexed or advertised.
  const live = appIsLive(app.slug);
  return {
    ...(live ? {} : { robots: { index: false, follow: true } }),
    alternates: canonical(`/apps/${app.slug}`),
    title: title ? { absolute: `${title} | MeweMarket` } : app.name,
    description: clipDescription(`${app.tagline} ${app.description}`),
    openGraph: { title: title ?? app.name, url: `${SITE_ORIGIN}/apps/${app.slug}` },
  };
}

export default async function AppPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const retired = retiredHostedTarget(slug);
  if (retired) permanentRedirect(retired);
  const app = await getCatalogApp(slug);
  if (!app) {
    const moved = RENAMED_APPS[slug] ?? legacyAppDirSlug(slug);
    if (moved) permanentRedirect(`/apps/${moved}`);
    notFound();
  }
  const category = getCategory(app.category);
  const related = (await listCatalogApps(app.category)).filter((a) => a.slug !== slug).slice(0, 3);
  if (app.tier === "tool") permanentRedirect(`/tools/${app.slug}`);
  const def = getAppDef(app.slug);

  const t = tone(app.category);
  const faq = APP_FAQ[app.slug] ?? [];
  const example = APP_EXAMPLE[app.slug];
  // Hosted apps are not on the Free plan (hostedApps: 0), so only paid plans may be offered or called "included".
  const plansForApp = def?.hosted ? PLANS.filter((p) => p.limits.hostedApps !== 0) : PLANS;
  const includedLabel = def?.hosted ? `Included from the ${plansForApp[0]?.name ?? "Starter"} plan` : "Included in every plan";
  // Hosted app whose service isn't running on this server yet: say so, and point to the built-in app that works today.
  const comingSoon = !appIsLive(app.slug);
  const alternative = comingSoon && HOSTED_ALTERNATIVE[app.slug] ? await getCatalogApp(HOSTED_ALTERNATIVE[app.slug]!) : null;
  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute -top-32 right-0 h-96 w-[700px] rounded-full blur-3xl" style={{ background: `${t.from}30` }} />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-10 lg:grid-cols-[1fr_340px] lg:items-end">
          <div>
            <nav className="text-sm text-[var(--muted)]">
              <Link href="/apps" className="hover:text-[var(--fg)]">Apps</Link>
              {category && <> / <Link href={`/apps/category/${category.slug}`} className="hover:text-[var(--fg)]">{category.name}</Link></>}
            </nav>
            <AppIcon slug={app.slug} name={app.name} category={app.category} size="xl" className="mt-8" />
            <h1 className="mt-6 text-4xl font-extrabold sm:text-5xl">{app.name}</h1>
            <p className="mt-3 text-xl text-[var(--muted)]">{app.tagline}</p>
          </div>
          {comingSoon ? (
          <aside className="surface p-6 shadow-[var(--shadow-lg)]">
            <p className="text-sm font-semibold text-amber-600">Coming soon</p>
            <p className="mt-1 text-sm text-[var(--muted)]">{app.name} isn&apos;t available to add to a workspace yet. We&apos;ll open it here when it is.</p>
            {alternative ? (
              <>
                <p className="mt-4 text-sm">Available today: <strong>{alternative.name}</strong>. {alternative.tagline}</p>
                <Link href={`/apps/${alternative.slug}`} className={`${BUTTON_BASE} ${BUTTON_PRIMARY} mt-5 h-12 w-full text-base`}>
                  See {alternative.name} <ArrowRight className="size-4" />
                </Link>
              </>
            ) : (
              <Link href="/apps" className={`${BUTTON_BASE} ${BUTTON_PRIMARY} mt-5 h-12 w-full text-base`}>Browse available apps <ArrowRight className="size-4" /></Link>
            )}
          </aside>
          ) : (
          <aside className="surface p-6 shadow-[var(--shadow-lg)]">
            <p className="text-sm font-semibold" style={{ color: t.text }}>{includedLabel}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Add it to your workspace in one click, with optional sample data.</p>
            {/* A GET form, not a link: crawlers follow one /sign-up?app=<slug> link per app page (crawl trap, 6 Dec:
                132 hits a day, all without a referrer). People get the same URL when they click. */}
            <form action="/sign-up" method="get" className="mt-5">
              <input type="hidden" name="app" value={app.slug} />
              <input type="hidden" name="from" value="app" />
              <button type="submit" data-main-cta className={`${BUTTON_BASE} ${BUTTON_PRIMARY} h-12 w-full text-base`}>
                Start using {app.name} <ArrowRight className="size-4" />
              </button>
            </form>
            <p className="mt-3 text-center text-xs text-[var(--muted)]">{def?.hosted ? "14-day Business trial" : "Free plan available · 14-day Business trial"}</p>
            <Link href="/sign-in" className="mt-2 block text-center text-sm font-medium text-accent hover:underline">Already have an account? Sign in</Link>
          </aside>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-14">
        <p className="max-w-3xl text-lg leading-relaxed">{app.description}</p>
        <h2 className="mt-12 text-2xl font-bold">Features</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {app.features.map((f) => (
            <li key={f} className="surface flex gap-3 p-4">
              <span className="grid size-6 shrink-0 place-items-center rounded-full" style={{ background: `${t.from}1f`, color: t.from }}><Check className="size-3.5" strokeWidth={3} /></span>{f}
            </li>
          ))}
        </ul>
        {def?.hosted && (
          <div className="surface mt-14 flex flex-wrap items-center gap-x-6 gap-y-2 p-5 text-sm">
            <p className="font-semibold">Powered by {def.hosted.poweredBy}, open source under {def.hosted.license}.</p>
            <a href={def.hosted.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold text-accent hover:underline">Source code</a>
            <p className="w-full text-[var(--muted)]">MeweMarket runs it for you: every company gets its own private space, and your team signs in once through MeweMarket.</p>
          </div>
        )}
        {def && def.entities.length > 0 && (
          <>
            <h2 className="mt-14 text-2xl font-bold">What's inside</h2>
            <p className="mt-2 text-[var(--muted)]">Each section is a list you can view as a table, and where it fits, a board or a calendar.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {def.entities.map((e) => (
                <div key={e.key} className="surface p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-lg font-bold">{e.plural}</p>
                    <span className="flex gap-1.5 text-[var(--muted)]">
                      <span title="Table"><Table2 className="size-4" /></span>
                      {e.board && <span title="Board"><Columns3 className="size-4" /></span>}
                      {e.calendar && <span title="Calendar"><CalendarDays className="size-4" /></span>}
                      {!!e.totals?.length && <span title="Totals"><Sigma className="size-4" /></span>}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {e.fields.map((f) => <span key={f.key} className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs text-[var(--muted)] ring-1 ring-[var(--border)]">{f.label}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        {example && def && !comingSoon && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold">Example: {example.title}</h2>
            <p className="mt-2 max-w-3xl text-[var(--muted)]">{example.intro}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Made-up names and figures, shown in the app&apos;s real lists and fields. Amounts appear in your workspace currency.</p>
            {example.tables.map((tb) => {
              const ent = def.entities.find((e) => e.key === tb.entity);
              if (!ent) return null;
              // Only columns that exist on the app's own list are shown.
              const cols = tb.columns.map((k) => ent.fields.find((f) => f.key === k)).filter((f): f is NonNullable<typeof f> => !!f);
              const show = (v: string | number | boolean | undefined, type: string) =>
                v === undefined || v === "" ? "" : typeof v === "boolean" ? (v ? "Yes" : "No") : type === "money" && typeof v === "number" ? v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(v);
              return (
                <div key={tb.entity} className="mt-6">
                  <p className="font-semibold">{ent.plural}</p>
                  <div className="surface mt-2 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="text-[var(--muted)]">
                        <tr>{cols.map((c) => <th key={c.key} scope="col" className={`whitespace-nowrap px-4 py-2.5 font-semibold ${c.type === "money" || c.type === "number" ? "text-right" : ""}`}>{c.label}</th>)}</tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                        {tb.rows.map((row, i) => (
                          <tr key={i}>{cols.map((c) => <td key={c.key} className={`px-4 py-2.5 ${c.type === "money" || c.type === "number" ? "text-right tabular-nums" : ""}`}>{show(row[c.key], c.type)}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
            <h3 className="mt-8 text-lg font-bold">How it works day to day</h3>
            <ol className="mt-3 max-w-3xl list-decimal space-y-2 pl-5 leading-relaxed">
              {example.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
          </section>
        )}
        {faq.length > 0 && (
          <section className="mt-14 max-w-3xl">
            <h2 className="text-2xl font-bold">Questions about {app.name}</h2>
            <div className="mt-5 divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {faq.map((f) => (
                <details key={f.q} className="group py-4">
                  <summary className="cursor-pointer list-none font-semibold">{f.q}</summary>
                  <p className="mt-2 leading-relaxed text-[var(--muted)]">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}
        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="text-2xl font-bold">More {category?.name.toLowerCase()} apps</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">{related.map((a) => <AppCard key={a.slug} app={a} />)}</div>
          </section>
        )}
      </div>
      {/* No product/offer data for an app that can't be added yet. */}
      {!comingSoon && (
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "SoftwareApplication", name: app.name, description: app.description,
        applicationCategory: "BusinessApplication", operatingSystem: "Web",
        url: `${SITE_ORIGIN}/apps/${app.slug}`,
        offers: plansForApp.map((p) => ({ "@type": "Offer", name: `${p.name} plan`, price: (p.priceMonthlyCents / 100).toFixed(2), priceCurrency: "USD", url: `${SITE_ORIGIN}/pricing` })),
      }) }} />
      )}
      {faq.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }) }} />
      )}
    </div>
  );
}
