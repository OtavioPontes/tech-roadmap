import type { PlayerScript } from "./types";

// Checkout da PackPal e as cinco transportadoras, contado passo a passo.
// Mesmo cenário e números do artigo em content/lessons/goroutines.*.html.

const few = { value: { pt: "poucas", en: "a few" }, tone: "ok" } as const;
const slow = {
  time: { value: { pt: "1.300 ms", en: "1,300 ms" }, tone: "fail" },
  prices: { value: "5 / 5", tone: "ok" },
  calls: { value: "1", tone: "warn" },
  threads: { value: "—" },
} as const;
const askLabel = { pt: "quanto custa?", en: "how much?" };
const waiting = { pt: "esperando a rede", en: "waiting" };

export const goroutines: PlayerScript = {
  width: 720,
  height: 405,
  nodes: [
    { id: "server", label: { pt: "Servidor Go", en: "Go server" }, x: 120, y: 200, w: 150 },
    { id: "albatross", label: { pt: "Albatroz", en: "Albatross" }, x: 570, y: 28 },
    { id: "bison", label: { pt: "Bisão", en: "Bison" }, x: 570, y: 109 },
    { id: "cheetah", label: { pt: "Guepardo", en: "Cheetah" }, x: 570, y: 190 },
    { id: "donkey", label: { pt: "Burrico", en: "Donkey" }, x: 570, y: 271 },
    { id: "eagle", label: { pt: "Águia", en: "Eagle" }, x: 570, y: 352 },
  ],
  edges: [
    ["server", "albatross"],
    ["server", "bison"],
    ["server", "cheetah"],
    ["server", "donkey"],
    ["server", "eagle"],
  ],
  compact: {
    width: 380,
    height: 405,
    nodes: {
      server: { x: 76, y: 200, w: 120 },
      albatross: { x: 304, y: 28, w: 116 },
      bison: { x: 304, y: 109, w: 116 },
      cheetah: { x: 304, y: 190, w: 116 },
      donkey: { x: 304, y: 271, w: 116 },
      eagle: { x: 304, y: 352, w: 116 },
    },
  },
  metrics: [
    { id: "time", label: { pt: "Tempo", en: "Time" } },
    { id: "prices", label: { pt: "Preços", en: "Prices" } },
    { id: "calls", label: { pt: "Chamadas juntas", en: "Calls at once" } },
    { id: "threads", label: { pt: "Threads, 2 mil/s", en: "Threads at 2,000/s" } },
  ],
  steps: [
    {
      short: { pt: "Checkout", en: "Checkout" },
      title: { pt: "O checkout pergunta o preço da entrega", en: "The checkout asks for the delivery price" },
      body: {
        pt: "O servidor da PackPal consulta cinco transportadoras, uma depois da outra. A Albatroz é a primeira e responde em 200 ms.",
        en: "PackPal’s server asks five carriers, one after the other. Albatross is first and answers in 200 ms.",
      },
      packets: [
        { from: "server", to: "albatross", label: askLabel, tone: "go" },
        { from: "albatross", to: "server", label: { pt: "R$ 18,90", en: "$18.90" }, tone: "back" },
      ],
      nodes: { server: "active", albatross: "ok" },
      notes: { albatross: { pt: "200 ms", en: "200 ms" } },
      metrics: {
        time: { value: "200 ms" },
        prices: { value: "1 / 5" },
        calls: { value: "1" },
        threads: { value: "—" },
      },
    },
    {
      short: { pt: "Soma", en: "Sum" },
      title: { pt: "O cliente espera a soma das cinco", en: "The shopper waits for the sum of all five" },
      body: {
        pt: "Cada transportadora só recebe a pergunta depois que a anterior responde: 200 + 300 + 150 + 400 + 250 = 1.300 ms.",
        en: "Each carrier only gets the question after the previous one answers: 200 + 300 + 150 + 400 + 250 = 1,300 ms.",
      },
      packets: [
        { from: "bison", to: "server", label: { pt: "R$ 14,50", en: "$14.50" }, tone: "back" },
        { from: "cheetah", to: "server", label: { pt: "R$ 29,90", en: "$29.90" }, tone: "back" },
        { from: "donkey", to: "server", label: { pt: "R$ 9,90", en: "$9.90" }, tone: "back" },
        { from: "eagle", to: "server", label: { pt: "R$ 21,00", en: "$21.00" }, tone: "back" },
      ],
      nodes: { server: "stuck", albatross: "ok", bison: "ok", cheetah: "ok", donkey: "ok", eagle: "ok" },
      notes: {
        albatross: { pt: "200 ms", en: "200 ms" },
        bison: { pt: "+300 ms", en: "+300 ms" },
        cheetah: { pt: "+150 ms", en: "+150 ms" },
        donkey: { pt: "+400 ms", en: "+400 ms" },
        eagle: { pt: "+250 ms", en: "+250 ms" },
      },
      metrics: slow,
    },
    {
      short: { pt: "Parado", en: "Idle" },
      title: { pt: "O código fica parado enquanto a rede trabalha", en: "The code stands still while the network works" },
      body: {
        pt: "Uma chamada de função só passa para a próxima linha quando retorna. Durante 1.300 ms o servidor não calcula quase nada: ele só espera.",
        en: "A function call only moves on to the next line when it returns. For 1,300 ms the server computes almost nothing: it just waits.",
      },
      nodes: { server: "stuck" },
      notes: {
        server: { pt: "só esperando", en: "just waiting" },
        albatross: { pt: "começa em 0 ms", en: "starts at 0 ms" },
        bison: { pt: "começa em 200", en: "starts at 200" },
        cheetah: { pt: "começa em 500", en: "starts at 500" },
        donkey: { pt: "começa em 650", en: "starts at 650" },
        eagle: { pt: "começa em 1.050", en: "starts at 1,050" },
      },
      metrics: slow,
    },
    {
      short: { pt: "Threads", en: "Threads" },
      title: { pt: "Uma thread por chamada resolve, mas custa caro", en: "One thread per call works, but it is expensive" },
      body: {
        pt: "Com uma thread do sistema para cada chamada, todas esperam juntas. Só que, com 2.000 checkouts por segundo, seriam 2.600 threads esperando a qualquer momento, cada uma com 8 MB reservados para a pilha.",
        en: "With one operating system thread per call, they all wait together. But at 2,000 checkouts per second, 2,600 threads would be waiting at any moment, each with 8 MB reserved for its stack.",
      },
      nodes: { server: "fail", albatross: "active", bison: "active", cheetah: "active", donkey: "active", eagle: "active" },
      notes: {
        server: { pt: "2.600 threads", en: "2,600 threads" },
        albatross: { pt: "1 thread", en: "1 thread" },
        bison: { pt: "1 thread", en: "1 thread" },
        cheetah: { pt: "1 thread", en: "1 thread" },
        donkey: { pt: "1 thread", en: "1 thread" },
        eagle: { pt: "1 thread", en: "1 thread" },
      },
      metrics: {
        time: { value: "400 ms", tone: "ok" },
        prices: { value: "5 / 5", tone: "ok" },
        calls: { value: "5", tone: "ok" },
        threads: { value: { pt: "2.600", en: "2,600" }, tone: "fail" },
      },
    },
    {
      short: { pt: "Nome", en: "Name" },
      title: { pt: "Goroutine: espera como uma thread, custa muito menos", en: "Goroutine: waits like a thread, costs much less" },
      body: {
        pt: "Uma goroutine é uma função que roda ao mesmo tempo que o resto do programa, gerenciada pelo Go. Ela começa com uma pilha de só 2 KB, e basta escrever `go` antes da chamada.",
        en: "A goroutine is a function that runs at the same time as the rest of the program, managed by Go. It begins with a stack of only 2 KB, and all it takes is writing `go` before the call.",
      },
      key: {
        pt: "Quando uma goroutine espera a rede, a thread dela vai executar outra goroutine.",
        en: "When a goroutine waits for the network, its thread goes off to run another goroutine.",
      },
      nodes: { server: "active" },
      notes: { server: { pt: "2 KB cada", en: "2 KB each" } },
      metrics: {
        time: { value: "—" },
        prices: { value: "0 / 5" },
        calls: { value: "—" },
        threads: few,
      },
    },
    {
      short: { pt: "Juntas", en: "Together" },
      title: { pt: "Uma goroutine por transportadora", en: "One goroutine per carrier" },
      body: {
        pt: "Cada `wg.Go` inicia uma goroutine. As cinco perguntas saem juntas, e as cinco goroutines esperam a resposta sem prender nenhuma thread.",
        en: "Each `wg.Go` starts a goroutine. The five questions leave together, and the five goroutines wait for their answers without holding a thread.",
      },
      packets: [
        { from: "server", to: "albatross", label: askLabel, tone: "go" },
        { from: "server", to: "bison", label: askLabel, tone: "go", parallel: true },
        { from: "server", to: "cheetah", label: askLabel, tone: "go", parallel: true },
        { from: "server", to: "donkey", label: askLabel, tone: "go", parallel: true },
        { from: "server", to: "eagle", label: askLabel, tone: "go", parallel: true },
      ],
      nodes: { server: "active", albatross: "active", bison: "active", cheetah: "active", donkey: "active", eagle: "active" },
      notes: {
        server: { pt: "threads livres", en: "threads are free" },
        albatross: waiting,
        bison: waiting,
        cheetah: waiting,
        donkey: waiting,
        eagle: waiting,
      },
      metrics: {
        time: { value: "0 ms" },
        prices: { value: "0 / 5" },
        calls: { value: "5", tone: "ok" },
        threads: few,
      },
    },
    {
      short: { pt: "400 ms", en: "400 ms" },
      title: { pt: "O cliente só espera a mais lenta", en: "The shopper only waits for the slowest" },
      body: {
        pt: "As respostas chegam por ordem de velocidade, e cada uma acorda a própria goroutine. O `wg.Wait()` libera o checkout quando a última, a Burrico, termina.",
        en: "Answers arrive in order of speed, and each one wakes its own goroutine. `wg.Wait()` releases the checkout when the last one, Donkey, finishes.",
      },
      packets: [
        { from: "cheetah", to: "server", label: { pt: "150 ms", en: "150 ms" }, tone: "ok" },
        { from: "albatross", to: "server", label: { pt: "200 ms", en: "200 ms" }, tone: "ok" },
        { from: "eagle", to: "server", label: { pt: "250 ms", en: "250 ms" }, tone: "ok" },
        { from: "bison", to: "server", label: { pt: "300 ms", en: "300 ms" }, tone: "ok" },
        { from: "donkey", to: "server", label: { pt: "400 ms", en: "400 ms" }, tone: "ok" },
      ],
      nodes: { server: "ok", albatross: "ok", bison: "ok", cheetah: "ok", donkey: "ok", eagle: "ok" },
      notes: {
        albatross: { pt: "R$ 18,90", en: "$18.90" },
        bison: { pt: "R$ 14,50", en: "$14.50" },
        cheetah: { pt: "R$ 29,90", en: "$29.90" },
        donkey: { pt: "R$ 9,90", en: "$9.90" },
        eagle: { pt: "R$ 21,00", en: "$21.00" },
      },
      metrics: {
        time: { value: "400 ms", tone: "ok" },
        prices: { value: "5 / 5", tone: "ok" },
        calls: { value: "5", tone: "ok" },
        threads: few,
      },
    },
    {
      short: { pt: "Vazou", en: "Leak" },
      title: { pt: "A resposta atrasada prende uma goroutine", en: "The late answer traps a goroutine" },
      body: {
        pt: "A PackPal passa a desistir da Burrico em 350 ms. Aos 400 ms o preço chega, mas ninguém mais escuta o canal, e a goroutine espera para sempre. Com `make(chan int, 1)`, o preço tem onde ficar e ela termina.",
        en: "PackPal now gives up on Donkey after 350 ms. At 400 ms the price arrives, but nobody is listening on the channel anymore, and the goroutine waits forever. With `make(chan int, 1)`, the price has somewhere to go and it ends.",
      },
      packets: [{ from: "donkey", to: "server", label: { pt: "tarde demais", en: "too late" }, tone: "fail" }],
      nodes: { server: "stuck", albatross: "ok", bison: "ok", cheetah: "ok", donkey: "fail", eagle: "ok" },
      notes: {
        server: { pt: "1 goroutine presa", en: "1 goroutine stuck" },
        donkey: { pt: "400 ms > 350 ms", en: "400 ms > 350 ms" },
      },
      metrics: {
        time: { value: "350 ms", tone: "ok" },
        prices: { value: "4 / 5", tone: "warn" },
        calls: { value: "5", tone: "ok" },
        threads: few,
      },
    },
    {
      short: { pt: "Resumo", en: "Recap" },
      title: { pt: "De 1.300 ms para 350 ms", en: "From 1,300 ms to 350 ms" },
      body: {
        pt: "Uma goroutine por chamada, um prazo para todas e um `WaitGroup` para esperar. Quando o prazo acaba, o `context` cancela a chamada à Burrico, e a goroutine dela termina.",
        en: "One goroutine per call, one deadline for all of them and a `WaitGroup` to wait. When time runs out, the `context` cancels the call to Donkey, and its goroutine ends.",
      },
      key: {
        pt: "Antes de iniciar uma goroutine, saiba o que faz ela terminar.",
        en: "Before starting a goroutine, know what makes it end.",
      },
      packets: [{ from: "server", to: "donkey", label: { pt: "cancela", en: "cancel" }, tone: "back" }],
      nodes: { server: "ok", albatross: "ok", bison: "ok", cheetah: "ok", donkey: "undo", eagle: "ok" },
      notes: {
        server: { pt: "nada preso", en: "nothing stuck" },
        donkey: { pt: "sem preço", en: "no price" },
      },
      metrics: {
        time: { value: "350 ms", tone: "ok" },
        prices: { value: "4 / 5", tone: "warn" },
        calls: { value: "5", tone: "ok" },
        threads: few,
      },
    },
  ],
};
