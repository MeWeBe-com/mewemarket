import { AI_APPS } from "./ai";
import { BATCH_A } from "./batch-a";
import { BATCH_B } from "./batch-b";
import { CORE_SUITE } from "./core-suite";
import { HOSTED_APPS } from "./hosted";
import type { AppDef } from "./define";

export * from "./define";

export const APPS: AppDef[] = [...HOSTED_APPS, ...CORE_SUITE, ...BATCH_A, ...BATCH_B, ...AI_APPS];

const bySlug = new Map(APPS.map((a) => [a.slug, a]));

export const getAppDef = (slug: string) => bySlug.get(slug) ?? null;
export const getEntityDef = (app: string, entity: string) => getAppDef(app)?.entities.find((e) => e.key === entity) ?? null;
// The featured six on the home page: the built-in core suite (Contacts & Deals, Quick Invoices, Simple Projects,
// Inventory & Orders, Team & HR, Simple Bookings), which always runs. Hosted apps are not featured: until their
// service runs they are hidden, which left "Six apps every business needs" showing 2 cards.
export const CORE_SUITE_SLUGS = CORE_SUITE.map((a) => a.slug);
