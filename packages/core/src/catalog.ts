import { db, schema } from "@mewe/db";
import { and, asc, eq, notInArray } from "drizzle-orm";
import { CATALOG, CATEGORIES } from "./catalog-data";
import { hostedAvailable, isHostedApp } from "./hosted/index";

/**
 * Whether an app can actually be used on this server. Hosted apps (CRM, Invoices, Projects, Helpdesk, E-Sign,
 * Bookings, AI Chat) need their own service; until that service is configured they are left out of every public
 * listing (home, /apps, categories, sitemap, llms.txt) so nothing is advertised that a customer cannot get.
 */
export function appIsLive(slug: string) {
  return !isHostedApp(slug) || hostedAvailable(slug);
}

/**
 * A category page worth indexing has at least this many live business apps (tools excluded). Below it (e.g. "ai",
 * whose only other app is a hosted one that isn't running) the page is noindex and left out of the sitemap.
 */
export const MIN_APPS_TO_INDEX_CATEGORY = 2;

/**
 * Hosted apps retired by the no-Docker decision (4 Dec 2026): while one isn't running, its /apps page 301s to the
 * built-in equivalent, or to /apps when there is none (E-Signatures, AI Chat).
 */
export function retiredHostedTarget(slug: string): string | null {
  if (!isHostedApp(slug) || hostedAvailable(slug)) return null;
  return HOSTED_ALTERNATIVE[slug] ? `/apps/${HOSTED_ALTERNATIVE[slug]}` : "/apps";
}

/** The built-in app to offer while a hosted app's service is not running. */
export const HOSTED_ALTERNATIVE: Record<string, string> = {
  crm: "contacts", invoices: "quick-invoices", projects: "simple-projects", helpdesk: "simple-helpdesk", bookings: "simple-bookings",
};

export type CatalogApp = typeof schema.catalogApps.$inferSelect & { features: string[] };

const withFeatures = (a: typeof schema.catalogApps.$inferSelect): CatalogApp => ({
  ...a,
  features: (a.definition.features as string[] | undefined) ?? [],
});

const published = eq(schema.catalogApps.status, "published");

export async function listCatalogApps(category?: string) {
  const rows = await db
    .select()
    .from(schema.catalogApps)
    .where(category ? and(published, eq(schema.catalogApps.category, category)) : published)
    .orderBy(asc(schema.catalogApps.name));
  return rows.filter((r) => appIsLive(r.slug)).map(withFeatures);
}

export async function getCatalogApp(slug: string) {
  const [a] = await db.select().from(schema.catalogApps).where(and(published, eq(schema.catalogApps.slug, slug))).limit(1);
  return a ? withFeatures(a) : null;
}

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug) ?? null;
}

// Old products with no app definition of their own (ids from the old site's category pages).
const LEGACY_PRODUCT_PATHS: Record<number, string> = {
  16: "/apps/payroll-attendance", 24: "/apps/clinic", 44: "/apps/clinic", 25: "/apps/expense-tracker",
  28: "/apps/wiki", 41: "/apps/projects", 42: "/apps/leave-management",
  31: "/tools/video-meeting", 32: "/tools/video-meeting", 33: "/tools/video-meeting", 40: "/tools/video-meeting",
  35: "/tools/whiteboard", 38: "/tools/whiteboard", 34: "/tools", 27: "/apps",
};

/** Old CodeIgniter product id → new page path, for 301 redirects; null when there is no match. */
export function legacyProductPath(id: number) {
  const a = CATALOG.find((x) => x.legacyProductIds?.includes(id));
  return a ? `/${a.tier === "tool" ? "tools" : "apps"}/${a.slug}` : (LEGACY_PRODUCT_PATHS[id] ?? null);
}

export async function seedCatalog() {
  for (const a of CATALOG) {
    const row = {
      id: a.slug, slug: a.slug, name: a.name, tagline: a.tagline, description: a.description, tier: a.tier,
      category: a.category, license: a.hosted?.license ?? null, sourceUrl: a.hosted?.sourceUrl ?? null, poweredBy: a.hosted?.poweredBy ?? null, status: "published",
      definition: { features: a.features, legacyProductIds: a.legacyProductIds ?? [], ...(a.pro ? { pro: true } : {}) },
    };
    const { id, ...update } = row;
    await db.insert(schema.catalogApps).values(row).onConflictDoUpdate({ target: schema.catalogApps.id, set: { ...update, updatedAt: new Date() } });
  }
  // Retired entries (e.g. the old hosted tier) stay for install history but leave the catalogue.
  await db.update(schema.catalogApps).set({ status: "unpublished" })
    .where(notInArray(schema.catalogApps.id, CATALOG.map((a) => a.slug)));
  return CATALOG.length;
}

/** Slugs from earlier catalogue versions → current slug. */
export const RENAMED_APPS: Record<string, string> = {
  kanboard: "kanban-board", jorani: "leave-management", kimai: "time-tracking", "cal-com": "simple-bookings", chatwoot: "simple-helpdesk",
  "jitsi-meet": "video-meeting", excalidraw: "whiteboard", "snipe-it": "asset-register", bookstack: "wiki",
  documenso: "contracts", listmonk: "mailing-lists", "uptime-kuma": "simple-projects",
};

// Old hosted demo folders (mewemarket.com/apps/<dir>/...) → new app slug.
const LEGACY_APP_DIRS: Record<string, string> = {
  kanboard: "kanban-board", jorani: "leave-management", "inventory-management-system": "inventory", "client-management-system": "contacts",
  "inventory-system": "inventory", companyexpense: "expense-tracker", hms: "clinic", visiopath: "clinic", "hotel-management-system": "hotel",
  "logic-invoice": "quick-invoices", invoicesystem: "quick-invoices", wis: "inventory", snaptime: "time-tracking", phpqrcode: "qr-code-generator",
  dbdiagram: "db-diagram", draw: "whiteboard", wireframer: "whiteboard", "video-conferencing": "video-meeting", videochat: "video-meeting",
  "screen-sharing": "video-meeting", "web broadcasting": "video-meeting", timestampconverter: "timestamp-converter", crmsystem: "contacts",
  payrollsystem: "payroll-attendance", "employee_management_system": "team-hr", "ems-system": "team-hr", "task-management-system": "simple-projects",
  "task_management_system": "simple-projects", "asset-management-system": "asset-register", pos: "inventory", "inventory-system-2": "inventory",
  frontaccounting: "quick-invoices", hmis: "clinic", "hotel-management": "hotel",
};

export function legacyAppDirSlug(dir: string) {
  return LEGACY_APP_DIRS[decodeURIComponent(dir).toLowerCase()] ?? null;
}
