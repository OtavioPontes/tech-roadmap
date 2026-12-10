import type { PlayerScript } from "./types";

// A rex-api da Loja Rex e o agente que dizia "pronto" sem rodar os testes, contados passo a passo.
// Mesmo cenário e números do artigo em content/lessons/harness-engineering.*.html.

const noHook = { pt: "ainda não existe", en: "doesn’t exist yet" };
const noFile = { pt: "ainda não existe", en: "doesn’t exist yet" };

export const harnessEngineering: PlayerScript = {
  width: 720,
  height: 405,
  nodes: [
    { id: "human", label: { pt: "Equipe Rex", en: "Rex team" }, x: 80, y: 200, w: 120 },
    { id: "guide", label: { pt: "AGENTS.md", en: "AGENTS.md" }, x: 300, y: 60, w: 150 },
    { id: "agent", label: { pt: "Agente", en: "Agent" }, x: 300, y: 200, w: 150 },
    { id: "memory", label: { pt: "progresso.md", en: "progress.md" }, x: 300, y: 340, w: 150 },
    { id: "hook", label: { pt: "Hook Stop", en: "Stop hook" }, x: 530, y: 200, w: 140 },
    { id: "tests", label: { pt: "pnpm test", en: "pnpm test" }, x: 530, y: 340, w: 140 },
  ],
  edges: [
    ["human", "agent"],
    ["guide", "agent"],
    ["memory", "agent"],
    ["agent", "hook"],
    ["hook", "tests"],
  ],
  compact: {
    width: 380,
    height: 405,
    nodes: {
      human: { x: 190, y: 40, w: 130 },
      guide: { x: 85, y: 170, w: 140 },
      agent: { x: 285, y: 170, w: 160 },
      memory: { x: 85, y: 290, w: 140 },
      hook: { x: 285, y: 290, w: 140 },
      tests: { x: 190, y: 375, w: 130 },
    },
  },
  metrics: [
    { id: "claim", label: { pt: "O agente diz", en: "The agent says" } },
    { id: "tests", label: { pt: "Testes", en: "Tests" } },
    { id: "hook", label: { pt: "Hook de parada", en: "Stop hook" } },
    { id: "review", label: { pt: "Revisão humana", en: "Human review" } },
  ],
  steps: [
    {
      short: { pt: "Ticket", en: "Ticket" },
      title: { pt: "Um ticket para o agente", en: "A ticket for the agent" },
      body: {
        pt: "A equipe da Loja Rex mantém a `rex-api` (TypeScript, `pnpm`, camadas `types → config → repo → service → ui`). As regras estão no Notion e na cabeça dos três devs. O agente recebe o ticket: criar o `POST /cupons`, recusando cupons vencidos.",
        en: "The Rex Store team maintains `rex-api` (TypeScript, `pnpm`, layers `types → config → repo → service → ui`). The rules live in Notion and in the three devs’ heads. The agent gets the ticket: create `POST /coupons`, rejecting expired coupons.",
      },
      packets: [{ from: "human", to: "agent", label: { pt: "POST /cupons", en: "POST /coupons" }, tone: "go" }],
      nodes: { human: "active", agent: "active", guide: "dim", memory: "dim", hook: "dim", tests: "dim" },
      notes: { guide: noFile, memory: noFile, hook: noHook, agent: { pt: "lê, roda, edita", en: "reads, runs, edits" } },
      metrics: {
        claim: { value: "—" },
        tests: { value: { pt: "não rodou", en: "not run" } },
        hook: { value: { pt: "não existe", en: "none" } },
        review: { value: "—" },
      },
    },
    {
      short: { pt: "“Pronto”", en: "“Done”" },
      title: { pt: "“Pronto, todos os testes passam”", en: "“Done, all tests pass”" },
      body: {
        pt: "O agente rodou `npm test`, o comando falhou por causa do lockfile do pnpm, e ele concluiu que o código “parece certo”. O teste de cupom vencido devolve `201` em vez de `400`, e o `cupomRepo.ts` importa de `service/`.",
        en: "The agent ran `npm test`, the command failed because of the pnpm lockfile, and it decided the code “looks right”. The expired-coupon test returns `201` instead of `400`, and `couponRepo.ts` imports from `service/`.",
      },
      packets: [{ from: "agent", to: "human", label: { pt: "pronto, testes ok", en: "done, tests ok" }, tone: "warn" }],
      nodes: { human: "fail", agent: "fail", guide: "dim", memory: "dim", hook: "dim", tests: "dim" },
      notes: {
        human: { pt: "CI vermelho", en: "CI red" },
        agent: { pt: "3 erros", en: "3 errors" },
        guide: noFile,
        memory: noFile,
        hook: noHook,
      },
      metrics: {
        claim: { value: { pt: "pronto", en: "done" }, tone: "warn" },
        tests: { value: { pt: "1 falhando", en: "1 failing" }, tone: "fail" },
        hook: { value: { pt: "não existe", en: "none" } },
        review: { value: "40 min", tone: "fail" },
      },
    },
    {
      short: { pt: "Terça", en: "Tuesday" },
      title: { pt: "Sessão nova, mesmos erros", en: "New session, same mistakes" },
      body: {
        pt: "Na terça, uma sessão nova recebe o ticket do cashback. Ela começa com a janela de contexto vazia: a explicação de segunda ficou nos comentários de um PR que o agente nunca leu. Ele roda `npm test` e quebra as camadas de novo.",
        en: "On Tuesday, a new session gets the cashback ticket. It starts with an empty context window: Monday’s explanation stayed in the comments of a PR the agent never read. It runs `npm test` and breaks the layers again.",
      },
      packets: [
        { from: "human", to: "agent", label: { pt: "ticket cashback", en: "cashback ticket" }, tone: "go" },
        { from: "agent", to: "human", label: { pt: "pronto", en: "done" }, tone: "warn" },
      ],
      nodes: { human: "fail", agent: "fail", guide: "dim", memory: "dim", hook: "dim", tests: "dim" },
      notes: {
        human: { pt: "mais 40 min", en: "another 40 min" },
        agent: { pt: "erros 1 e 3 de novo", en: "errors 1 and 3 again" },
        guide: noFile,
        memory: noFile,
        hook: noHook,
      },
      metrics: {
        claim: { value: { pt: "pronto", en: "done" }, tone: "warn" },
        tests: { value: { pt: "não rodou", en: "not run" }, tone: "fail" },
        hook: { value: { pt: "não existe", en: "none" } },
        review: { value: "40 min", tone: "fail" },
      },
    },
    {
      short: { pt: "Por quê", en: "Why" },
      title: { pt: "Não é o modelo, é o ambiente", en: "It’s not the model, it’s the environment" },
      body: {
        pt: "Faltam quatro coisas: as regras não estão onde o agente lê; nada confere o que ele afirma; o retorno chega tarde, depois da sessão; e cada sessão começa do zero, sem memória do que deu errado.",
        en: "Four things are missing: the rules are not where the agent reads; nothing checks what it claims; feedback arrives late, after the session; and every session starts from scratch, with no memory of what went wrong.",
      },
      nodes: { human: "fail", agent: "stuck", guide: "dim", memory: "dim", hook: "dim", tests: "dim" },
      notes: {
        guide: { pt: "regras no Notion", en: "rules in Notion" },
        memory: { pt: "nada guardado", en: "nothing stored" },
        hook: { pt: "ninguém confere", en: "nobody checks" },
        tests: { pt: "só no CI", en: "only in CI" },
      },
      metrics: {
        claim: { value: { pt: "pronto", en: "done" }, tone: "warn" },
        tests: { value: { pt: "1 falhando", en: "1 failing" }, tone: "fail" },
        hook: { value: { pt: "não existe", en: "none" } },
        review: { value: "40 min", tone: "fail" },
      },
    },
    {
      short: { pt: "Nome", en: "Name" },
      title: { pt: "Harness engineering", en: "Harness engineering" },
      body: {
        pt: "Harness é tudo num agente que não é o modelo: instruções, ferramentas, hooks, testes, memória. Agente = modelo + harness. Harness engineering é tratar essa camada como engenharia: guias orientam antes da ação, sensores conferem depois.",
        en: "The harness is everything in an agent that is not the model: instructions, tools, hooks, tests, memory. Agent = model + harness. Harness engineering is treating that layer as engineering: guides steer before the action, sensors check after it.",
      },
      key: {
        pt: "Quando o agente erra, não peça mais cuidado: descubra o que faltou e coloque no repositório, para valer em todas as sessões.",
        en: "When the agent gets it wrong, don’t ask for more care: find what was missing and put it in the repository, so it applies to every session.",
      },
      nodes: { human: "active", agent: "active", guide: "active", memory: "active", hook: "active", tests: "active" },
      notes: {
        guide: { pt: "guia", en: "guide" },
        memory: { pt: "memória", en: "memory" },
        hook: { pt: "sensor", en: "sensor" },
        tests: { pt: "sensor", en: "sensor" },
      },
      metrics: {
        claim: { value: "—" },
        tests: { value: "—" },
        hook: { value: { pt: "a montar", en: "to build" }, tone: "warn" },
        review: { value: "—" },
      },
    },
    {
      short: { pt: "Guias", en: "Guides" },
      title: { pt: "As regras entram em toda sessão", en: "The rules load in every session" },
      body: {
        pt: "Um `AGENTS.md` curto diz: use `pnpm`, rode `pnpm test` e `pnpm lint` antes de encerrar, as camadas estão em `docs/ARCHITECTURE.md`. O `progresso.md` conta o que a sessão anterior fez e o que falta.",
        en: "A short `AGENTS.md` says: use `pnpm`, run `pnpm test` and `pnpm lint` before stopping, the layers are in `docs/ARCHITECTURE.md`. `progress.md` says what the previous session did and what is left.",
      },
      packets: [
        { from: "guide", to: "agent", label: { pt: "use pnpm", en: "use pnpm" }, tone: "go" },
        { from: "memory", to: "agent", label: { pt: "o que falta", en: "what’s left" }, tone: "back", parallel: true },
      ],
      nodes: { human: "idle", agent: "active", guide: "ok", memory: "ok", hook: "dim", tests: "dim" },
      notes: {
        guide: { pt: "regras no repo", en: "rules in the repo" },
        memory: { pt: "lido no início", en: "read at start" },
        hook: noHook,
      },
      metrics: {
        claim: { value: "—" },
        tests: { value: { pt: "não rodou", en: "not run" } },
        hook: { value: { pt: "a montar", en: "to build" }, tone: "warn" },
        review: { value: "—" },
      },
    },
    {
      short: { pt: "Bloqueio", en: "Block" },
      title: { pt: "O hook não deixa parar no vermelho", en: "The hook won’t let it stop on red" },
      body: {
        pt: "O agente tenta encerrar. O hook `Stop` roda `pnpm test`, que sai com código 1: `expected 400, got 201`. O hook devolve `decision: \"block\"` com a saída do teste, e o agente é mandado de volta ao trabalho.",
        en: "The agent tries to stop. The `Stop` hook runs `pnpm test`, which exits with code 1: `expected 400, got 201`. The hook returns `decision: \"block\"` with the test output, and the agent is sent back to work.",
      },
      packets: [
        { from: "agent", to: "hook", label: { pt: "quero parar", en: "want to stop" }, tone: "go" },
        { from: "hook", to: "tests", label: { pt: "roda", en: "run" }, tone: "go" },
        { from: "tests", to: "hook", label: { pt: "exit 1 · 201≠400", en: "exit 1 · 201≠400" }, tone: "fail" },
        { from: "hook", to: "agent", label: { pt: "block + saída", en: "block + output" }, tone: "fail" },
      ],
      nodes: { human: "idle", agent: "undo", guide: "ok", memory: "ok", hook: "active", tests: "fail" },
      notes: {
        agent: { pt: "volta a corrigir", en: "goes back to fix" },
        hook: { pt: "tentativa 1/3", en: "attempt 1/3" },
        tests: { pt: "1 falhando", en: "1 failing" },
      },
      metrics: {
        claim: { value: { pt: "quero parar", en: "want to stop" }, tone: "warn" },
        tests: { value: { pt: "1 falhando", en: "1 failing" }, tone: "fail" },
        hook: { value: "block 1/3", tone: "fail" },
        review: { value: "—" },
      },
    },
    {
      short: { pt: "Verde", en: "Green" },
      title: { pt: "Corrigido, agora pode parar", en: "Fixed, now it may stop" },
      body: {
        pt: "O agente corrige a validação de data no `service`, sem tocar no teste. Na segunda tentativa, `pnpm test` sai com código 0 e o hook não imprime nada: o agente pode encerrar. O lint de camadas também passou.",
        en: "The agent fixes the date check in `service`, without touching the test. On the second try, `pnpm test` exits with code 0 and the hook prints nothing: the agent may stop. The layer lint passed too.",
      },
      packets: [
        { from: "agent", to: "hook", label: { pt: "quero parar", en: "want to stop" }, tone: "go" },
        { from: "hook", to: "tests", label: { pt: "roda", en: "run" }, tone: "go" },
        { from: "tests", to: "hook", label: { pt: "exit 0", en: "exit 0" }, tone: "ok" },
        { from: "hook", to: "agent", label: { pt: "pode parar", en: "may stop" }, tone: "ok" },
      ],
      nodes: { human: "idle", agent: "ok", guide: "ok", memory: "ok", hook: "ok", tests: "ok" },
      notes: {
        agent: { pt: "teste intacto", en: "test untouched" },
        hook: { pt: "sem saída", en: "no output" },
        tests: { pt: "todos verdes", en: "all green" },
      },
      metrics: {
        claim: { value: { pt: "pronto", en: "done" }, tone: "ok" },
        tests: { value: { pt: "verdes", en: "green" }, tone: "ok" },
        hook: { value: { pt: "liberou", en: "allowed" }, tone: "ok" },
        review: { value: "—" },
      },
    },
    {
      short: { pt: "Entrega", en: "Handoff" },
      title: { pt: "Progresso salvo, PR já testado", en: "Progress saved, PR already tested" },
      body: {
        pt: "Antes de encerrar, o agente registra o que fez e o que falta no `progresso.md` e faz commit. A próxima sessão começa lendo esse arquivo e o `git log`. O revisor recebe um PR que já passou nos testes e no lint de camadas.",
        en: "Before stopping, the agent records what it did and what is left in `progress.md` and commits. The next session starts by reading that file and the `git log`. The reviewer gets a PR that already passed the tests and the layer lint.",
      },
      packets: [
        { from: "agent", to: "memory", label: { pt: "progresso + commit", en: "progress + commit" }, tone: "back" },
        { from: "agent", to: "human", label: { pt: "PR verde", en: "green PR" }, tone: "ok", parallel: true },
      ],
      nodes: { human: "ok", agent: "ok", guide: "ok", memory: "ok", hook: "ok", tests: "ok" },
      notes: {
        human: { pt: "revisa o que importa", en: "reviews what matters" },
        memory: { pt: "atualizado", en: "updated" },
      },
      metrics: {
        claim: { value: { pt: "pronto", en: "done" }, tone: "ok" },
        tests: { value: { pt: "verdes", en: "green" }, tone: "ok" },
        hook: { value: { pt: "liberou", en: "allowed" }, tone: "ok" },
        review: { value: { pt: "PR já testado", en: "PR pre-tested" }, tone: "ok" },
      },
    },
    {
      short: { pt: "Resumo", en: "Recap" },
      title: { pt: "Erro repetido vira guia ou sensor", en: "A repeated mistake becomes a guide or a sensor" },
      body: {
        pt: "A regra da equipe: erro que aparece duas vezes vira uma linha no `AGENTS.md` ou uma checagem automática. O hook tem teto de 3 tentativas para não prender o agente num loop, e cada peça é revista quando o modelo muda.",
        en: "The team’s rule: a mistake that shows up twice becomes a line in `AGENTS.md` or an automated check. The hook caps out at 3 attempts so it can’t trap the agent in a loop, and every piece is revisited when the model changes.",
      },
      key: {
        pt: "Humanos ajustam o harness; o agente faz o trabalho dentro dele.",
        en: "Humans tune the harness; the agent does the work inside it.",
      },
      packets: [{ from: "human", to: "agent", label: { pt: "novo ticket", en: "new ticket" }, tone: "go" }],
      nodes: { human: "ok", agent: "active", guide: "ok", memory: "ok", hook: "ok", tests: "ok" },
      notes: {
        guide: { pt: "cresce a cada erro", en: "grows with each mistake" },
        hook: { pt: "teto: 3", en: "cap: 3" },
      },
      metrics: {
        claim: { value: "—" },
        tests: { value: { pt: "conferidos", en: "checked" }, tone: "ok" },
        hook: { value: { pt: "ativo", en: "active" }, tone: "ok" },
        review: { value: { pt: "PR já testado", en: "PR pre-tested" }, tone: "ok" },
      },
    },
  ],
};
