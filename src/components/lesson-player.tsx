"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { MetricValue, NodeState, Packet, PlayerNode, PlayerScript, PlayerStep, Tone } from "@/data/players/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/ui";

type Strings = Dictionary["library"]["player"];

const PACKET_MS = 900;
const GAP_MS = 150;
const BOX_H = 48;
const BOX_W = 150;

const TONE: Record<Tone, string> = {
  go: "var(--blue)",
  back: "var(--sand)",
  fail: "var(--red)",
  ok: "var(--green)",
  warn: "var(--amber)",
};

const NODE: Record<NodeState, { stroke: string; tint: number; text: string }> = {
  idle: { stroke: "var(--border-strong)", tint: 0, text: "var(--foreground)" },
  active: { stroke: TONE.go, tint: 16, text: "var(--foreground)" },
  ok: { stroke: TONE.ok, tint: 14, text: "var(--foreground)" },
  fail: { stroke: TONE.fail, tint: 18, text: "var(--foreground)" },
  undo: { stroke: TONE.back, tint: 18, text: "var(--foreground)" },
  stuck: { stroke: TONE.warn, tint: 18, text: "var(--foreground)" },
  dim: { stroke: "var(--border)", tint: 0, text: "var(--subtle)" },
};

/** Início (ms) de cada pacote: um depois do outro, ou junto com o anterior quando `parallel`. */
function packetStarts(step: PlayerStep): number[] {
  const starts: number[] = [];
  (step.packets ?? []).forEach((p, i) => {
    starts.push(i === 0 ? 0 : p.parallel ? starts[i - 1] : starts[i - 1] + PACKET_MS + GAP_MS);
  });
  return starts;
}
/** Momento em que o passo "assenta": o último pacote chegou e nós/métricas assumem o novo estado. */
const settleAt = (step: PlayerStep) => (step.packets?.length ? Math.max(...packetStarts(step)) + PACKET_MS : 250);

