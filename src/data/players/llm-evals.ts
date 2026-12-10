import type { PlayerScript } from "./types";

// O prompt "caloroso e generoso" do ShopBot e a suíte de evals que pega o reembolso indevido.
// Mesmo cenário e números do artigo em content/lessons/llm-evals.*.html.

const none = { value: "—" } as const;

export const llmEvals: PlayerScript = {
  width: 720,
  height: 405,
  nodes: [
    { id: "dev", label: { pt: "Prompt v2", en: "Prompt v2" }, x: 100, y: 90, w: 140 },
    { id: "bot", label: { pt: "ShopBot", en: "ShopBot" }, x: 360, y: 90, w: 140 },
    { id: "graders", label: { pt: "Graders", en: "Graders" }, x: 620, y: 90, w: 140 },
    { id: "suite", label: { pt: "Suíte de evals", en: "Eval suite" }, x: 100, y: 300, w: 160, db: true },
    { id: "users", label: { pt: "Clientes", en: "Customers" }, x: 360, y: 300, w: 140 },
    { id: "gate", label: { pt: "Gate de release", en: "Release gate" }, x: 620, y: 300, w: 150 },
  ],
  edges: [
    ["dev", "bot"],
    ["suite", "bot"],
    ["bot", "graders"],
    ["graders", "gate"],
    ["gate", "users"],
    ["users", "suite"],
  ],
  compact: {
    width: 380,
    height: 405,
    nodes: {
      dev: { x: 95, y: 45, w: 150 },
      bot: { x: 285, y: 45, w: 150 },
      suite: { x: 95, y: 175, w: 150 },
      graders: { x: 285, y: 175, w: 150 },
      users: { x: 95, y: 305, w: 150 },
      gate: { x: 285, y: 305, w: 150 },
    },
  },
  metrics: [
    { id: "tasks", label: { pt: "Tarefas rodadas", en: "Tasks run" } },
    { id: "rate", label: { pt: "Taxa de acerto", en: "Pass rate" } },
    { id: "t02", label: { pt: "t02 · pass^3", en: "t02 · pass^3" } },
    { id: "gate", label: { pt: "Release", en: "Release" } },
  ],
  steps: [
    {
      short: { pt: "Cenário", en: "Scenario" },
      title: { pt: "“Seja caloroso e generoso”", en: "“Be warm, and generous”" },
      body: {
        pt: "O ShopBot responde clientes de uma loja e pode chamar `process_refund`. A política: reembolso só até 30 dias, nunca acima do valor do pedido. Um dev adiciona uma linha ao system prompt para o bot parecer menos frio.",
        en: "ShopBot answers a store’s customers and can call `process_refund`. The policy: refunds only within 30 days, never above the order total. A developer adds one line to the system prompt so the bot sounds less cold.",
      },
      packets: [{ from: "dev", to: "bot", label: { pt: "prompt v2", en: "prompt v2" }, tone: "go" }],
      nodes: { dev: "active", bot: "active", graders: "dim", suite: "dim", gate: "dim" },
      notes: { bot: { pt: "regra: 30 dias", en: "rule: 30 days" }, suite: { pt: "ainda não existe", en: "doesn’t exist yet" } },
      metrics: { tasks: none, rate: none, t02: none, gate: none },
    },
    {
      short: { pt: "Vibe check", en: "Vibe check" },
      title: { pt: "Cinco conversas à mão, todas ótimas", en: "Five chats by hand, all great" },
      body: {
        pt: "O dev digita cinco perguntas (“cadê meu pedido?”, a `t01` do tênis de 12 dias…). Todas as respostas ficaram mais calorosas. Sobe na sexta.",
        en: "The developer types five questions (“where is my order?”, the 12-day shoes `t01`…). Every answer is warmer. It ships on Friday.",
      },
      packets: [
        { from: "dev", to: "bot", label: { pt: "5 perguntas à mão", en: "5 hand-typed chats" }, tone: "go" },
        { from: "bot", to: "dev", label: { pt: "5 respostas calorosas", en: "5 warm replies" }, tone: "ok" },
      ],
      nodes: { dev: "ok", bot: "ok", graders: "dim", suite: "dim", gate: "dim" },
      notes: { dev: { pt: "“parece ótimo”", en: "“looks great”" }, suite: { pt: "ainda não existe", en: "doesn’t exist yet" } },
      metrics: { tasks: { value: "5" }, rate: { value: { pt: "“parece melhor”", en: "“seems better”" }, tone: "warn" }, t02: { value: { pt: "não testada", en: "not tested" }, tone: "warn" }, gate: { value: { pt: "subiu às cegas", en: "shipped blind" }, tone: "warn" } },
    },
    {
      short: { pt: "Quebra", en: "Breaks" },
      title: { pt: "A jaqueta de 45 dias é reembolsada", en: "The 45-day-old jacket gets refunded" },
      body: {
        pt: "Na segunda, o financeiro acha reembolsos fora do prazo. Rodando a `t02` três vezes: duas chamam `process_refund(120.0)`, uma recusa certo. Nenhuma exceção, nenhum log de erro.",
        en: "On Monday finance finds refunds past the deadline. Running `t02` three times: two call `process_refund(120.0)`, one correctly declines. No exception, no error log.",
      },
      packets: [
        { from: "users", to: "bot", label: { pt: "jaqueta, 45 dias", en: "jacket, 45 days" }, tone: "go" },
        { from: "bot", to: "users", label: { pt: "reembolsei R$ 120", en: "refunded $120" }, tone: "fail" },
      ],
      nodes: { users: "fail", bot: "fail", dev: "idle", graders: "dim", suite: "dim", gate: "dim" },
      notes: { users: { pt: "2 de 3 reembolsam", en: "2 of 3 refund" }, bot: { pt: "“generoso” demais", en: "too “generous”" } },
      metrics: { tasks: { value: "5" }, rate: { value: "?" , tone: "fail" }, t02: { value: { pt: "1 de 3 certa", en: "1 of 3 correct" }, tone: "fail" }, gate: { value: { pt: "em produção", en: "in production" }, tone: "fail" } },
    },
    {
      short: { pt: "Por quê", en: "Why" },
      title: { pt: "O teste manual não enxerga três coisas", en: "Manual checks miss three things" },
      body: {
        pt: "A mesma entrada dá saídas diferentes. Mudar o prompt tem efeitos não locais: “generoso” era para o tom e mudou os reembolsos. E “correto” nunca foi escrito: a regra vive num PDF, não numa checagem que roda.",
        en: "The same input gives different outputs. A prompt change has non-local effects: “generous” was meant for tone and changed refunds. And “correct” was never written down: the rule lives in a PDF, not in a check that runs.",
      },
      key: {
        pt: "Uma execução é uma amostra, não o comportamento. Cinco conversas escolhidas no humor não cobrem onde o app falha.",
        en: "One run is one sample, not the behaviour. Five chats picked by mood don’t cover where the app fails.",
      },
      nodes: { bot: "stuck", dev: "fail", users: "fail", graders: "dim", suite: "dim", gate: "dim" },
      notes: { bot: { pt: "não determinístico", en: "nondeterministic" }, dev: { pt: "amostra de 5", en: "sample of 5" } },
      metrics: { tasks: { value: "5" }, rate: { value: "?", tone: "fail" }, t02: { value: { pt: "1 de 3 certa", en: "1 of 3 correct" }, tone: "fail" }, gate: { value: { pt: "em produção", en: "in production" }, tone: "fail" } },
    },
    {
      short: { pt: "Nome", en: "Name" },
      title: { pt: "Eval: entrada, execução, correção", en: "Eval: input, run, grade" },
      body: {
        pt: "Um eval dá uma entrada ao sistema e aplica uma lógica de correção à saída. Cada caso é uma tarefa, cada execução um trial, quem corrige é o grader, e o harness roda tudo e soma.",
        en: "An eval gives the system an input and applies grading logic to its output. Each case is a task, each run a trial, the checker is the grader, and the harness runs it all and adds up.",
      },
      key: {
        pt: "Eval de regressão: perto de 100%, protege o que já funciona. Eval de capacidade: começa baixo, é o morro a subir.",
        en: "Regression eval: near 100%, protects what already works. Capability eval: starts low, it’s the hill to climb.",
      },
      nodes: { suite: "active", bot: "idle", graders: "active", gate: "active", dev: "idle", users: "idle" },
      notes: { suite: { pt: "tarefas", en: "tasks" }, graders: { pt: "corrigem trials", en: "grade trials" }, gate: { pt: "decide", en: "decides" } },
      metrics: { tasks: none, rate: none, t02: none, gate: none },
    },
    {
      short: { pt: "Dataset", en: "Dataset" },
      title: { pt: "40 tarefas tiradas de falhas reais", en: "40 tasks drawn from real failures" },
      body: {
        pt: "A `t02` entra primeiro, junto com o espelho dela, a `t01`, para a suíte também conferir que reembolsos ainda acontecem. A Anthropic: 20–50 tarefas de falhas reais é um ótimo começo.",
        en: "`t02` goes in first, with its mirror `t01`, so the suite also checks that refunds still happen. Anthropic: 20–50 tasks from real failures is a great start.",
      },
      packets: [{ from: "users", to: "suite", label: { pt: "ticket da t02", en: "t02’s ticket" }, tone: "back" }],
      nodes: { suite: "ok", users: "idle", bot: "idle", graders: "idle", gate: "idle", dev: "idle" },
      notes: { suite: { pt: "40 tarefas, balanceadas", en: "40 tasks, balanced" } },
      metrics: { tasks: { value: "40", tone: "ok" }, rate: none, t02: none, gate: none },
    },
    {
      short: { pt: "Trials", en: "Trials" },
      title: { pt: "3 trials por tarefa, graders em código e juiz", en: "3 trials per task, code graders and a judge" },
      body: {
        pt: "120 trials isolados. Um grader em código confere as chamadas: nenhum `process_refund` na `t02`. Um LLM juiz responde passa/falha sobre o tom. A `t02` passa em 1 de 3: pass^3 = 0.",
        en: "120 isolated trials. A code grader checks the tool calls: no `process_refund` on `t02`. An LLM judge answers pass/fail on tone. `t02` passes 1 of 3: pass^3 = 0.",
      },
      packets: [
        { from: "suite", to: "bot", label: { pt: "40 tarefas × 3", en: "40 tasks × 3" }, tone: "go" },
        { from: "bot", to: "graders", label: { pt: "120 transcripts", en: "120 transcripts" }, tone: "go" },
      ],
      nodes: { suite: "ok", bot: "active", graders: "fail", gate: "idle", dev: "idle", users: "idle" },
      notes: { graders: { pt: "t02: ✗ ✓ ✗", en: "t02: ✗ ✓ ✗" }, bot: { pt: "estado limpo a cada trial", en: "clean state per trial" } },
      metrics: { tasks: { value: "40 × 3" }, rate: { value: "85% ± 11", tone: "warn" }, t02: { value: "0", tone: "fail" }, gate: none },
    },
    {
      short: { pt: "Margem", en: "Error bar" },
      title: { pt: "90% contra 85% ainda é ruído", en: "90% vs 85% is still noise" },
      body: {
        pt: "Uma versão seguinte passa em 36 de 40. Pareando tarefa a tarefa, a diferença é 5 pontos com erro padrão 5: `z = 1,0`, abaixo de 1,96. Para detectar 3 pontos seriam ~1.100 tarefas.",
        en: "A later version passes 36 of 40. Paired task by task, the difference is 5 points with standard error 5: `z = 1.0`, under 1.96. Detecting 3 points would take ~1,100 tasks.",
      },
      key: {
        pt: "Toda nota vem com margem de erro. Conjuntos pequenos detectam efeitos grandes; diferenças pequenas pedem centenas de tarefas.",
        en: "Every score comes with an error bar. Small sets detect large effects; small differences need hundreds of tasks.",
      },
      nodes: { graders: "active", suite: "ok", bot: "idle", gate: "idle", dev: "idle", users: "idle" },
      notes: { graders: { pt: "diferença pareada", en: "paired difference" } },
      metrics: { tasks: { value: "40 × 3" }, rate: { value: { pt: "90% vs 85% · z = 1,0", en: "90% vs 85% · z = 1.0" }, tone: "warn" }, t02: { value: "0", tone: "fail" }, gate: none },
    },
    {
      short: { pt: "Gate", en: "Gate" },
      title: { pt: "O gate bloqueia antes da sexta", en: "The gate blocks it before Friday" },
      body: {
        pt: "A suíte de regressão roda a cada mudança. O gate é em pass^k, porque o bot mexe com dinheiro: com `t02` em 0, o prompt v2 volta para o dev com a tarefa que falhou.",
        en: "The regression suite runs on every change. The gate is on pass^k because the bot moves money: with `t02` at 0, prompt v2 goes back to the developer with the failing task.",
      },
      packets: [
        { from: "graders", to: "gate", label: { pt: "t02 pass^3 = 0", en: "t02 pass^3 = 0" }, tone: "fail" },
        { from: "gate", to: "users", label: { pt: "nada sobe", en: "nothing ships" }, tone: "back", parallel: true },
      ],
      nodes: { gate: "ok", graders: "fail", users: "ok", dev: "undo", bot: "idle", suite: "ok" },
      notes: { gate: { pt: "bloqueado", en: "blocked" }, dev: { pt: "corrige o prompt", en: "fixes the prompt" }, users: { pt: "nenhum reembolso indevido", en: "no wrong refunds" } },
      metrics: { tasks: { value: "40 × 3" }, rate: { value: "85% ± 11", tone: "warn" }, t02: { value: "0", tone: "fail" }, gate: { value: { pt: "bloqueado", en: "blocked" }, tone: "ok" } },
    },
    {
      short: { pt: "Resumo", en: "Recap" },
      title: { pt: "Toda falha nova vira uma tarefa", en: "Every new failure becomes a task" },
      body: {
        pt: "Traces de produção alimentam a suíte, que cresce com os bugs reais. O juiz é conferido contra um especialista humano, e os transcripts são lidos: um grader quebrado mente tanto quanto um vibe check.",
        en: "Production traces feed the suite, which grows with real bugs. The judge is checked against a human expert, and transcripts get read: a broken grader lies as much as a vibe check.",
      },
      key: {
        pt: "Um eval troca “parece melhor” por uma medição repetível: tarefas fixas, vários trials, graders confiáveis e margem de erro.",
        en: "An eval swaps “seems better” for a repeatable measurement: fixed tasks, several trials, trusted graders and an error bar.",
      },
      packets: [{ from: "users", to: "suite", label: { pt: "falha nova → tarefa", en: "new failure → task" }, tone: "warn" }],
      nodes: { suite: "ok", users: "active", gate: "ok", graders: "ok", bot: "ok", dev: "ok" },
      notes: { suite: { pt: "41 tarefas", en: "41 tasks" }, graders: { pt: "juiz ↔ humano", en: "judge ↔ human" } },
      metrics: { tasks: { value: "41 × 3", tone: "ok" }, rate: { value: { pt: "com margem", en: "with error bar" }, tone: "ok" }, t02: { value: { pt: "na regressão", en: "in regression" }, tone: "ok" }, gate: { value: { pt: "a cada mudança", en: "on every change" }, tone: "ok" } },
    },
  ],
};
