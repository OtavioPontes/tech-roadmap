import type { Lesson } from "./types";

// Lições: o HTML gerado pela skill `lesson` fica em content/lessons/<slug>.<pt|en>.html e vira as páginas
// /lessons/<slug> e /en/lessons/<slug> (scripts/build-lessons.mjs adapta ao layout e ao tema escuro).
// Mais recente primeiro.
export const lessons: Lesson[] = [
  {
    slug: "llm-evals",
    title: {
      pt: "Evals: como saber que uma mudança melhorou o app com LLM",
      en: "Evals: how to know a change made your LLM app better",
    },
    summary: {
      pt: "Tarefas, trials, graders e margem de erro: como medir um app com LLM em vez de confiar em cinco conversas à mão.",
      en: "Tasks, trials, graders and error bars: how to measure an LLM app instead of trusting five hand-typed chats.",
    },
    topic: "ai-system-design",
    date: "2026-12-10",
  },
  {
    slug: "rag",
    title: {
      pt: "RAG: respostas a partir dos seus documentos",
      en: "RAG: answers from your own documents",
    },
    summary: {
      pt: "Como fazer um LLM responder com base nos seus documentos, atualizados e citáveis, sem retreinar o modelo.",
      en: "How to make an LLM answer from your own documents, up to date and citable, without retraining the model.",
    },
    topic: "rag",
    date: "2026-12-10",
  },
  {
    slug: "harness-engineering",
    title: {
      pt: "Harness engineering: o que um agente de código precisa em volta do modelo",
      en: "Harness engineering: what a coding agent needs around the model",
    },
    summary: {
      pt: "Em vez de pedir para o agente tomar mais cuidado, monte em volta do modelo o que ele precisa para se orientar, se verificar e lembrar.",
      en: "Instead of asking the agent to be more careful, build around the model what it needs to find its way, check itself and remember.",
    },
    topic: "agentes-de-ia",
    date: "2026-12-10",
  },
  {
    slug: "delivery-framework",
    title: {
      pt: "Delivery framework: um design completo em 35 minutos",
      en: "Delivery framework: a complete design in 35 minutes",
    },
    summary: {
      pt: "Seis passos, cada um com seu tempo, para chegar ao fim da entrevista de system design com um sistema que funciona.",
      en: "Six steps, each with its own time, to reach the end of a system design interview with a system that works.",
    },
    topic: "planejamento-de-capacidade",
    date: "2026-12-07",
  },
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
