import type { PlayerScript } from "./types";

// Pedido #1042 da Ana, contado passo a passo. Mesmo cenário do artigo em content/lessons/saga-pattern.*.html.
export const sagaPattern: PlayerScript = {
  width: 720,
  height: 405,
  nodes: [
    { id: "client", label: { pt: "Ana", en: "Ana" }, x: 70, y: 200, w: 100 },
    { id: "orch", label: { pt: "Saga “Criar pedido”", en: "“Create order” saga" }, x: 270, y: 200, w: 170 },
    { id: "orders", label: { pt: "Pedidos", en: "Orders" }, x: 520, y: 50, db: true },
    { id: "stock", label: { pt: "Estoque", en: "Inventory" }, x: 520, y: 150, db: true },
    { id: "payment", label: { pt: "Pagamento", en: "Payment" }, x: 520, y: 250, db: true },
    { id: "delivery", label: { pt: "Entrega", en: "Delivery" }, x: 520, y: 350, db: true },
  ],
  edges: [
    ["client", "orch"],
    ["orch", "orders"],
    ["orch", "stock"],
    ["orch", "payment"],
    ["orch", "delivery"],
  ],
  compact: {
    width: 380,
    height: 405,
    nodes: {
      client: { x: 90, y: 70, w: 110 },
      orch: { x: 90, y: 200, w: 150 },
      orders: { x: 290, y: 50, w: 140 },
      stock: { x: 290, y: 150, w: 140 },
      payment: { x: 290, y: 250, w: 140 },
      delivery: { x: 290, y: 350, w: 140 },
    },
  },
  metrics: [
    { id: "order", label: { pt: "Pedido #1042", en: "Order #1042" } },
    { id: "stock", label: { pt: "Estoque FONE-X", en: "FONE-X stock" } },
    { id: "wallet", label: { pt: "Saldo da Ana", en: "Ana’s balance" } },
    { id: "delivery", label: { pt: "Entrega", en: "Delivery" } },
  ],
  steps: [
    {
      short: { pt: "Comprar", en: "Buy" },
      title: { pt: "A Ana compra 2 fones de R$ 150", en: "Ana buys 2 headphones at R$ 150" },
      body: {
        pt: "O pedido #1042 chega ao orquestrador da saga. Cada serviço tem o próprio banco, então não existe um `BEGIN … COMMIT` que abrace os quatro.",
        en: "Order #1042 reaches the saga orchestrator. Each service has its own database, so there is no `BEGIN … COMMIT` that spans all four.",
      },
      packets: [{ from: "client", to: "orch", label: { pt: "comprar 2 fones", en: "buy 2 headphones" }, tone: "go" }],
      nodes: { client: "active", orch: "active" },
      metrics: {
        order: { value: "—" },
        stock: { value: "10" },
        wallet: { value: "R$ 120" },
        delivery: { value: "—" },
      },
    },
    {
      short: { pt: "T1 Pedido", en: "T1 Order" },
      title: { pt: "T1 · Pedidos cria o pedido #1042", en: "T1 · Orders creates order #1042" },
      body: {
        pt: "Uma transação local no banco de Pedidos: o pedido nasce `PENDENTE` e o `COMMIT` é definitivo. Esse passo é compensável: dá para anulá-lo depois com outra transação.",
        en: "A local transaction in the Orders database: the order is born `PENDING` and the `COMMIT` is final. This step is compensable: another transaction can cancel it later.",
      },
      packets: [
        { from: "orch", to: "orders", label: { pt: "criar pedido", en: "create order" }, tone: "go" },
        { from: "orders", to: "orch", label: { pt: "COMMIT ✓", en: "COMMIT ✓" }, tone: "ok" },
      ],
      nodes: { orch: "active", orders: "ok" },
      notes: { orders: { pt: "#1042 PENDENTE", en: "#1042 PENDING" } },
      metrics: {
        order: { value: { pt: "PENDENTE", en: "PENDING" }, tone: "warn" },
        stock: { value: "10" },
        wallet: { value: "R$ 120" },
        delivery: { value: "—" },
      },
    },
    {
      short: { pt: "T2 Estoque", en: "T2 Stock" },
      title: { pt: "T2 · Estoque reserva 2 fones", en: "T2 · Inventory reserves 2 headphones" },
      body: {
        pt: "Outra transação local, agora no banco do Estoque: `FONE-X` passa de 10 para 8. Também é compensável.",
        en: "Another local transaction, now in the Inventory database: `FONE-X` goes from 10 to 8. Also compensable.",
      },
      packets: [
        { from: "orch", to: "stock", label: { pt: "reservar 2", en: "reserve 2" }, tone: "go" },
        { from: "stock", to: "orch", label: { pt: "COMMIT ✓", en: "COMMIT ✓" }, tone: "ok" },
      ],
      nodes: { orch: "active", orders: "ok", stock: "ok" },
      notes: { orders: { pt: "#1042 PENDENTE", en: "#1042 PENDING" }, stock: { pt: "10 → 8", en: "10 → 8" } },
      metrics: {
        order: { value: { pt: "PENDENTE", en: "PENDING" }, tone: "warn" },
        stock: { value: "8", tone: "warn" },
        wallet: { value: "R$ 120" },
        delivery: { value: "—" },
      },
    },
    {
      short: { pt: "T3 Pagar", en: "T3 Pay" },
      title: { pt: "T3 · O pagamento é recusado", en: "T3 · The payment is declined" },
      body: {
        pt: "Cobrar R$ 300 de quem tem R$ 120 falha. Esse é o pivô, o ponto sem volta: se confirmasse, a saga iria até o fim. O `ROLLBACK` do Pagamento só desfaz o que o banco do Pagamento fez.",
        en: "Charging R$ 300 to someone with R$ 120 fails. This is the pivot, the point of no return: had it succeeded, the saga would run to the end. Payment’s `ROLLBACK` only undoes what Payment’s database did.",
      },
      packets: [
        { from: "orch", to: "payment", label: { pt: "cobrar R$ 300", en: "charge R$ 300" }, tone: "go" },
        { from: "payment", to: "orch", label: { pt: "RECUSADO ✗", en: "DECLINED ✗" }, tone: "fail" },
      ],
      nodes: { orch: "active", orders: "ok", stock: "ok", payment: "fail" },
      notes: {
        orders: { pt: "#1042 PENDENTE", en: "#1042 PENDING" },
        stock: { pt: "10 → 8", en: "10 → 8" },
        payment: { pt: "saldo R$ 120", en: "balance R$ 120" },
      },
      metrics: {
        order: { value: { pt: "PENDENTE", en: "PENDING" }, tone: "warn" },
        stock: { value: "8", tone: "warn" },
        wallet: { value: { pt: "R$ 120 · recusado", en: "R$ 120 · declined" }, tone: "fail" },
        delivery: { value: "—" },
      },
    },
    {
      short: { pt: "Preso", en: "Stuck" },
      title: { pt: "Sem saga, os bancos ficam discordando", en: "Without a saga, the databases disagree" },
      body: {
        pt: "Os `COMMIT`s de Pedidos e Estoque já são definitivos. A loja mostra 8 fones disponíveis sem que ninguém tenha comprado nada, e a Ana vê um pedido “em processamento” que nunca termina. Uma transação distribuída (2PC) travaria os quatro bancos; em microsserviços, normalmente não é opção.",
        en: "The `COMMIT`s in Orders and Inventory are already final. The store shows 8 headphones available although nobody bought anything, and Ana sees an order “processing” forever. A distributed transaction (2PC) would lock all four databases; with microservices it is usually not an option.",
      },
      nodes: { orders: "stuck", stock: "stuck", payment: "fail", delivery: "dim" },
      notes: {
        orders: { pt: "PENDENTE para sempre", en: "PENDING forever" },
        stock: { pt: "2 fones presos", en: "2 headphones stuck" },
        payment: { pt: "saldo R$ 120", en: "balance R$ 120" },
        delivery: { pt: "nunca chamada", en: "never called" },
      },
      metrics: {
        order: { value: { pt: "PENDENTE ∞", en: "PENDING ∞" }, tone: "fail" },
        stock: { value: { pt: "8 (2 presos)", en: "8 (2 stuck)" }, tone: "fail" },
        wallet: { value: "R$ 120" },
        delivery: { value: "—" },
      },
    },
    {
      short: { pt: "Compensar", en: "Compensate" },
      title: { pt: "A saga compensa, do último passo para o primeiro", en: "The saga compensates, last step first" },
      body: {
        pt: "Cada passo compensável tem uma transação de efeito oposto. O orquestrador recebeu “Recusado” e vai rodar C2 (liberar os fones) e depois C1 (cancelar o pedido).",
        en: "Each compensable step has a transaction with the opposite effect. The orchestrator got “Declined” and will run C2 (release the headphones) and then C1 (cancel the order).",
      },
      key: {
        pt: "Você não desfaz o passado com ROLLBACK: você escreve um novo fato que o anula.",
        en: "You don’t undo the past with ROLLBACK: you write a new fact that cancels it.",
      },
      nodes: { orch: "undo", orders: "stuck", stock: "stuck", payment: "fail", delivery: "dim" },
      notes: {
        orders: { pt: "C1 · cancelar", en: "C1 · cancel" },
        stock: { pt: "C2 · liberar", en: "C2 · release" },
      },
      metrics: {
        order: { value: { pt: "PENDENTE", en: "PENDING" }, tone: "warn" },
        stock: { value: "8", tone: "warn" },
        wallet: { value: "R$ 120" },
        delivery: { value: "—" },
      },
    },
    {
      short: { pt: "C2 Liberar", en: "C2 Release" },
      title: { pt: "C2 · Estoque libera os 2 fones", en: "C2 · Inventory releases the 2 headphones" },
      body: {
        pt: "A compensação é uma transação local nova, com `COMMIT` próprio: `FONE-X` volta de 8 para 10.",
        en: "The compensation is a new local transaction with its own `COMMIT`: `FONE-X` goes back from 8 to 10.",
      },
      packets: [
        { from: "orch", to: "stock", label: { pt: "C2 · liberar 2", en: "C2 · release 2" }, tone: "back" },
        { from: "stock", to: "orch", label: { pt: "COMMIT ✓", en: "COMMIT ✓" }, tone: "ok" },
      ],
      nodes: { orch: "undo", orders: "stuck", stock: "undo", payment: "fail", delivery: "dim" },
      notes: { orders: { pt: "C1 · cancelar", en: "C1 · cancel" }, stock: { pt: "8 → 10", en: "8 → 10" } },
      metrics: {
        order: { value: { pt: "PENDENTE", en: "PENDING" }, tone: "warn" },
        stock: { value: "10", tone: "ok" },
        wallet: { value: "R$ 120" },
        delivery: { value: "—" },
      },
    },
    {
      short: { pt: "C1 Cancelar", en: "C1 Cancel" },
      title: { pt: "C1 · Pedidos cancela o #1042", en: "C1 · Orders cancels #1042" },
      body: {
        pt: "O pedido não é apagado: ele passa a `CANCELADO`. O histórico continua contando o que aconteceu.",
        en: "The order is not deleted: it becomes `CANCELED`. The history still tells what happened.",
      },
      packets: [
        { from: "orch", to: "orders", label: { pt: "C1 · cancelar", en: "C1 · cancel" }, tone: "back" },
        { from: "orders", to: "orch", label: { pt: "COMMIT ✓", en: "COMMIT ✓" }, tone: "ok" },
      ],
      nodes: { orch: "undo", orders: "undo", stock: "undo", payment: "fail", delivery: "dim" },
      notes: { orders: { pt: "#1042 CANCELADO", en: "#1042 CANCELED" }, stock: { pt: "8 → 10", en: "8 → 10" } },
      metrics: {
        order: { value: { pt: "CANCELADO", en: "CANCELED" }, tone: "ok" },
        stock: { value: "10", tone: "ok" },
        wallet: { value: "R$ 120" },
        delivery: { value: "—" },
      },
    },
    {
      short: { pt: "Consistente", en: "Consistent" },
      title: { pt: "Consistência eventual", en: "Eventual consistency" },
      body: {
        pt: "Por um intervalo os bancos discordaram; a saga garante que esse intervalo termina. O estoque voltou a 10, o pedido está cancelado, a Ana é avisada e a Entrega nunca foi chamada.",
        en: "For a while the databases disagreed; the saga guarantees that the window closes. Stock is back at 10, the order is canceled, Ana is notified and Delivery was never called.",
      },
      packets: [{ from: "orch", to: "client", label: { pt: "pedido cancelado", en: "order canceled" }, tone: "back" }],
      nodes: { client: "active", orch: "ok", orders: "ok", stock: "ok", payment: "ok", delivery: "dim" },
      notes: {
        orders: { pt: "#1042 CANCELADO", en: "#1042 CANCELED" },
        stock: { pt: "10", en: "10" },
        payment: { pt: "nada cobrado", en: "nothing charged" },
      },
      metrics: {
        order: { value: { pt: "CANCELADO", en: "CANCELED" }, tone: "ok" },
        stock: { value: "10", tone: "ok" },
        wallet: { value: "R$ 120", tone: "ok" },
        delivery: { value: "—" },
      },
    },
    {
      short: { pt: "E se…", en: "What if…" },
      title: { pt: "E se o pagamento passasse?", en: "What if the payment went through?" },
      body: {
        pt: "Com R$ 500 de saldo, T3 confirma e a saga só anda para frente: T4 agenda a entrega, e o pedido é aprovado. Depois do pivô vêm só passos repetíveis (idempotentes, tentados de novo até dar certo). Por isso tudo o que é irreversível fica no pivô ou depois dele.",
        en: "With a balance of R$ 500, T3 commits and the saga only moves forward: T4 schedules delivery, and the order is approved. After the pivot come only retriable steps (idempotent, retried until they succeed). That is why anything irreversible goes in the pivot or after it.",
      },
      key: {
        pt: "Compensáveis antes do pivô, repetíveis depois. O pivô decide para que lado a saga anda.",
        en: "Compensable steps before the pivot, retriable ones after. The pivot decides which way the saga goes.",
      },
      packets: [
        { from: "orch", to: "payment", label: { pt: "cobrar R$ 300", en: "charge R$ 300" }, tone: "go" },
        { from: "payment", to: "orch", label: { pt: "COMMIT ✓", en: "COMMIT ✓" }, tone: "ok" },
        { from: "orch", to: "delivery", label: { pt: "agendar entrega", en: "schedule delivery" }, tone: "go" },
        { from: "delivery", to: "orch", label: { pt: "COMMIT ✓", en: "COMMIT ✓" }, tone: "ok" },
      ],
      nodes: { orch: "ok", orders: "ok", stock: "ok", payment: "ok", delivery: "ok" },
      notes: {
        orders: { pt: "T1 · compensável", en: "T1 · compensable" },
        stock: { pt: "T2 · compensável", en: "T2 · compensable" },
        payment: { pt: "T3 · pivô", en: "T3 · pivot" },
        delivery: { pt: "T4 · repetível", en: "T4 · retriable" },
      },
      metrics: {
        order: { value: { pt: "APROVADO", en: "APPROVED" }, tone: "ok" },
        stock: { value: "8" },
        wallet: { value: "R$ 200" },
        delivery: { value: { pt: "agendada", en: "scheduled" }, tone: "ok" },
      },
    },
  ],
};
