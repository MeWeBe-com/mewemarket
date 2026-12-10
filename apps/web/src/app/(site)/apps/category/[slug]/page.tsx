import { canonical, SITE_ORIGIN } from "@/lib/canonical";
import { CATEGORIES, getCategory, listCatalogApps, MIN_APPS_TO_INDEX_CATEGORY } from "@mewe/core";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORY_FREE_LINE, CATEGORY_INTRO } from "@/lib/category-intro";
import { clipDescription } from "@/lib/meta";
import { CategoryIcon, tone } from "@/components/app-icon";
import { CatalogBrowser } from "@/components/site/catalog-browser";
import { PageHero } from "@/components/site/page-hero";

export const revalidate = 3600;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCategory((await params).slug);
  if (!c) return {};
  const intro = CATEGORY_INTRO[c.slug];
  // A category with only one live app (e.g. "ai" while AI Chat isn't running) is too thin to index.
  const liveApps = (await listCatalogApps(c.slug)).filter((x) => x.tier === "app").length;
  return {
    ...(liveApps < MIN_APPS_TO_INDEX_CATEGORY ? { robots: { index: false, follow: true } } : {}),
    alternates: canonical(`/apps/category/${c.slug}`),
    title: intro ? { absolute: `${intro.title} | MeweMarket` } : `${c.name} apps`,
    description: intro ? clipDescription(intro.intro) : `${c.blurb} Browse ${c.name.toLowerCase()} apps on MeweMarket.`,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  const apps = await listCatalogApps(slug);
  const t = tone(slug);
  const intro = CATEGORY_INTRO[slug];
  const picks = intro ? intro.picks.map((p) => apps.find((a) => a.slug === p)).filter((a): a is NonNullable<typeof a> => !!a) : [];
  return (
    <>
      <PageHero tint={t.from} eyebrow={<><CategoryIcon category={slug} className="size-4" />{apps.length} apps</>} title={`${category.name} apps`} intro={category.blurb} />
      {intro && (
        <section className="mx-auto max-w-6xl px-4 pt-12">
          <p className="max-w-3xl text-lg leading-relaxed">{intro.intro}</p>
          {picks.length > 0 && (
            <>
              <h2 className="mt-8 text-xl font-bold">Popular {category.name.toLowerCase()} apps</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {picks.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/apps/${a.slug}`} className="surface block h-full p-4 hover:shadow-[var(--shadow-lg)]">
                      <span className="font-semibold">{a.name}</span>
                      <span className="mt-1 block text-sm text-[var(--muted)]">{a.tagline}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-6 text-sm text-[var(--muted)]">
            {CATEGORY_FREE_LINE}{" "}
            <Link href={`/pricing?from=category-${slug}`} className="font-semibold text-accent hover:underline">Compare the plans</Link>
          </p>
        </section>
      )}
      <div className="mx-auto max-w-6xl px-4 py-12"><CatalogBrowser apps={apps} active={slug} /></div>
      {/* The category's live apps as an ItemList, so search engines see the page as a collection of app pages. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "CollectionPage", name: `${category.name} apps`, url: `${SITE_ORIGIN}/apps/category/${slug}`,
        mainEntity: { "@type": "ItemList", numberOfItems: apps.length, itemListElement: apps.map((a, i) => ({
          "@type": "ListItem", position: i + 1, name: a.name, url: `${SITE_ORIGIN}${a.tier === "tool" ? "/tools" : "/apps"}/${a.slug}` })) },
      }).replace(/</g, "\\u003c") }} />
    </>
  );
}
