import type { Lesson } from "./types";

// Lições: o HTML gerado pela skill `lesson` fica em content/lessons/<slug>.<pt|en>.html e vira as páginas
// /lessons/<slug> e /en/lessons/<slug> (scripts/build-lessons.mjs adapta ao layout e ao tema escuro).
// Mais recente primeiro.
export const lessons: Lesson[] = [
  {
    slug: "idempotency",
    title: {
      pt: "Idempotência: repetir um pagamento sem cobrar duas vezes",
      en: "Idempotency: retrying a payment without charging twice",
    },
    summary: {
      pt: "Quando a resposta de um pagamento se perde, o app precisa tentar de novo. A idempotência faz a segunda tentativa não causar estrago.",
      en: "When the reply to a payment gets lost, the app has to try again. Idempotency makes the second try harmless.",
    },
    topic: "consistencia-de-dados",
    date: "2026-12-07",
  },
  {
    slug: "goroutines",
    title: { pt: "Goroutines", en: "Goroutines" },
    summary: {
      pt: "Como um programa em Go espera por milhares de coisas ao mesmo tempo com poucas threads.",
      en: "How a Go program waits for thousands of things at the same time with only a handful of threads.",
    },
    topic: "otimizacao-e-performance",
    date: "2026-12-05",
  },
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
