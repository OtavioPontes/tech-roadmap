"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { href, htmlLang, libraryKeys, type Locale, switchLocalePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/ui";

type NavKey = "home" | "roadmap" | "library" | "lessons";

const keys: NavKey[] = ["home", "roadmap", "library", "lessons"];

/**
 * Navegação principal com 4 destinos. No celular ela ocupa uma segunda linha do header,
 * com todos os itens visíveis (sem rolagem horizontal); a partir de `sm` fica na mesma linha do logo.
 * Renderiza dois filhos diretos do header (nav + seletor de idioma) para que o layout seja decidido lá.
 */
export function SiteNav({ lang }: { lang: Locale }) {
  const pathname = usePathname();
  const d = getDictionary(lang);
  const other: Locale = lang === "pt" ? "en" : "pt";
  const topicPrefix = lang === "pt" ? "/topicos" : "/en/topics";

  const target = (key: NavKey) => (key === "library" ? href(lang, "courses") : href(lang, key));

  const isActive = (key: NavKey) => {
    if (key === "home") return pathname === href(lang, "home");
    if (key === "roadmap") return pathname.startsWith(href(lang, "roadmap")) || pathname.startsWith(topicPrefix);
    if (key === "library") return libraryKeys.some((k) => pathname.startsWith(href(lang, k)));
    return pathname.startsWith(href(lang, key));
  };

  return (
    <>
      <nav
        aria-label={d.nav.label}
        className="order-last -mx-4 w-[calc(100%+2rem)] border-t border-border px-2 sm:order-none sm:mx-0 sm:w-auto sm:flex-1 sm:border-0 sm:px-0"
      >
        <ul className="flex font-mono text-[13px] sm:justify-end sm:gap-1">
          {keys.map((key) => (
            <li key={key} className="flex-auto sm:flex-none">
              <Link
                href={target(key)}
                aria-current={isActive(key) ? "page" : undefined}
                className="relative flex min-h-11 items-center justify-center whitespace-nowrap px-2 text-muted outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-inset aria-[current=page]:text-blue sm:my-2 sm:min-h-0 sm:rounded-md sm:px-3 sm:py-1.5 sm:hover:bg-surface sm:aria-[current=page]:bg-surface max-sm:aria-[current=page]:after:absolute max-sm:aria-[current=page]:after:inset-x-2 max-sm:aria-[current=page]:after:bottom-0 max-sm:aria-[current=page]:after:h-0.5 max-sm:aria-[current=page]:after:rounded-full max-sm:aria-[current=page]:after:bg-blue"
              >
                {d.nav[key]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {/* Idiomas usam root layouts diferentes: a troca recarrega a página de qualquer forma. */}
      <a
        href={switchLocalePath(pathname, other)}
        hrefLang={htmlLang[other]}
        lang={htmlLang[other]}
        title={d.nav.switchTo}
        aria-label={d.nav.switchTo}
        className="group -mr-1 ml-auto flex min-h-11 shrink-0 items-center px-1 font-mono text-xs text-muted outline-none sm:ml-0"
      >
        <span className="rounded-md border border-border px-2 py-1 transition-colors group-hover:border-blue/50 group-hover:text-blue group-focus-visible:ring-2 group-focus-visible:ring-blue">
          <span className="text-foreground">{lang.toUpperCase()}</span>
          <span className="mx-1 text-subtle">/</span>
          {other.toUpperCase()}
        </span>
      </a>
    </>
  );
}
