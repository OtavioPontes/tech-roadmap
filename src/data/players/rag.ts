import type { PlayerScript } from "./types";

// A pergunta da terapeuta sobre o ERR-417 no app da Clínica Sol, contada passo a passo.
// Mesmo cenário e números do artigo em content/lessons/rag.*.html.

const noRag = { pt: "ainda não existe", en: "doesn’t exist yet" };
const invented = {
  context: { value: { pt: "~10 tokens", en: "~10 tokens" } },
  passages: { value: "0", tone: "fail" },
  answer: { value: { pt: "inventada", en: "made up" }, tone: "fail" },
  source: { value: { pt: "nenhuma", en: "none" }, tone: "fail" },
} as const;

export const rag: PlayerScript = {
  width: 720,
  height: 405,
  nodes: [
    { id: "user", label: { pt: "Terapeuta", en: "Therapist" }, x: 90, y: 90, w: 130 },
    { id: "llm", label: { pt: "LLM", en: "LLM" }, x: 610, y: 90, w: 130 },
    { id: "retriever", label: { pt: "Retriever", en: "Retriever" }, x: 350, y: 215, w: 160 },
    { id: "index", label: { pt: "Índice", en: "Index" }, x: 350, y: 335, w: 150, db: true },
    { id: "docs", label: { pt: "Central de Ajuda", en: "Help Center" }, x: 100, y: 335, w: 160 },
  ],
  edges: [
    ["user", "llm"],
    ["user", "retriever"],
    ["retriever", "llm"],
    ["retriever", "index"],
    ["docs", "index"],
  ],
  compact: {
    width: 380,
    height: 405,
    nodes: {
      user: { x: 75, y: 45, w: 120 },
      llm: { x: 305, y: 45, w: 120 },
      retriever: { x: 190, y: 165, w: 150 },
      index: { x: 285, y: 285, w: 150 },
      docs: { x: 85, y: 285, w: 150 },
    },
  },
  metrics: [
    { id: "context", label: { pt: "Contexto no prompt", en: "Context in the prompt" } },
    { id: "passages", label: { pt: "Trechos recebidos", en: "Passages received" } },
    { id: "answer", label: { pt: "Resposta", en: "Answer" } },
    { id: "source", label: { pt: "Fonte citada", en: "Cited source" } },
  ],
  steps: [
    {
      short: { pt: "Pergunta", en: "Question" },
      title: { pt: "“Deu ERR-417 ao exportar o PDF”", en: "“Got ERR-417 when exporting the PDF”" },
      body: {
        pt: "O chat de suporte da Clínica Sol manda a pergunta direto para um LLM de uso geral. A resposta certa está em `erros.md`, um dos 400 artigos da Central de Ajuda: o PDF passou de 20 MB.",
        en: "SunCare Clinic’s support chat sends the question straight to a general-purpose LLM. The right answer is in `errors.md`, one of the Help Center’s 400 articles: the PDF went over 20 MB.",
      },
      packets: [{ from: "user", to: "llm", label: { pt: "deu ERR-417…", en: "got ERR-417…" }, tone: "go" }],
      nodes: { user: "active", llm: "active", retriever: "dim", index: "dim" },
      notes: { retriever: noRag, docs: { pt: "400 artigos", en: "400 articles" } },
      metrics: {
        context: { value: { pt: "~10 tokens", en: "~10 tokens" } },
        passages: { value: "0" },
        answer: { value: "—" },
        source: { value: "—" },
      },
    },
    {
      short: { pt: "Alucina", en: "Hallucinates" },
      title: { pt: "O modelo responde com confiança e erra", en: "The model answers confidently and gets it wrong" },
      body: {
        pt: "Ele nunca viu o `ERR-417` e gera o texto mais plausível: “ative o acesso em Privacidade → Arquivos”. Essa tela não existe, e a resposta não diz de onde veio.",
        en: "It has never seen `ERR-417` and generates the most plausible text: “turn on access in Privacy → Files”. That screen doesn’t exist, and the answer doesn’t say where it came from.",
      },
      packets: [{ from: "llm", to: "user", label: { pt: "Privacidade → Arquivos", en: "Privacy → Files" }, tone: "fail" }],
      nodes: { user: "fail", llm: "fail", retriever: "dim", index: "dim" },
      notes: {
        user: { pt: "segue a dica errada", en: "follows the wrong tip" },
        llm: { pt: "inventou a tela", en: "made up the screen" },
        retriever: noRag,
        docs: { pt: "erros.md fora do alcance", en: "errors.md out of reach" },
      },
      metrics: invented,
    },
    {
      short: { pt: "Colar tudo", en: "Paste all" },
      title: { pt: "Colar a Central inteira no prompt?", en: "Paste the whole Help Center into the prompt?" },
      body: {
        pt: "São 400 artigos de ~1.000 tokens: 400.000 tokens por pergunta, o dobro do limite de ~200.000 em que a Anthropic sugere colar tudo. E num contexto longo, o que fica no meio é usado pior (“Lost in the Middle”).",
        en: "That’s 400 articles of ~1,000 tokens: 400,000 tokens per question, twice the ~200,000 limit under which Anthropic suggests pasting everything. And in a long context, what sits in the middle gets used worse (“Lost in the Middle”).",
      },
      nodes: { user: "fail", llm: "stuck", retriever: "dim", index: "dim", docs: "active" },
      notes: {
        llm: { pt: "erros.md perdido no meio", en: "errors.md lost in the middle" },
        retriever: noRag,
        docs: { pt: "400.000 tokens", en: "400,000 tokens" },
      },
      metrics: {
        context: { value: { pt: "400.000 tokens", en: "400,000 tokens" }, tone: "fail" },
        passages: { value: { pt: "todos", en: "all of them" }, tone: "warn" },
        answer: { value: { pt: "incerta", en: "uncertain" }, tone: "warn" },
        source: { value: { pt: "nenhuma", en: "none" }, tone: "fail" },
      },
    },
    {
      short: { pt: "Por quê", en: "Why" },
      title: { pt: "O conhecimento está congelado nos pesos", en: "The knowledge is frozen in the weights" },
      body: {
        pt: "Tudo o que o LLM sabe foi comprimido nos parâmetros durante o treino. Lewis et al. (2020) apontam três limites dessa memória paramétrica: difícil de atualizar, sem proveniência e sujeita a alucinação.",
        en: "Everything the LLM knows was compressed into its parameters during training. Lewis et al. (2020) point out three limits of this parametric memory: hard to update, no provenance, and prone to hallucination.",
      },
      key: {
        pt: "O `ERR-417` foi criado depois do treino. Sem retreinar, ele nunca vai estar nos pesos.",
        en: "`ERR-417` was created after training. Without retraining, it will never be in the weights.",
      },
      nodes: { user: "fail", llm: "stuck", retriever: "dim", index: "dim" },
      notes: {
        llm: { pt: "memória paramétrica", en: "parametric memory" },
        retriever: noRag,
        docs: { pt: "fora do modelo", en: "outside the model" },
      },
      metrics: invented,
    },
    {
      short: { pt: "Nome", en: "Name" },
      title: { pt: "RAG: Retrieval-Augmented Generation", en: "RAG: Retrieval-Augmented Generation" },
      body: {
        pt: "A cada pergunta, buscar (retrieval) os trechos relevantes de uma base externa e entregá-los ao modelo junto com a pergunta, para ele gerar (generation) a resposta a partir deles.",
        en: "For each question, retrieve the relevant passages from an external knowledge base and hand them to the model together with the question, so it generates the answer from them.",
      },
      key: {
        pt: "Os fatos ficam num índice que você atualiza como um banco; o modelo só lê os trechos que importam para esta pergunta.",
        en: "The facts live in an index you update like a database; the model only reads the passages that matter for this question.",
      },
      nodes: { user: "idle", llm: "idle", retriever: "active", index: "active", docs: "idle" },
      notes: {
        llm: { pt: "lê e escreve", en: "reads and writes" },
        retriever: { pt: "busca os trechos", en: "finds the passages" },
        index: { pt: "memória não paramétrica", en: "non-parametric memory" },
      },
      metrics: {
        context: { value: "—" },
        passages: { value: "—" },
        answer: { value: "—" },
        source: { value: "—" },
      },
    },
    {
      short: { pt: "Indexar", en: "Index" },
      title: { pt: "Indexar a Central uma vez", en: "Index the Help Center once" },
      body: {
        pt: "Cada artigo vira chunks de 300 tokens com 50 de sobreposição: cerca de 1.600. Cada chunk ganha um embedding (1.536 dimensões) e entra no índice BM25. Embutir a base toda custa ~US$ 0,008.",
        en: "Each article becomes 300-token chunks with 50 tokens of overlap: about 1,600. Each chunk gets an embedding (1,536 dimensions) and goes into the BM25 index. Embedding the whole base costs ~US$ 0.008.",
      },
      packets: [{ from: "docs", to: "index", label: { pt: "400 artigos", en: "400 articles" }, tone: "go" }],
      nodes: { docs: "ok", index: "ok", retriever: "idle" },
      notes: {
        docs: { pt: "400.000 tokens", en: "400,000 tokens" },
        index: { pt: "1.600 chunks · 9,8 MB", en: "1,600 chunks · 9.8 MB" },
      },
      metrics: {
        context: { value: "—" },
        passages: { value: "—" },
        answer: { value: "—" },
        source: { value: "—" },
      },
    },
    {
      short: { pt: "Buscar", en: "Retrieve" },
      title: { pt: "Busca híbrida: semântica + palavra", en: "Hybrid search: semantic + keyword" },
      body: {
        pt: "A pergunta vira um vetor e também termos BM25. O BM25 põe `erros.md#0` em 1º porque `err-417` aparece literalmente; a busca vetorial o pôs só em 3º. O RRF funde as listas por posição: `1/61 + 1/63`.",
        en: "The question becomes a vector and also BM25 terms. BM25 ranks `errors.md#0` 1st because `err-417` appears literally; vector search had it only 3rd. RRF fuses the lists by position: `1/61 + 1/63`.",
      },
      packets: [
        { from: "user", to: "retriever", label: { pt: "deu ERR-417…", en: "got ERR-417…" }, tone: "go" },
        { from: "retriever", to: "index", label: { pt: "vetor + BM25", en: "vector + BM25" }, tone: "go" },
        { from: "index", to: "retriever", label: { pt: "top-20 de 1.600", en: "top-20 of 1,600" }, tone: "back" },
      ],
      nodes: { user: "active", retriever: "ok", index: "ok", docs: "idle" },
      notes: {
        retriever: { pt: "1º erros.md#0", en: "1st errors.md#0" },
        index: { pt: "BM25 + vetor → RRF", en: "BM25 + vector → RRF" },
      },
      metrics: {
        context: { value: "—" },
        passages: { value: { pt: "20 de 1.600", en: "20 of 1,600" }, tone: "ok" },
        answer: { value: "—" },
        source: { value: "—" },
      },
    },
    {
      short: { pt: "Gerar", en: "Generate" },
      title: { pt: "O modelo responde a partir dos trechos", en: "The model answers from the passages" },
      body: {
        pt: "O prompt leva a regra (“responda só com base nos trechos, cite a fonte, diga que não sabe se não estiver lá”), os 20 trechos com seus ids e a pergunta: 6.000 tokens, 67× menos que colar tudo.",
        en: "The prompt carries the rule (“answer only from the passages, cite the source, say you don’t know if it isn’t there”), the 20 passages with their ids, and the question: 6,000 tokens, 67× less than pasting everything.",
      },
      packets: [
        { from: "retriever", to: "llm", label: { pt: "regra + 20 trechos", en: "rule + 20 passages" }, tone: "go" },
        { from: "llm", to: "user", label: { pt: "PDF > 20 MB [erros.md]", en: "PDF > 20 MB [errors.md]" }, tone: "ok" },
      ],
      nodes: { user: "ok", llm: "ok", retriever: "ok", index: "ok" },
      notes: {
        user: { pt: "reduz o período", en: "shortens the period" },
        llm: { pt: "cita erros.md", en: "cites errors.md" },
      },
      metrics: {
        context: { value: { pt: "6.000 tokens", en: "6,000 tokens" }, tone: "ok" },
        passages: { value: { pt: "20 de 1.600", en: "20 of 1,600" }, tone: "ok" },
        answer: { value: { pt: "correta", en: "correct" }, tone: "ok" },
        source: { value: { pt: "erros.md", en: "errors.md" }, tone: "ok" },
      },
    },
    {
      short: { pt: "Resumo", en: "Recap" },
      title: { pt: "Atualizar é reindexar, não retreinar", en: "Updating means reindexing, not retraining" },
      body: {
        pt: "Quando `erros.md` muda, só os chunks dele são reembutidos. No paper original, trocar o índice da Wikipédia de 2016 pelo de 2018 bastou para responder sobre os líderes de 2018 (68% contra 4%).",
        en: "When `errors.md` changes, only its chunks are re-embedded. In the original paper, swapping the 2016 Wikipedia index for the 2018 one was enough to answer about 2018 leaders (68% against 4%).",
      },
      key: {
        pt: "RAG garante que o modelo recebeu os trechos, não que acertou. Se o chunk certo não vier, a alucinação volta: meça a busca e a geração separadamente.",
        en: "RAG guarantees the model received the passages, not that it got it right. If the right chunk doesn’t come back, hallucination returns: measure retrieval and generation separately.",
      },
      packets: [{ from: "docs", to: "index", label: { pt: "erros.md editado", en: "errors.md edited" }, tone: "warn" }],
      nodes: { user: "ok", llm: "ok", retriever: "ok", index: "ok", docs: "active" },
      notes: {
        docs: { pt: "1 artigo mudou", en: "1 article changed" },
        index: { pt: "reindexa só ele", en: "reindexes just that one" },
        llm: { pt: "pesos intactos", en: "weights untouched" },
      },
      metrics: {
        context: { value: { pt: "6.000 tokens", en: "6,000 tokens" }, tone: "ok" },
        passages: { value: { pt: "20 de 1.600", en: "20 of 1,600" }, tone: "ok" },
        answer: { value: { pt: "atualizada", en: "up to date" }, tone: "ok" },
        source: { value: { pt: "erros.md", en: "errors.md" }, tone: "ok" },
      },
    },
  ],
};
