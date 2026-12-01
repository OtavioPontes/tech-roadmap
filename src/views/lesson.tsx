import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonScripts } from "@/components/lesson-scripts";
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

export function LessonView({ lang, slug }: { lang: Locale; slug: string }) {
  const lesson = lessons.find((l) => l.slug === slug);
  const translated = lessonContent[slug]?.[lang];
  const content = translated ?? lessonContent[slug]?.pt;
  if (!lesson || !content) notFound();
  const d = getDictionary(lang).library;
  const topic = lesson.topic ? findTopic(lang, lesson.topic)?.topic : undefined;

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
        {!translated && <span className="w-full text-subtle">{d.lessonsNote}</span>}
      </nav>
      <style dangerouslySetInnerHTML={{ __html: content.css }} />
      <div className="lesson" lang={htmlLang[translated ? lang : "pt"]} dangerouslySetInnerHTML={{ __html: content.html }} />
      <LessonScripts scripts={content.scripts} />
    </article>
  );
}
