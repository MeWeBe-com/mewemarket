"use client";
import type { CatalogApp } from "@mewe/core";
import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AppCard } from "./app-card";

type Kind = "all" | "app" | "tool";

/** Catalogue grid with instant search and a workspace-apps / free-tools filter (MM-P2-03). */
export function CatalogGrid({ apps }: { apps: CatalogApp[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const hasTools = apps.some((a) => a.tier === "tool");
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return apps.filter((a) => (kind === "all" || a.tier === kind)
      && (!needle || `${a.name} ${a.tagline} ${a.category}`.toLowerCase().includes(needle)));
  }, [apps, q, kind]);
  const tab = (k: Kind, label: string, n: number) => (
    <button type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${kind === k ? "bg-[var(--card)] shadow-[var(--shadow-sm)] ring-1 ring-[var(--border)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}>
      {label} <span className="font-normal text-[var(--muted)]">{n}</span>
    </button>
  );
  return (
    <div className="min-w-0">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span className="relative min-w-0 flex-1 basis-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted)]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search apps and tools…" aria-label="Search apps and tools"
            className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] pl-9 pr-3 text-sm shadow-[var(--shadow-sm)] outline-none focus:border-accent focus:ring-4 focus:ring-accent/15" />
        </span>
        {hasTools && (
          <div role="group" aria-label="Show" className="flex gap-1 rounded-xl bg-[var(--bg-subtle)] p-1">
            {tab("all", "All", apps.length)}
            {tab("app", "Workspace apps", apps.filter((a) => a.tier === "app").length)}
            {tab("tool", "Free tools", apps.filter((a) => a.tier === "tool").length)}
          </div>
        )}
      </div>
      {shown.length ? (
        <div className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((a) => <AppCard key={a.slug} app={a} />)}
        </div>
      ) : (
        <p className="text-[var(--muted)]">
          {apps.length ? <>No apps match “{q}”. </> : <>No apps in this category yet. </>}
          <Link href="/contact" className="text-accent hover:underline">Tell us what you need</Link>.
        </p>
      )}
    </div>
  );
}
