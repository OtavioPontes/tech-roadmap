# Player de lição interativo — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Um player passo a passo (diagrama SVG animado + narração) no topo da lição Saga Pattern, com o artigo abaixo.

**Architecture:** Roteiros como dados TS (`src/data/players/`), um client component que interpola o tempo do passo com `requestAnimationFrame` (pacotes andam pelas arestas, nós e métricas mudam quando os pacotes chegam), integrado em `src/views/lesson.tsx`.

**Tech Stack:** Next 16 / React 19 / Tailwind 4 / TypeScript. Sem dependências novas.

**Spec:** `docs/superpowers/specs/2026-12-01-lesson-player-design.md`

## Global Constraints
- Sem biblioteca nova.
- Textos em `{ pt, en }`; strings de interface em `src/i18n/ui.ts` (`library.player`).
- Paleta de `globals.css`: azul ida `#5dbaef`, areia volta `#D9B77A`, erro `#FF7B72`, ok `#6ee7a8`, preso `#f5b84a`.
- `prefers-reduced-motion`: cada passo aparece já no estado final.
- Teclado (← → R Espaço) só quando o player está visível e o foco não está em campo editável; sem modificadores.

## Review Focus
- Trocar de passo no meio de uma animação: o novo passo começa do zero, sem pacotes "fantasmas".
- Espaço com o player visível não rola a página; fora dele, rola normalmente.
- Voltar do passo 1 / avançar no último: não sai do intervalo (último → "Recomeçar").
- Celular (375px): diagrama legível, painel abaixo, barra de passos rola na horizontal.
- Lição sem roteiro (rate-limit) continua igual.

O projeto não tem test runner; a verificação é `tsc --noEmit`, `npm run lint`, `npm run build` e checagem no navegador (dev server).

---

### Task 1: Tipos e roteiro da saga
**Files:** Create `src/data/players/types.ts`, `src/data/players/saga-pattern.ts`, `src/data/players/index.ts`
**Produces:** `PlayerScript`, `players: Record<string, PlayerScript>`.
- [ ] Tipos: `L`, `NodeState = "idle"|"active"|"ok"|"fail"|"undo"|"stuck"|"dim"`, `Tone = "go"|"back"|"fail"|"ok"`, `PlayerNode`, `Packet {from,to,label,tone}`, `PlayerStep {short,title,body,key?,packets?,nodes?,notes?,metrics}`, `PlayerScript {width,height,nodes,edges,metrics,steps}`.
- [ ] Roteiro de 10 passos conforme a spec.
- [ ] `npx tsc --noEmit` passa.

### Task 2: Componente
**Files:** Create `src/components/lesson-player.tsx`
**Consumes:** `PlayerScript`, `Locale`, dicionário `library.player`.
- [ ] Relógio por passo (rAF), pausa, repetir, reduced motion.
- [ ] Diagrama SVG (arestas recortadas na borda das caixas, pacotes, notas), faixa de métricas, barra de passos, painel de narração, teclado.

### Task 3: Integração
**Files:** Modify `src/views/lesson.tsx`, `src/views/library.tsx`, `src/i18n/ui.ts`
- [ ] Player acima do artigo quando `players[slug]` existe; selo "interativo" na lista.
- [ ] `npm run lint` e `npm run build` passam; verificação no navegador (desktop e 375px); commit.