const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** Tempo decorrido (ms) no passo identificado por `runKey`. Volta a zero quando `runKey` muda. */
function useStepClock(runKey: string, duration: number, playing: boolean, reduced: boolean) {
  const [clock, setClock] = useState({ key: runKey, t: 0 });
  const tRef = useRef(0);
  const keyRef = useRef(runKey);

  useEffect(() => {
    if (keyRef.current !== runKey) {
      keyRef.current = runKey;
      tRef.current = 0;
    }
    if (!playing || reduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      tRef.current = Math.min(duration, tRef.current + (now - last));
      last = now;
      setClock({ key: runKey, t: tRef.current });
      if (tRef.current < duration) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [runKey, duration, playing, reduced]);

  if (reduced) return Infinity;
  return clock.key === runKey ? clock.t : 0;
}

function edgePoint(n: PlayerNode, tx: number, ty: number): [number, number] {
  const dx = tx - n.x;
  const dy = ty - n.y;
  const hw = (n.w ?? BOX_W) / 2 + 3;
  const hh = BOX_H / 2 + 3;
  const s = Math.min(hw / Math.max(Math.abs(dx), 1e-6), hh / Math.max(Math.abs(dy), 1e-6));
  return [n.x + dx * s, n.y + dy * s];
}

function segment(a: PlayerNode, b: PlayerNode) {
  const [x1, y1] = edgePoint(a, b.x, b.y);
  const [x2, y2] = edgePoint(b, a.x, a.y);
  return { x1, y1, x2, y2 };
}

/** `trecho` entre crases vira <code>. */
function rich(text: string): ReactNode[] {
  return text.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-background px-1 py-0.5 font-mono text-[0.88em] text-purple-soft">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

const metricText = (m: MetricValue | undefined, lang: Locale) =>
  m === undefined ? "—" : typeof m.value === "string" ? m.value : m.value[lang];

export function LessonPlayer({ script, lang, t: s }: { script: PlayerScript; lang: Locale; t: Strings }) {
  const { steps } = script;
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const visibleRef = useRef(false);

  const step = steps[index];
  const prev: Pick<PlayerStep, "nodes" | "notes" | "metrics"> = steps[index - 1] ?? { metrics: step.metrics };
  const duration = settleAt(step);
  const time = useStepClock(`${index}:${run}`, duration, playing, reduced);
  const settled = time >= duration;
  const shown = settled ? step : prev;
  const last = index === steps.length - 1;

  const go = useCallback(
    (i: number) => {
      setIndex(Math.max(0, Math.min(steps.length - 1, i)));
      setRun((r) => r + 1);
      setPlaying(true);
    },
    [steps.length],
  );
  const replay = useCallback(() => {
    setRun((r) => r + 1);
    setPlaying(true);
  }, []);
  const togglePause = useCallback(() => {
    if (settled) replay();
    else setPlaying((p) => !p);
  }, [settled, replay]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (visibleRef.current = e.intersectionRatio >= 0.35), {
      threshold: [0, 0.35, 0.6, 1],
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!visibleRef.current || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      // Espaço num botão ou link já o aciona; não roubar.
      if (e.key === " " && target?.closest("button, a, summary")) return;
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === "r" || e.key === "R") replay();
      else if (e.key === " ") togglePause();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, replay, togglePause]);

  const compact = script.compact;
  const diagram = (nodes: PlayerNode[], width: number, height: number, showDb: boolean, className: string) => (
    <Diagram
      nodes={nodes}
      width={width}
      height={height}
      edges={script.edges}
      shown={shown}
      step={step}
      time={time}
      lang={lang}
      showDb={showDb}
      className={className}
    />
  );

  return (
    <section ref={rootRef} aria-label={s.title} className="mx-auto mt-10 mb-10 max-w-[760px] px-4">
      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        <header className="flex items-center gap-3 border-b border-border px-4 py-2.5">
          <h2 className="font-mono text-xs tracking-wide text-muted uppercase">{s.title}</h2>
          <span className="ml-auto hidden font-mono text-xs text-subtle sm:inline">{s.keys}</span>
        </header>

        <dl className="grid grid-cols-2 gap-px border-b border-border bg-border sm:grid-cols-4">
          {script.metrics.map((m) => {
            const v = shown.metrics[m.id];
            return (
              <div key={m.id} className="bg-surface px-3 py-2">
                <dt className="font-mono text-[11px] text-subtle uppercase">{m.label[lang]}</dt>
                <dd
                  className="mt-0.5 font-mono text-sm font-medium transition-colors duration-300"
                  style={{ color: v?.tone ? TONE[v.tone] : "var(--foreground)" }}
                >
                  {metricText(v, lang)}
                </dd>
              </div>
            );
          })}
        </dl>

        {compact ? (
          <>
            {diagram(script.nodes, script.width, script.height, true, "hidden sm:block")}
            {diagram(
              script.nodes.map((n) => ({ ...n, ...compact.nodes[n.id] })),
              compact.width,
              compact.height,
              false,
              "sm:hidden",
            )}
          </>
        ) : (
          diagram(script.nodes, script.width, script.height, true, "")
        )}

        <div className="border-t border-border p-4 sm:p-5" aria-live="polite">
          <p className="font-mono text-xs text-subtle">{s.step.replace("{i}", String(index + 1)).replace("{n}", String(steps.length))}</p>
          <h3 className="mt-1 text-lg font-semibold text-balance">{step.title[lang]}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-pretty text-muted">{rich(step.body[lang])}</p>
          {step.key && (
            <p className="mt-3 rounded-lg border border-purple-soft/30 bg-purple-soft/10 px-3 py-2 text-sm text-pretty">
              {step.key[lang]}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className="rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:bg-background disabled:opacity-40 disabled:hover:bg-transparent"
            >
              ← {s.back}
            </button>
            <button
              type="button"
              onClick={replay}
              className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:bg-background hover:text-foreground"
            >
              ↻ {s.replay}
            </button>
            {!reduced && !settled && (
              <button
                type="button"
                onClick={togglePause}
                className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted transition-colors hover:bg-background hover:text-foreground"
              >
                {playing ? `❚❚ ${s.pause}` : `▶ ${s.play}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => go(last ? 0 : index + 1)}
              className="ml-auto rounded-lg bg-blue px-4 py-1.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              {last ? `↺ ${s.restart}` : `${s.next} →`}
            </button>
          </div>
        </div>

        <nav aria-label={s.steps} className="border-t border-border">
          <ol className="flex overflow-x-auto px-2 py-2">
            {steps.map((st, i) => (
              <li key={i} className="min-w-[4.25rem] flex-1">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? "step" : undefined}
                  className="group flex w-full flex-col items-center gap-1 rounded-lg px-1 py-1.5 hover:bg-background"
                >
                  <span
                    className={`grid size-6 place-items-center rounded-full border font-mono text-xs transition-colors ${
                      i === index
                        ? "border-blue bg-blue text-background"
                        : i < index
                          ? "border-blue/60 text-blue"
                          : "border-border text-subtle"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={`text-center text-[11px] leading-tight ${i === index ? "text-foreground" : "text-subtle"}`}>
                    {st.short[lang]}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}

function Diagram({
  nodes,
  width,
  height,
  edges,
  shown,
  step,
  time,
  lang,
  showDb,
  className,
}: {
  nodes: PlayerNode[];
  width: number;
  height: number;
  edges: [string, string][];
  shown: Pick<PlayerStep, "nodes" | "notes">;
  step: PlayerStep;
  time: number;
  lang: Locale;
  showDb: boolean;
  className: string;
}) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const starts = packetStarts(step);
  const packets = (step.packets ?? []).map((p, i) => ({ p, progress: (time - starts[i]) / PACKET_MS }));
  const hotEdges = new Map<string, Tone>();
  for (const { p, progress } of packets) {
    if (progress >= 0 && progress < 1) hotEdges.set([p.from, p.to].sort().join("|"), p.tone);
  }
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={step.title[lang]} className={`w-full bg-background/40 ${className || "block"}`}>
      {edges.map(([a, b]) => {
        const hot = hotEdges.get([a, b].sort().join("|"));
        return (
          <line
            key={`${a}-${b}`}
            {...segment(byId.get(a)!, byId.get(b)!)}
            stroke={hot ? TONE[hot] : "var(--border-strong)"}
            strokeWidth={hot ? 2 : 1.25}
            strokeDasharray={hot ? undefined : "4 5"}
            style={{ transition: "stroke 200ms" }}
          />
        );
      })}
      {nodes.map((n) => (
        <Node
          key={n.id}
          node={showDb ? n : { ...n, db: false }}
          state={shown.nodes?.[n.id] ?? "idle"}
          note={shown.notes?.[n.id]?.[lang]}
          lang={lang}
          width={width}
        />
      ))}
      {packets.map(({ p, progress }, i) =>
        progress >= 0 && progress < 1 ? <PacketDot key={i} packet={p} progress={ease(progress)} byId={byId} lang={lang} width={width} /> : null,
      )}
    </svg>
  );
}

function Node({
  node,
  state,
  note,
  lang,
  width,
}: {
  node: PlayerNode;
  state: NodeState;
  note?: string;
  lang: Locale;
  width: number;
}) {
  const w = node.w ?? BOX_W;
  const look = NODE[state];
  const fill = look.tint ? `color-mix(in oklab, ${look.stroke} ${look.tint}%, var(--surface))` : "var(--surface)";
  const dbx = node.x + w / 2 + 26;
  return (
    <g style={{ opacity: state === "dim" ? 0.55 : 1, transition: "opacity 300ms" }}>
      <rect
        x={node.x - w / 2}
        y={node.y - BOX_H / 2}
        width={w}
        height={BOX_H}
        rx={8}
        style={{ fill, stroke: look.stroke, strokeWidth: state === "idle" ? 1.25 : 2, transition: "fill 300ms, stroke 300ms" }}
      />
      <text
        x={node.x}
        y={node.y + 5}
        textAnchor="middle"
        fontSize={14}
        fontWeight={500}
        style={{ fill: look.text, fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}
      >
        {node.label[lang]}
      </text>
      {node.db && (
        <g style={{ stroke: look.stroke === NODE.idle.stroke ? "var(--border-strong)" : look.stroke, transition: "stroke 300ms" }} fill="none" strokeWidth={1.25}>
          <ellipse cx={dbx} cy={node.y - 9} rx={11} ry={4} />
          <path d={`M${dbx - 11} ${node.y - 9} v18 a11 4 0 0 0 22 0 v-18`} />
          <path d={`M${dbx - 11} ${node.y} a11 4 0 0 0 22 0`} opacity={0.6} />
        </g>
      )}
      {note && (
        <text
          x={noteX(node.x, note, width)}
          y={node.y + BOX_H / 2 + 16}
          textAnchor="middle"
          fontSize={12}
          style={{ fill: state === "idle" ? "var(--muted)" : state === "dim" ? "var(--subtle)" : look.stroke, fontFamily: "var(--font-fira-code), monospace" }}
        >
          {note}
        </text>
      )}
    </g>
  );
}

/** Centro da anotação, deslocado para dentro quando ela passaria da borda do viewBox (~7,2px por caractere a 12px). */
function noteX(x: number, note: string, width: number) {
  const half = (note.length * 7.2) / 2;
  return Math.min(Math.max(x, half + 2), width - half - 2);
}

function PacketDot({
  packet,
  progress,
  byId,
  lang,
  width,
}: {
  packet: Packet;
  progress: number;
  byId: Map<string, PlayerNode>;
  lang: Locale;
  width: number;
}) {
  const { x1, y1, x2, y2 } = segment(byId.get(packet.from)!, byId.get(packet.to)!);
  const x = x1 + (x2 - x1) * progress;
  const y = y1 + (y2 - y1) * progress;
  const color = TONE[packet.tone];
  const label = packet.label[lang];
  const lw = label.length * 7 + 16;
  return (
    <g>
      <circle cx={x} cy={y} r={9} fill={color} opacity={0.25} />
      <circle cx={x} cy={y} r={5} fill={color} />
      {/* O rótulo segue o pacote, mas nunca sai do viewBox. */}
      <g transform={`translate(${Math.min(Math.max(x - lw / 2, 2), width - lw - 2)} ${y - 34 < 2 ? y + 12 : y - 34})`}>
        <rect width={lw} height={22} rx={11} fill="var(--background)" stroke={color} strokeWidth={1.25} />
        <text x={lw / 2} y={15} textAnchor="middle" fontSize={12} style={{ fill: color, fontFamily: "var(--font-fira-code), monospace" }}>
          {label}
        </text>
      </g>
    </g>
  );
}
