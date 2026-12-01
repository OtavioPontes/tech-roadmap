"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Link as LinkType } from "@/data/types";
import { type Locale, topicHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/ui";
import { LinkRow } from "./ui";

export type ArticleEntry = LinkType & { topicSlug: string; topicTitle: string; phaseSlug: string };

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

export function ArticleSearch({
  lang,
  entries,
  phases,
}: {
  lang: Locale;
  entries: ArticleEntry[];
  phases: { slug: string; title: string; number: number }[];
}) {
  const d = getDictionary(lang).search;
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<string>("");
  const [langFilter, setLangFilter] = useState<"" | "pt" | "en">("");

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return entries.filter(
      (e) =>
        (!phase || e.phaseSlug === phase) &&
        (!langFilter || e.lang === langFilter) &&
        (!q || normalize(`${e.title} ${e.topicTitle} ${e.source ?? ""}`).includes(q)),
    );
  }, [entries, query, phase, langFilter]);

  // Agrupa por tópico mantendo a ordem do roadmap
  const groups = useMemo(() => {
    const map = new Map<string, { title: string; items: ArticleEntry[] }>();
    for (const e of filtered) {
      if (!map.has(e.topicSlug)) map.set(e.topicSlug, { title: e.topicTitle, items: [] });
      map.get(e.topicSlug)!.items.push(e);
    }
    return [...map.entries()];
  }, [filtered]);

  const clear = () => {
    setQuery("");
    setPhase("");
    setLangFilter("");
  };

  const pill = (active: boolean) =>
    `inline-flex items-center rounded-full border px-3 py-1 text-sm transition-colors pointer-coarse:min-h-11 ${
      active ? "border-foreground bg-foreground text-background" : "border-border hover:bg-surface"
    }`;

  return (
    <div>
      <div className="z-20 -mx-4 mb-6 space-y-3 border-b border-border bg-background/90 px-4 py-4 backdrop-blur sm:sticky sm:top-(--header-h) sm:-mx-6 sm:px-6">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={d.placeholder}
          aria-label={d.label}
          className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 outline-none placeholder:text-subtle focus:border-foreground/40"
        />
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div role="group" aria-label={d.phasesLabel} className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={!phase} className={pill(!phase)} onClick={() => setPhase("")}>
              {d.allPhases}
            </button>
            {phases.map((p) => (
              <button
                key={p.slug}
                type="button"
                aria-pressed={phase === p.slug}
                className={pill(phase === p.slug)}
                onClick={() => setPhase(p.slug)}
              >
                {p.number}. {p.title}
              </button>
            ))}
          </div>
          <span aria-hidden className="mx-1 hidden h-5 w-px bg-border sm:block" />
          <div role="group" aria-label={d.langsLabel} className="flex flex-wrap gap-2">
            {(["", "pt", "en"] as const).map((l) => (
              <button
                key={l || "all"}
                type="button"
                aria-pressed={langFilter === l}
                className={pill(langFilter === l)}
                onClick={() => setLangFilter(l)}
              >
                {l === "" ? d.allLangs : d[l]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mb-4 text-sm text-muted" aria-live="polite">
        {d.count(filtered.length)}
      </p>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <p className="text-muted">{d.empty}</p>
          <button
            type="button"
            onClick={clear}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-sm font-medium transition-colors hover:border-foreground/30"
          >
            {d.clear}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map(([slug, group]) => (
            <section key={slug}>
              <h2 className="mb-2 font-semibold">
                <Link href={topicHref(lang, slug)} className="underline-offset-4 hover:underline">
                  {group.title}
                </Link>
              </h2>
              <ul className="-mx-3 grid gap-x-4 md:grid-cols-2">
                {group.items.map((a) => (
                  <LinkRow key={a.url} link={a} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
