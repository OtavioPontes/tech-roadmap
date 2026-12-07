"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { THEME_KEY as KEY, type Theme } from "@/lib/theme-script";

// Tema escuro é o padrão do servidor (classe .dark no <html>). Sem escolha salva, segue o sistema.
// O `themeScript` (src/lib/theme-script.ts) aplica o tema no <head>, antes da primeira pintura.

function preferred(): Theme {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {}
  return matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function apply(theme: Theme) {
  const c = document.documentElement.classList;
  c.toggle("dark", theme === "dark");
  c.toggle("light", theme === "light");
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const current = (): Theme => (document.documentElement.classList.contains("light") ? "light" : "dark");

export function ThemeToggle({ labels }: { labels: { toLight: string; toDark: string } }) {
  const theme = useSyncExternalStore(subscribe, current, () => "dark" as Theme);

  // Em dev o React recria as classes do <html> no remount do Strict Mode; reaplica antes da pintura.
  useLayoutEffect(() => apply(preferred()), []);

  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = next === "light" ? labels.toLight : labels.toDark;

  return (
    <button
      type="button"
      onClick={() => {
        apply(next);
        try {
          localStorage.setItem(KEY, next);
        } catch {}
      }}
      title={label}
      aria-label={label}
      className="group flex min-h-11 shrink-0 items-center px-1 text-muted outline-none"
    >
      <span className="grid size-7 place-items-center rounded-md border border-border transition-colors group-hover:border-blue/50 group-hover:text-blue group-focus-visible:ring-2 group-focus-visible:ring-blue">
        {theme === "dark" ? (
          // Sol: o próximo tema é o claro.
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
          </svg>
        )}
      </span>
    </button>
  );
}
