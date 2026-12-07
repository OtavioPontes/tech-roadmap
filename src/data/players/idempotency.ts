import type { PlayerScript } from "./types";

// Pedido #2087 do Leo, contado passo a passo. Mesmo cenário e números do artigo em content/lessons/idempotency.*.html.

const noKey = { value: { pt: "não existe", en: "doesn’t exist" } };
const lost = { pt: "sem resposta", en: "no answer" };

export const idempotency: PlayerScript = {
  width: 720,
  height: 405,
  nodes: [
    { id: "app", label: { pt: "App do Leo", en: "Leo’s app" }, x: 90, y: 110, w: 130 },
    { id: "store", label: { pt: "Loja", en: "Store" }, x: 360, y: 110, w: 140 },
    { id: "bank", label: { pt: "Banco", en: "Bank" }, x: 620, y: 110, w: 130 },
    { id: "keys", label: { pt: "Tabela de chaves", en: "Key table" }, x: 360, y: 280, w: 170, db: true },
  ],
  edges: [
    ["app", "store"],
    ["store", "bank"],
    ["store", "keys"],
  ],
  compact: {
    width: 380,
    height: 405,
    nodes: {
      app: { x: 190, y: 50, w: 150 },
      store: { x: 190, y: 190, w: 150 },
      keys: { x: 95, y: 340, w: 160 },
      bank: { x: 290, y: 340, w: 150 },
    },
  },
  metrics: [
    { id: "charges", label: { pt: "Cobranças no banco", en: "Charges at the bank" } },
    { id: "paid", label: { pt: "Leo pagou", en: "Leo paid" } },
    { id: "key", label: { pt: "Chave 7f3a", en: "Key 7f3a" } },
    { id: "screen", label: { pt: "Tela do app", en: "App screen" } },
  ],
  steps: [
    {
      short: { pt: "Pagar", en: "Pay" },
      title: { pt: "O Leo paga R$ 200 dentro de um elevador", en: "Leo pays R$ 200 inside an elevator" },
      body: {
        pt: "O Leo compra um tênis, pedido `#2087`, e toca em Pagar. O app manda `POST /payments` para a loja.",
        en: "Leo buys sneakers, order `#2087`, and taps Pay. The app sends `POST /payments` to the store.",
      },
      packets: [{ from: "app", to: "store", label: { pt: "pagar R$ 200", en: "pay R$ 200" }, tone: "go" }],
      nodes: { app: "active", store: "active", keys: "dim" },
      metrics: { charges: { value: "0" }, paid: { value: "R$ 0" }, key: noKey, screen: { value: { pt: "pagando…", en: "paying…" } } },
    },
    {
      short: { pt: "Cobrar", en: "Charge" },
      title: { pt: "O banco cobra o cartão", en: "The bank charges the card" },
      body: {
        pt: "A loja pede ao banco que cobre R$ 200. O banco cobra e responde que deu certo.",
        en: "The store asks the bank to charge R$ 200. The bank charges and replies that it worked.",
      },
      packets: [
        { from: "store", to: "bank", label: { pt: "cobrar R$ 200", en: "charge R$ 200" }, tone: "go" },
        { from: "bank", to: "store", label: { pt: "cobrado", en: "charged" }, tone: "ok" },
      ],
      nodes: { app: "active", store: "ok", bank: "ok", keys: "dim" },
      notes: { bank: { pt: "cobrança 1", en: "charge 1" } },
      metrics: { charges: { value: "1" }, paid: { value: "R$ 200" }, key: noKey, screen: { value: { pt: "pagando…", en: "paying…" } } },
    },
    {
      short: { pt: "Sinal cai", en: "Signal drops" },
      title: { pt: "A resposta se perde no caminho", en: "The reply gets lost on the way" },
      body: {
        pt: "A loja responde “pago”, mas o sinal cai no elevador. Depois de 10 s, o app desiste de esperar sem saber se a cobrança aconteceu.",
        en: "The store replies “paid”, but the signal drops in the elevator. After 10 s, the app stops waiting without knowing whether the charge happened.",
      },
      packets: [{ from: "store", to: "app", label: { pt: "“pago” ✗", en: "“paid” ✗" }, tone: "fail" }],
      nodes: { app: "fail", store: "ok", bank: "ok", keys: "dim" },
      notes: { app: lost, bank: { pt: "cobrança 1", en: "charge 1" } },
      metrics: { charges: { value: "1" }, paid: { value: "R$ 200" }, key: noKey, screen: { value: { pt: "erro de rede", en: "network error" }, tone: "fail" } },
    },
    {
      short: { pt: "Repetir", en: "Retry" },
      title: { pt: "O app repete, e o Leo paga R$ 400", en: "The app retries, and Leo pays R$ 400" },
      body: {
        pt: "O app manda o mesmo pagamento de novo. Para a loja, é idêntico ao Leo comprando outro par, então ela cobra outra vez.",
        en: "The app sends the same payment again. To the store, it looks exactly like Leo buying another pair, so it charges again.",
      },
      packets: [
        { from: "app", to: "store", label: { pt: "pagar R$ 200", en: "pay R$ 200" }, tone: "go" },
        { from: "store", to: "bank", label: { pt: "cobrar R$ 200", en: "charge R$ 200" }, tone: "go" },
        { from: "bank", to: "store", label: { pt: "cobrado", en: "charged" }, tone: "fail" },
        { from: "store", to: "app", label: { pt: "“pago”", en: "“paid”" }, tone: "back" },
      ],
      nodes: { app: "ok", store: "fail", bank: "fail", keys: "dim" },
      notes: { bank: { pt: "cobrança 2", en: "charge 2" }, app: { pt: "uma compra", en: "one purchase" } },
      metrics: { charges: { value: "2", tone: "fail" }, paid: { value: "R$ 400", tone: "fail" }, key: noKey, screen: { value: { pt: "pago", en: "paid" }, tone: "ok" } },
    },
    {
      short: { pt: "Por quê", en: "Why" },
      title: { pt: "Sem resposta pode significar três coisas", en: "No answer can mean three things" },
      body: {
        pt: "A requisição se perdeu, a loja ainda está cobrando, ou a resposta se perdeu. Repetir só é seguro no primeiro caso, e nem o app nem a loja sabem qual deles aconteceu.",
        en: "The request was lost, the store is still charging, or the reply was lost. Retrying is safe only in the first case, and neither the app nor the store knows which one happened.",
      },
      nodes: { app: "stuck", store: "stuck", bank: "fail", keys: "dim" },
      notes: { app: { pt: "repetir ou não?", en: "retry or not?" }, store: { pt: "retry ou compra nova?", en: "retry or new purchase?" } },
      metrics: { charges: { value: "2", tone: "fail" }, paid: { value: "R$ 400", tone: "fail" }, key: noKey, screen: { value: { pt: "pago", en: "paid" } } },
    },
    {
      short: { pt: "Nome", en: "Name" },
      title: { pt: "Idempotência", en: "Idempotency" },
      body: {
        pt: "Uma operação é idempotente quando fazê-la várias vezes tem o mesmo efeito que fazê-la uma vez. “Mude o endereço” é. “Cobre R$ 200” não é.",
        en: "An operation is idempotent when doing it many times has the same effect as doing it once. “Set the address” is. “Charge R$ 200” is not.",
      },
      key: {
        pt: "A rede decide quantas vezes uma requisição chega. A idempotência garante que ela conte uma vez só.",
        en: "The network decides how many times a request arrives. Idempotency makes sure it counts only once.",
      },
      nodes: { app: "idle", store: "active", bank: "idle", keys: "active" },
      notes: { keys: { pt: "a peça que falta", en: "the missing piece" } },
      metrics: { charges: { value: "—" }, paid: { value: "—" }, key: noKey, screen: { value: "—" } },
    },
    {
      short: { pt: "Chave", en: "Key" },
      title: { pt: "De novo, agora com a chave 7f3a", en: "Again, now with key 7f3a" },
      body: {
        pt: "Quando a tela de pagamento abre, o app cria a chave `7f3a`. A loja grava a chave antes de cobrar, e o banco de dados aceita uma linha por chave. Ela também manda uma chave ao banco.",
        en: "When the payment screen opens, the app creates key `7f3a`. The store saves the key before charging, and the database accepts one row per key. It also sends a key to the bank.",
      },
      packets: [
        { from: "app", to: "store", label: { pt: "pagar · 7f3a", en: "pay · 7f3a" }, tone: "go" },
        { from: "store", to: "keys", label: { pt: "reservar 7f3a", en: "claim 7f3a" }, tone: "go" },
        { from: "store", to: "bank", label: { pt: "cobrar · leo:7f3a", en: "charge · leo:7f3a" }, tone: "go" },
        { from: "bank", to: "store", label: { pt: "cobrado", en: "charged" }, tone: "ok" },
        { from: "store", to: "keys", label: { pt: "guardar “pago”", en: "save “paid”" }, tone: "back" },
      ],
      nodes: { app: "active", store: "ok", bank: "ok", keys: "ok" },
      notes: { keys: { pt: "7f3a: pago", en: "7f3a: paid" }, bank: { pt: "cobrança 1", en: "charge 1" } },
      metrics: { charges: { value: "1" }, paid: { value: "R$ 200" }, key: { value: { pt: "pago", en: "paid" }, tone: "ok" }, screen: { value: { pt: "pagando…", en: "paying…" } } },
    },
    {
      short: { pt: "Repetir", en: "Retry" },
      title: { pt: "A resposta se perde de novo, e não faz mal", en: "The reply gets lost again, and it doesn’t matter" },
      body: {
        pt: "O app repete com a mesma chave. A loja encontra `7f3a` com resposta e devolve a resposta guardada, sem chamar o banco.",
        en: "The app retries with the same key. The store finds `7f3a` with an answer and returns the saved reply, without calling the bank.",
      },
      packets: [
        { from: "store", to: "app", label: { pt: "“pago” ✗", en: "“paid” ✗" }, tone: "fail" },
        { from: "app", to: "store", label: { pt: "pagar · 7f3a", en: "pay · 7f3a" }, tone: "go" },
        { from: "store", to: "keys", label: { pt: "7f3a?", en: "7f3a?" }, tone: "go" },
        { from: "keys", to: "store", label: { pt: "já pago", en: "already paid" }, tone: "back" },
        { from: "store", to: "app", label: { pt: "“pago”", en: "“paid”" }, tone: "ok" },
      ],
      nodes: { app: "ok", store: "ok", bank: "idle", keys: "ok" },
      notes: { keys: { pt: "resposta guardada", en: "saved reply" }, bank: { pt: "nem foi chamado", en: "not even called" } },
      metrics: { charges: { value: "1", tone: "ok" }, paid: { value: "R$ 200", tone: "ok" }, key: { value: { pt: "pago", en: "paid" }, tone: "ok" }, screen: { value: { pt: "pago", en: "paid" }, tone: "ok" } },
    },
    {
      short: { pt: "Juntas", en: "Together" },
      title: { pt: "20 cópias ao mesmo tempo: 1 cobrança", en: "20 copies at once: 1 charge" },
      body: {
        pt: "As 20 cópias tentam inserir a chave `7f3b`, e o banco de dados aceita só uma. Ela cobra; as outras 19 recebem `409` e tentam de novo depois. Consultar antes de inserir deixaria as 20 cobrarem.",
        en: "All 20 copies try to insert key `7f3b`, and the database accepts only one. It charges; the other 19 get `409` and retry later. Looking up before inserting would let all 20 charge.",
      },
      packets: [
        { from: "app", to: "store", label: { pt: "20 × pagar · 7f3b", en: "20 × pay · 7f3b" }, tone: "go" },
        { from: "store", to: "keys", label: { pt: "20 × reservar", en: "20 × claim" }, tone: "go" },
        { from: "keys", to: "store", label: { pt: "1 ganha", en: "1 wins" }, tone: "ok" },
        { from: "store", to: "bank", label: { pt: "cobrar 1 vez", en: "charge once" }, tone: "go" },
        { from: "store", to: "app", label: { pt: "19 × 409", en: "19 × 409" }, tone: "warn", parallel: true },
      ],
      nodes: { app: "active", store: "ok", bank: "ok", keys: "ok" },
      notes: { keys: { pt: "1 linha por chave", en: "1 row per key" }, app: { pt: "19 esperam", en: "19 wait" } },
      metrics: { charges: { value: "+1", tone: "ok" }, paid: { value: "+R$ 200", tone: "ok" }, key: { value: { pt: "7f3b reservada", en: "7f3b claimed" }, tone: "warn" }, screen: { value: { pt: "pagando…", en: "paying…" } } },
    },
    {
      short: { pt: "Resumo", en: "Recap" },
      title: { pt: "A proteção vai até o banco", en: "The protection goes all the way to the bank" },
      body: {
        pt: "Se a loja cai depois de cobrar e antes de gravar, quem assume chama o banco com a mesma chave `leo:7f3a`, e o banco não cobra de novo. Se o banco não aceita chaves, pergunte se a cobrança existe antes de repetir.",
        en: "If the store crashes after charging and before saving, whoever takes over calls the bank with the same key `leo:7f3a`, and the bank doesn’t charge again. If the bank has no keys, ask whether the charge exists before retrying.",
      },
      key: {
        pt: "Mesma chave até haver uma resposta clara. Chave nova só depois de um “sim” ou um “não”, nunca depois de silêncio.",
        en: "Same key until there is a clear answer. A new key only after a “yes” or a “no”, never after silence.",
      },
      packets: [
        { from: "store", to: "bank", label: { pt: "cobrar · leo:7f3a", en: "charge · leo:7f3a" }, tone: "go" },
        { from: "bank", to: "store", label: { pt: "já cobrado", en: "already charged" }, tone: "back" },
      ],
      nodes: { app: "ok", store: "ok", bank: "ok", keys: "ok" },
      notes: { bank: { pt: "chave do banco", en: "bank’s key" } },
      metrics: { charges: { value: "1", tone: "ok" }, paid: { value: "R$ 200", tone: "ok" }, key: { value: { pt: "pago", en: "paid" }, tone: "ok" }, screen: { value: { pt: "pago", en: "paid" }, tone: "ok" } },
    },
  ],
};
