import { goroutines } from "./goroutines";
import { harnessEngineering } from "./harness-engineering";
import { idempotency } from "./idempotency";
import { llmEvals } from "./llm-evals";
import { rag } from "./rag";
import { rateLimit } from "./rate-limit";
import { sagaPattern } from "./saga-pattern";
import type { PlayerScript } from "./types";

/** Lições que têm player interativo, por slug (o player aparece acima do artigo). */
export const players: Record<string, PlayerScript> = {
  "saga-pattern": sagaPattern,
  "rate-limit": rateLimit,
  goroutines,
  idempotency,
  "harness-engineering": harnessEngineering,
  rag,
  "llm-evals": llmEvals,
};
