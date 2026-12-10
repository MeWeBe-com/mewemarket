import { canonical } from "@/lib/canonical";
import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, FREE_TOOLS, PRO_TOOLS } from "@mewe/core";
import { Crown, ShieldCheck, Sparkles, UserX } from "lucide-react";
import { AppIcon } from "@/components/app-icon";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = { alternates: canonical("/tools"),
  title: "Free online tools",
  description: "Free tools that run in your browser: invoice generator, QR codes, calculators, developer utilities, a whiteboard and video meetings. No sign-up needed.",
};

const GROUP_NAME: Record<string, string> = { developer: "Developer tools" };

export default function ToolsPage() {
  const TOOLS = FREE_TOOLS;
  const groups = [...new Set(TOOLS.map((t) => t.category))].sort((a, b) => TOOLS.filter((t) => t.category === b).length - TOOLS.filter((t) => t.category === a).length);
  return (
    <>
      <PageHero tint="#10b981" eyebrow={<><Sparkles className="size-4" />Free forever</>} title={<>{TOOLS.length} free online tools{PRO_TOOLS.length > 0 ? <span className="block text-lg font-semibold text-[var(--muted)] sm:text-xl">{" "}plus {PRO_TOOLS.length} Pro tools on paid plans</span> : null}</>}
        intro="Handy tools that run entirely in your browser. No sign-up, and your data never leaves your device.">
        <ul className="mt-6 flex flex-wrap gap-2 text-sm">
          {[[UserX, "No account needed"], [ShieldCheck, "Runs on your device"], [Sparkles, "No ads, no limits"]].map(([I, t]) => {
            const Icon = I as typeof Sparkles;
            return <li key={t as string} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 font-medium shadow-[var(--shadow-sm)]"><Icon className="size-4 text-emerald-500" />{t as string}</li>;
          })}
        </ul>
      </PageHero>
      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12">
        {groups.map((g) => (
          <section key={g}>
            <h2 className="text-xl font-bold">{GROUP_NAME[g] ?? CATEGORIES.find((c) => c.slug === g)?.name ?? g}</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.filter((t) => t.category === g).map((t) => (
                <li key={t.slug}>
                  <Link href={`/tools/${t.slug}`} className="surface surface-hover flex h-full items-start gap-4 p-4">
                    <AppIcon slug={t.slug} name={t.name} category={t.category} />
                    <span className="min-w-0">
                      <span className="block font-bold">{t.name}</span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-[var(--muted)]">{t.tagline}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className="rounded-3xl bg-gradient-to-br from-accent/10 to-fuchsia-500/10 p-6 ring-1 ring-accent/20 sm:p-8">
          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-accent"><Crown className="size-4" />Pro tools</p>
          <h2 className="mt-1 text-xl font-bold">More power for paid plans</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Included in every paid plan and the 14-day free trial. Like the free tools, your files never leave your device.</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {PRO_TOOLS.map((t) => (
              <li key={t.slug}>
                <Link href={`/tools/${t.slug}`} className="surface surface-hover flex h-full items-start gap-4 p-4">
                  <AppIcon slug={t.slug} name={t.name} category={t.category} />
                  <span className="min-w-0">
                    <span className="block font-bold">{t.name}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-[var(--muted)]">{t.tagline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
