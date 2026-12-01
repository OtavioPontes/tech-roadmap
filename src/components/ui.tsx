import Image from "next/image";
import NextLink from "next/link";
import { images } from "@/data/images";
import type { Book, Figure, Link as LinkType } from "@/data/types";
import { href, type LibraryKey, libraryKeys, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/ui";
import { sourceOf } from "@/lib/theme";

export function PageHeader({ nav, title, children }: { nav?: React.ReactNode; title: string; children?: React.ReactNode }) {
  return (
    <header className="mx-auto max-w-6xl px-4 pt-8 pb-8 sm:px-6 sm:pt-12">
      {nav}
      <h1 className={`font-mono text-3xl font-medium tracking-tight text-balance sm:text-4xl ${nav ? "mt-8 sm:mt-10" : "mt-4 sm:mt-4"}`}>
        {title}
      </h1>
      {children && <div className="mt-3 max-w-2xl text-lg text-pretty text-muted">{children}</div>}
    </header>
  );
}

/** Sub-navegação entre as seções da Biblioteca (cursos, artigos, vídeos, livros, referências). */
export function LibraryNav({ lang, current }: { lang: Locale; current: LibraryKey }) {
  const d = getDictionary(lang).nav;
  return (
    <nav aria-label={d.libraryLabel}>
      <ul className="-ml-3 flex flex-wrap gap-x-1 font-mono text-[13px]">
        {libraryKeys.map((key) => (
          <li key={key}>
            <NextLink
              href={href(lang, key)}
              aria-current={key === current ? "page" : undefined}
              className="flex min-h-11 items-center rounded-md border border-transparent px-3 text-muted outline-none transition-colors hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-blue aria-[current=page]:border-blue/50 aria-[current=page]:bg-surface aria-[current=page]:text-blue sm:min-h-9"
            >
              {d[key]}
            </NextLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SectionTitle({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <h2 className="mb-4 flex items-baseline gap-2 text-xl font-semibold tracking-tight">
      {children}
      {count !== undefined && <span className="text-sm font-normal text-subtle">{count}</span>}
    </h2>
  );
}

export function LangTag({ lang }: { lang?: "pt" | "en" }) {
  if (!lang) return null;
  return (
    <span className="rounded border border-border px-1.5 py-px font-mono text-[10px] uppercase tracking-wide text-muted">
      {lang === "pt" ? "PT" : "EN"}
    </span>
  );
}

export function LinkRow({ link, context }: { link: LinkType; context?: string }) {
  return (
    <li>
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-start gap-3 rounded-lg border border-transparent px-3 py-2.5 transition-colors hover:border-border hover:bg-surface"
      >
        <ExternalIcon className="mt-1 size-3.5 shrink-0 text-subtle group-hover:text-foreground" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-pretty group-hover:underline group-hover:underline-offset-4">{link.title}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-muted">
            {link.source ?? sourceOf(link.url)}
            <LangTag lang={link.lang} />
            {context && <span className="text-subtle">· {context}</span>}
          </span>
        </span>
      </a>
    </li>
  );
}

export function FigureBlock({ figure, lang }: { figure: Figure; lang: Locale }) {
  const img = images[figure.image];
  const d = getDictionary(lang).library;
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-white">
      <a href={img.src} target="_blank" rel="noopener noreferrer" title={d.openImage}>
        <Image
          src={img.src}
          width={img.width}
          height={img.height}
          alt={figure.alt}
          unoptimized={img.src.endsWith(".gif")}
          className="h-auto w-full"
          sizes="(min-width: 1024px) 720px, 100vw"
        />
      </a>
      {(figure.caption || figure.credit) && (
        <figcaption className="border-t border-border bg-surface px-4 py-2.5 text-sm text-muted">
          {figure.caption}
          {figure.credit && <span className="text-subtle">
              {" "}
              {d.source}: {figure.credit}.
            </span>}
        </figcaption>
      )}
    </figure>
  );
}

export function BookCard({ book, lang }: { book: Book; lang: Locale }) {
  const img = images[book.cover];
  return (
    <li className="group">
      <a
        href={`https://www.google.com/search?tbm=bks&q=${encodeURIComponent(`${book.title} ${book.author}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        <div className="overflow-hidden rounded-md border border-border bg-surface shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-md">
          <Image
            src={img.src}
            width={img.width}
            height={img.height}
            alt={getDictionary(lang).library.coverAlt(book.title)}
            className="aspect-[2/3] h-auto w-full object-cover"
            sizes="(min-width: 1024px) 180px, 40vw"
          />
        </div>
        <p className="mt-2 text-sm font-medium leading-snug text-pretty">{book.title}</p>
        <p className="text-xs text-muted">{book.author}</p>
      </a>
    </li>
  );
}

export function ExternalIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
      <path d="M6 3H3.5A1.5 1.5 0 0 0 2 4.5v8A1.5 1.5 0 0 0 3.5 14h8a1.5 1.5 0 0 0 1.5-1.5V10M9 2h5v5M14 2 7 9" />
    </svg>
  );
}
