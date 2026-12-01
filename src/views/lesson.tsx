import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson-player";
import { LessonScripts } from "@/components/lesson-scripts";
import { players } from "@/data/players";
import { LessonToc, type TocItem } from "@/components/lesson-toc";
import { DoneToggle } from "@/components/progress";
import { lessons } from "@/data/lessons";
import { lessonContent } from "@/data/lessons-content";
import { alternates, href, htmlLang, lessonHref, type Locale, topicHref } from "@/i18n/config";
import { findTopic } from "@/i18n/content";
import { getDictionary } from "@/i18n/ui";

export function lessonStaticParams() {
  return lessons.map((l) => ({ slug: l.slug }));
}

export function lessonMetadata(lang: Locale, slug: string): Metadata {
  const lesson = lessons.find((l) => l.slug === slug);
  if (!lesson) return {};
  return {
    title: lesson.title[lang],
    description: lesson.summary[lang],
    alternates: alternates(lang, { pt: lessonHref("pt", slug), en: lessonHref("en", slug) }),
  };
}

const entities: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };

const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Cada seção da lição começa com um rótulo curto (`<div class="sh">O cenário</div>`).
 * Dá um id a cada <section> a partir desse rótulo e devolve a lista para o índice lateral.
 */
function withSectionIds(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const out = html.replace(/<section>(\s*<div class="sh"[^>]*>)([\s\S]*?)<\/div>/g, (_, open: string, inner: string) => {
    const label = inner
      .replace(/<[^>]+>/g, "")
      .replace(/&[a-z#0-9]+;/g, (e) => entities[e] ?? e)
      .trim();
    let id = slugify(label) || `secao-${toc.length + 1}`;
    if (toc.some((t) => t.id === id)) id = `${id}-${toc.length + 1}`;
    toc.push({ id, label });
    return `<section id="${id}">${open}${inner}</div>`;
  });
  return { html: out, toc };
}

/**
 * Divide o HTML da lição (envolto em `<div class="lesson-main">`) no mapa do início (o primeiro <figure>
 * antes da primeira <section>), que sai, e fecha/reabre o invólucro em cada metade.
 * Sem mapa, o player fica logo depois do texto de abertura.
 */
function splitAtMap(html: string): [string, string] {
  const firstSection = html.indexOf("<section");
  const found = html.match(/<figure[\s>][\s\S]*?<\/figure>/);
  const map = found && (firstSection === -1 || found.index! < firstSection) ? found : null;
  const start = map ? map.index! : firstSection;
  if (start === -1) return [html, ""];
  const end = map ? start + map[0].length : start;
  return [`${html.slice(0, start)}</div>`, `<div class="lesson-main">${html.slice(end)}`];
}

export function LessonView({ lang, slug }: { lang: Locale; slug: string }) {
  const lesson = lessons.find((l) => l.slug === slug);
  const translated = lessonContent[slug]?.[lang];
  const content = translated ?? lessonContent[slug]?.pt;
  if (!lesson || !content) notFound();
  const d = getDictionary(lang).library;
  const found = lesson.topic ? findTopic(lang, lesson.topic) : undefined;
  const topic = found?.topic;
  const { html, toc } = withSectionIds(content.html);
  const script = players[slug];
  // Com player, ele toma o lugar do mapa estático do início da lição (o artigo segue logo abaixo).
  const [intro, outro] = script ? splitAtMap(html) : [html, ""];
  const articleLang = htmlLang[translated ? lang : "pt"];
  const index = lessons.findIndex((l) => l.slug === slug);
  const nextLesson = lessons.length > 1 ? lessons[(index + 1) % lessons.length] : undefined;

  return (
    <article className="pt-10 sm:pt-14">
      <nav className="mx-auto flex max-w-[760px] flex-wrap items-center gap-x-2 gap-y-1 px-4 font-mono text-sm">
        <Link href={href(lang, "lessons")} className="text-blue underline-offset-4 hover:underline">
          ← {d.lessonsTitle}
        </Link>
        {topic && (
          <>
            <span className="text-subtle">/</span>
            <Link href={topicHref(lang, topic.slug)} className="text-muted underline-offset-4 hover:text-foreground hover:underline">
              {topic.title}
            </Link>
          </>
        )}
        {!translated && <span className="w-full text-muted">{d.lessonsNote}</span>}
      </nav>
      <style dangerouslySetInnerHTML={{ __html: content.css }} />
      <div className="relative">
        {toc.length > 2 && (
          // O texto da lição tem 760px centralizados; o índice ocupa a margem esquerda quando ela comporta 12rem.
          <aside className="absolute inset-y-0 left-[max(1.5rem,calc(50%-380px-14rem))] hidden w-48 xl:block">
            <LessonToc items={toc} label={d.lessonToc} />
          </aside>
        )}
        <div
          // Com player, a primeira metade termina no texto de abertura: sem o respiro do fim do artigo.
          className={script ? "lesson [&_.lesson-main]:pb-0!" : "lesson"}
          lang={articleLang}
          dangerouslySetInnerHTML={{ __html: intro }}
        />
        {script && (
          <>
            <LessonPlayer script={script} lang={lang} t={d.player} />
            <div
              className="lesson [&_.lesson-main]:pt-0! [&_.lesson-main>section:first-child]:mt-0!"
              lang={articleLang}
              dangerouslySetInnerHTML={{ __html: outro }}
            />
          </>
        )}
      </div>
      <LessonScripts scripts={content.scripts} />

      <footer className="mx-auto max-w-[760px] px-4 pb-16">
        <h2 className="border-t border-border pt-10 font-mono text-sm text-muted">{d.lessonEnd}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {topic && found && (
            <div className="flex flex-col gap-4 rounded-xl border border-border p-4">
              <div>
                <span className="text-xs text-muted">
                  {d.lessonPartOf} · {getDictionary(lang).roadmap.phase} {found.topic.phase.number}
                </span>
                <Link
                  href={topicHref(lang, topic.slug)}
                  className="mt-1 block font-medium underline-offset-4 hover:underline"
                >
                  {topic.title}
                </Link>
              </div>
              <div className="mt-auto">
                <DoneToggle slug={topic.slug} lang={lang} />
              </div>
            </div>
          )}
          {nextLesson ? (
            <Link
              href={lessonHref(lang, nextLesson.slug)}
              className="group flex flex-col rounded-xl border border-border p-4 transition-colors hover:bg-surface"
            >
              <span className="text-xs text-muted">{d.lessonNext} →</span>
              <span className="mt-1 font-medium text-pretty group-hover:underline group-hover:underline-offset-4">
                {nextLesson.title[lang]}
              </span>
              <span className="mt-1 line-clamp-2 text-sm text-pretty text-muted">{nextLesson.summary[lang]}</span>
            </Link>
          ) : (
            <Link
              href={href(lang, "lessons")}
              className="flex items-center rounded-xl border border-border p-4 font-medium transition-colors hover:bg-surface"
            >
              {d.lessonAll} →
            </Link>
          )}
        </div>
      </footer>
    </article>
  );
}
