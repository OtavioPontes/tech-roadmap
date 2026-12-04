import type { Lesson } from "./types";

// Lições: o HTML gerado pela skill `lesson` fica em content/lessons/<slug>.<pt|en>.html e vira as páginas
// /lessons/<slug> e /en/lessons/<slug> (scripts/build-lessons.mjs adapta ao layout e ao tema escuro).
// Mais recente primeiro.
export const lessons: Lesson[] = [
  {
    slug: "saga-pattern",
    title: {
      pt: "Saga: como cancelar uma compra que já passou por vários serviços",
      en: "Saga: canceling a purchase that already went through several services",
    },
    summary: {
      pt: "Quando cada serviço tem o próprio banco, não existe um ROLLBACK que desfaça tudo. A saga resolve isso com passos pequenos e um jeito de anular cada um.",
      en: "When each service has its own database, there is no ROLLBACK that undoes everything. A saga solves this with small steps and a way to cancel each one.",
    },
    topic: "consistencia-de-dados",
    date: "2026-11-30",
  },
  {
    slug: "rate-limit",
    title: { pt: "Rate limit", en: "Rate limiting" },
    summary: {
      pt: "Como impedir que um único cliente consuma a capacidade de uma API que todos os outros também usam.",
      en: "How to stop a single client from consuming the capacity of an API that everyone else also uses.",
    },
    topic: "disponibilidade-e-resiliencia",
    date: "2026-11-29",
  },
];

export const lessonsForTopic = (slug: string) => lessons.filter((l) => l.topic === slug);
