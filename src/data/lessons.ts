import type { Lesson } from "./types";

// Lições: o HTML gerado pela skill `lesson` fica em content/lessons/<slug>.<pt|en>.html e vira as páginas
// /lessons/<slug> e /en/lessons/<slug> (scripts/build-lessons.mjs adapta ao layout e ao tema escuro).
// Mais recente primeiro.
export const lessons: Lesson[] = [
  {
    slug: "saga-pattern",
    title: {
      pt: "Saga Pattern: como “desfazer” uma compra que passou por quatro microsserviços",
      en: "Saga pattern: undoing a purchase that went through four microservices",
    },
    summary: {
      pt: "Quando um pedido atravessa vários serviços, cada um com seu banco, não existe um único ROLLBACK. A saga troca a transação gigante por transações locais com compensação.",
      en: "When an order crosses several services, each with its own database, there is no single ROLLBACK. A saga replaces the big transaction with local transactions that can be compensated.",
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
