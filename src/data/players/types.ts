// Roteiros do player de lição (src/components/lesson-player.tsx): um diagrama fixo e uma lista de passos.
// Em cada passo, os pacotes andam pelas arestas um depois do outro; quando o último chega,
// os nós, as notas e a faixa de métricas assumem o estado do passo.

export type L = { pt: string; en: string };

/** active = participando; ok = confirmou; fail = recusou; undo = compensando; stuck = preso; dim = fora do fluxo. */
export type NodeState = "idle" | "active" | "ok" | "fail" | "undo" | "stuck" | "dim";

/** go = ida (azul); back = volta/compensação (areia); fail = erro (vermelho); ok = sucesso (verde); warn = atenção (âmbar). */
export type Tone = "go" | "back" | "fail" | "ok" | "warn";

export type PlayerNode = {
  id: string;
  label: L;
  /** Centro da caixa no viewBox. */
  x: number;
  y: number;
  /** Largura da caixa (padrão 150). */
  w?: number;
  /** Desenha um pequeno banco de dados ao lado (um banco por serviço). */
  db?: boolean;
};

export type Packet = {
  from: string;
  to: string;
  label: L;
  tone: Tone;
  /** Sai junto com o pacote anterior em vez de esperar ele chegar. */
  parallel?: boolean;
};

export type MetricValue = { value: string | L; tone?: Tone };

export type PlayerStep = {
  /** Rótulo curto na barra de passos. */
  short: L;
  title: L;
  /** Texto do painel. `trecho` entre crases vira <code>. */
  body: L;
  /** Ideia-chave destacada no painel. */
  key?: L;
  packets?: Packet[];
  /** Estado de cada nó depois que os pacotes chegam (nós omitidos ficam "idle"). */
  nodes?: Record<string, NodeState>;
  /** Anotação embaixo de cada nó depois que os pacotes chegam. */
  notes?: Record<string, L>;
  /** Valor de cada métrica depois que os pacotes chegam. */
  metrics: Record<string, MetricValue>;
};

export type PlayerScript = {
  width: number;
  height: number;
  nodes: PlayerNode[];
  edges: [string, string][];
  metrics: { id: string; label: L }[];
  steps: PlayerStep[];
  /** Layout para telas estreitas (< 640px): outro viewBox e outras posições, sem os ícones de banco. */
  compact?: {
    width: number;
    height: number;
    nodes: Record<string, { x: number; y: number; w?: number }>;
  };
};
