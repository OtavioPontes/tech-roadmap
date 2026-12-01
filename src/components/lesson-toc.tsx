"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; label: string };

/** Índice lateral da lição (só em telas largas), com a seção que está sendo lida destacada. */
export function LessonToc({ items, label }: { items: TocItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;
    // A seção ativa é a última cujo topo já passou da faixa de leitura (um terço da altura da tela).
    const update = () => {
      const line = window.innerHeight / 3;
      let current = sections[0].id;
      for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s.id;
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  return (
    <nav aria-label={label} className="sticky top-[calc(var(--header-h)+2rem)]">
      <p className="mb-3 font-mono text-xs text-muted">{label}</p>
      <ol className="space-y-0.5 border-l border-border text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={item.id === active ? "location" : undefined}
              className="-ml-px block border-l-2 border-transparent py-1 pl-3 text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-blue aria-[current=location]:border-blue aria-[current=location]:text-foreground"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
