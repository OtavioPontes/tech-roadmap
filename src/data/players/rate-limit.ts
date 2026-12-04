import type { PlayerScript } from "./types";

// ClimaAPI e o loop do script da Loja Rex, contados passo a passo.
// Mesmo cenário e números do artigo em content/lessons/rate-limit.*.html.

const noLimiter = { pt: "ainda não existe", en: "doesn’t exist yet" };
const jammed = {
  api: { value: "572 req/s", tone: "fail" },
  queue: { value: { pt: "crescendo", en: "growing" }, tone: "fail" },
  latency: { value: "timeout", tone: "fail" },
  bucket: { value: "—" },
} as const;
const healthy = {
  api: { value: "75 req/s", tone: "ok" },
  queue: { value: "0", tone: "ok" },
  latency: { value: "~ms", tone: "ok" },
} as const;

export const rateLimit: PlayerScript = {
  width: 720,
  height: 405,
  nodes: [
    { id: "app", label: { pt: "App do celular", en: "Mobile app" }, x: 80, y: 70, w: 130 },
    { id: "site", label: { pt: "Site", en: "Website" }, x: 80, y: 200, w: 130 },
    { id: "rex", label: { pt: "Script da Rex", en: "Rex’s script" }, x: 80, y: 330, w: 130 },
    { id: "limiter", label: { pt: "Rate limiter", en: "Rate limiter" }, x: 320, y: 200, w: 150 },
    { id: "api", label: { pt: "ClimaAPI", en: "WeatherAPI" }, x: 520, y: 200, w: 130 },
    { id: "db", label: { pt: "Banco", en: "Database" }, x: 660, y: 200, w: 90 },
  ],
  edges: [
    ["app", "limiter"],
    ["site", "limiter"],
    ["rex", "limiter"],
    ["limiter", "api"],
    ["api", "db"],
  ],
  compact: {
    width: 380,
    height: 405,
    nodes: {
      app: { x: 66, y: 40, w: 116 },
      site: { x: 190, y: 40, w: 116 },
      rex: { x: 314, y: 40, w: 116 },
      limiter: { x: 190, y: 170, w: 160 },
      api: { x: 190, y: 280, w: 140 },
      db: { x: 190, y: 375, w: 110 },
    },
  },
  metrics: [
    { id: "api", label: { pt: "Chegam na API", en: "Reaching the API" } },
    { id: "queue", label: { pt: "Fila na API", en: "API queue" } },
    { id: "latency", label: { pt: "Resposta do app", en: "App response" } },
    { id: "bucket", label: { pt: "Balde key_rex", en: "key_rex bucket" } },
  ],
  steps: [
    {
      short: { pt: "Normal", en: "Normal" },
      title: { pt: "Três clientes, 72 req/s", en: "Three clients, 72 req/s" },
      body: {
        pt: "A ClimaAPI responde `GET /previsao` e aguenta cerca de 200 req/s. App, site e o script da Loja Rex somam 72 req/s, e todo mundo recebe resposta em milissegundos.",
        en: "WeatherAPI answers `GET /forecast` and handles about 200 req/s. The app, the website and Rex Store’s script add up to 72 req/s, and everyone gets answers in milliseconds.",
      },
      packets: [
        { from: "app", to: "limiter", label: { pt: "40 req/s", en: "40 req/s" }, tone: "go" },
        { from: "site", to: "limiter", label: { pt: "30 req/s", en: "30 req/s" }, tone: "go", parallel: true },
        { from: "rex", to: "limiter", label: { pt: "2 req/s", en: "2 req/s" }, tone: "go", parallel: true },
        { from: "limiter", to: "api", label: { pt: "72 req/s", en: "72 req/s" }, tone: "go" },
        { from: "api", to: "db", label: { pt: "consulta", en: "query" }, tone: "ok" },
      ],
      nodes: { app: "ok", site: "ok", rex: "ok", limiter: "dim", api: "ok", db: "ok" },
      notes: { limiter: noLimiter, api: { pt: "72 de 200", en: "72 of 200" } },
      metrics: {
        api: { value: "72 req/s" },
        queue: { value: "0" },
        latency: { value: "~ms" },
        bucket: { value: "—" },
      },
    },
    {
      short: { pt: "Bug", en: "Bug" },
      title: { pt: "Um bug põe o script da Rex em loop", en: "A bug puts Rex’s script in a loop" },
      body: {
        pt: "A versão nova do script repete na hora toda resposta com erro. Ele passa a mandar 500 req/s. Agora chegam 572 req/s numa API que atende 200: sobram 372 por segundo na fila.",
        en: "The new version of the script retries every error response immediately. It starts sending 500 req/s. Now 572 req/s arrive at an API that serves 200: 372 pile up in the queue every second.",
      },
      packets: [
        { from: "rex", to: "limiter", label: { pt: "500 req/s", en: "500 req/s" }, tone: "fail" },
        { from: "app", to: "limiter", label: { pt: "40 req/s", en: "40 req/s" }, tone: "go", parallel: true },
        { from: "site", to: "limiter", label: { pt: "30 req/s", en: "30 req/s" }, tone: "go", parallel: true },
        { from: "limiter", to: "api", label: { pt: "572 req/s", en: "572 req/s" }, tone: "fail" },
      ],
      nodes: { rex: "fail", limiter: "dim", api: "stuck" },
      notes: {
        rex: { pt: "retry em loop", en: "retry loop" },
        limiter: noLimiter,
        api: { pt: "572 chegam / 200 saem", en: "572 in / 200 out" },
      },
      metrics: {
        api: { value: "572 req/s", tone: "fail" },
        queue: { value: "+372/s", tone: "fail" },
        latency: { value: { pt: "lenta", en: "slow" }, tone: "warn" },
        bucket: { value: "—" },
      },
    },
    {
      short: { pt: "Timeout", en: "Timeout" },
      title: { pt: "App e site ficam sem previsão", en: "The app and website get no forecast" },
      body: {
        pt: "As requisições do app e do site esperam atrás das da Rex, passam do tempo limite e falham. Os timeouts fazem o script da Rex repetir ainda mais, e a situação piora sozinha.",
        en: "The app’s and website’s requests wait behind Rex’s, hit their timeout and fail. The timeouts make Rex’s script retry even more, and things get worse on their own.",
      },
      packets: [
        { from: "api", to: "limiter", label: { pt: "timeout", en: "timeout" }, tone: "fail" },
        { from: "limiter", to: "app", label: { pt: "timeout", en: "timeout" }, tone: "fail" },
        { from: "limiter", to: "site", label: { pt: "timeout", en: "timeout" }, tone: "fail", parallel: true },
        { from: "limiter", to: "rex", label: { pt: "timeout → repete", en: "timeout → retry" }, tone: "fail", parallel: true },
      ],
      nodes: { app: "fail", site: "fail", rex: "fail", limiter: "dim", api: "stuck" },
      notes: {
        app: { pt: "sem resposta", en: "no answer" },
        site: { pt: "sem resposta", en: "no answer" },
        rex: { pt: "repete ainda mais", en: "retries even more" },
        limiter: noLimiter,
        api: { pt: "fila cheia", en: "queue full" },
      },
      metrics: jammed,
    },
    {
      short: { pt: "Sem cota", en: "No quota" },
      title: { pt: "A capacidade é de todos, mas ninguém tem cota", en: "The capacity is shared, but nobody has a quota" },
      body: {
        pt: "O servidor atende pela ordem de chegada, sem saber de quem é cada requisição: as 500 da Rex valem o mesmo que as 40 do app. Faltam duas coisas: identificar o cliente (`key_app`, `key_site`, `key_rex`) e dar uma cota a cada um.",
        en: "The server serves requests in order of arrival, without knowing who sent each one: Rex’s 500 count the same as the app’s 40. Two things are missing: identifying the client (`key_app`, `key_site`, `key_rex`) and giving each one a quota.",
      },
      nodes: { app: "fail", site: "fail", rex: "fail", limiter: "dim", api: "stuck" },
      notes: {
        app: { pt: "key_app", en: "key_app" },
        site: { pt: "key_site", en: "key_site" },
        rex: { pt: "key_rex", en: "key_rex" },
        limiter: noLimiter,
        api: { pt: "1º a chegar, 1º atendido", en: "first come, first served" },
      },
      metrics: jammed,
    },
    {
      short: { pt: "Nome", en: "Name" },
      title: { pt: "Rate limiting: uma cota por chave", en: "Rate limiting: one quota per key" },
      body: {
        pt: "Rate limiting é controlar quantas requisições cada cliente pode fazer num intervalo de tempo e recusar as que passarem disso. A recusa tem status próprio: `429 Too Many Requests` (RFC 6585), que pode trazer um `Retry-After`.",
        en: "Rate limiting is controlling how many requests each client may make in a time interval and rejecting the ones above that. The rejection has its own status: `429 Too Many Requests` (RFC 6585), which may carry a `Retry-After`.",
      },
      key: {
        pt: "Quem passa da cota leva um 429 rápido e barato, e a capacidade que sobra continua disponível para os outros.",
        en: "Whoever goes over the quota gets a fast, cheap 429, and the remaining capacity stays available to everyone else.",
      },
      nodes: { app: "fail", site: "fail", rex: "fail", limiter: "active", api: "stuck" },
      notes: {
        app: { pt: "key_app", en: "key_app" },
        site: { pt: "key_site", en: "key_site" },
        rex: { pt: "key_rex", en: "key_rex" },
        limiter: { pt: "cota por chave", en: "quota per key" },
        api: { pt: "fila cheia", en: "queue full" },
      },
      metrics: jammed,
    },
    {
      short: { pt: "Balde", en: "Bucket" },
      title: { pt: "Um token bucket por chave de API", en: "One token bucket per API key" },
      body: {
        pt: "Cada chave ganha um balde com folga sobre o uso normal dela. O da Rex guarda `b = 10` tokens e recebe `r = 5` por segundo (os que chegam com o balde cheio são descartados). Cada requisição gasta 1 token; com o balde vazio, a resposta é 429.",
        en: "Each key gets a bucket with some room above its normal usage. Rex’s holds `b = 10` tokens and gains `r = 5` per second (tokens that arrive when it is full are dropped). Each request spends 1 token; with an empty bucket, the answer is 429.",
      },
      nodes: { app: "fail", site: "fail", rex: "fail", limiter: "active", api: "stuck" },
      notes: {
        app: { pt: "60/s", en: "60/s" },
        site: { pt: "45/s", en: "45/s" },
        rex: { pt: "5/s", en: "5/s" },
        limiter: { pt: "um balde por chave", en: "one bucket per key" },
        api: { pt: "fila cheia", en: "queue full" },
      },
      metrics: { ...jammed, bucket: { value: "10 / 10", tone: "ok" } },
    },
    {
      short: { pt: "t = 0 s", en: "t = 0 s" },
      title: { pt: "t = 0 s: a rajada de 10 passa, 490 levam 429", en: "t = 0 s: a burst of 10 goes through, 490 get 429" },
      body: {
        pt: "O balde da Rex estava cheio, então as 10 primeiras requisições passam de uma vez. As outras 490 daquele segundo recebem 429 na hora, sem chegar à API nem ao banco.",
        en: "Rex’s bucket was full, so the first 10 requests go through at once. The other 490 in that second get 429 right away, without reaching the API or the database.",
      },
      packets: [
        { from: "rex", to: "limiter", label: { pt: "500 req", en: "500 req" }, tone: "fail" },
        { from: "limiter", to: "api", label: { pt: "10 passam", en: "10 pass" }, tone: "ok" },
        { from: "limiter", to: "rex", label: { pt: "490 × 429", en: "490 × 429" }, tone: "fail", parallel: true },
      ],
      nodes: { app: "active", site: "active", rex: "fail", limiter: "active", api: "active" },
      notes: {
        rex: { pt: "490 × 429", en: "490 × 429" },
        limiter: { pt: "balde key_rex vazio", en: "key_rex bucket empty" },
        api: { pt: "fila esvaziando", en: "queue draining" },
      },
      metrics: {
        api: { value: "80 req/s", tone: "warn" },
        queue: { value: { pt: "esvaziando", en: "draining" }, tone: "warn" },
        latency: { value: { pt: "voltando", en: "recovering" }, tone: "warn" },
        bucket: { value: "0 / 10", tone: "fail" },
      },
    },
    {
      short: { pt: "t ≥ 1 s", en: "t ≥ 1 s" },
      title: { pt: "Daí em diante: 5 por segundo", en: "From then on: 5 per second" },
      body: {
        pt: "A cada segundo entram 5 tokens, então 5 requisições da Rex passam e 495 levam 429. A API recebe 40 + 30 + 5 = 75 req/s, bem abaixo das 200 que aguenta.",
        en: "Every second 5 tokens come in, so 5 of Rex’s requests go through and 495 get 429. The API receives 40 + 30 + 5 = 75 req/s, well below the 200 it can handle.",
      },
      packets: [
        { from: "rex", to: "limiter", label: { pt: "500 req/s", en: "500 req/s" }, tone: "fail" },
        { from: "app", to: "limiter", label: { pt: "40 req/s", en: "40 req/s" }, tone: "go", parallel: true },
        { from: "site", to: "limiter", label: { pt: "30 req/s", en: "30 req/s" }, tone: "go", parallel: true },
        { from: "limiter", to: "api", label: { pt: "75 req/s", en: "75 req/s" }, tone: "ok" },
        { from: "limiter", to: "rex", label: { pt: "495 × 429", en: "495 × 429" }, tone: "fail", parallel: true },
        { from: "api", to: "db", label: { pt: "consulta", en: "query" }, tone: "ok" },
      ],
      nodes: { app: "ok", site: "ok", rex: "fail", limiter: "ok", api: "ok", db: "ok" },
      notes: {
        app: { pt: "40 passam", en: "40 pass" },
        site: { pt: "30 passam", en: "30 pass" },
        rex: { pt: "5 de 500 passam", en: "5 of 500 pass" },
        limiter: { pt: "key_rex: +5 tokens/s", en: "key_rex: +5 tokens/s" },
        api: { pt: "75 de 200", en: "75 of 200" },
      },
      metrics: { ...healthy, bucket: { value: { pt: "+5/s, gastos na hora", en: "+5/s, spent at once" }, tone: "warn" } },
    },
    {
      short: { pt: "Resumo", en: "Recap" },
      title: { pt: "App e site nem percebem", en: "The app and website don’t even notice" },
      body: {
        pt: "As 495 recusas por segundo custam pouco: o limiter consulta um contador e responde. O `Retry-After: 1` diz à Rex quanto esperar. Com vários servidores, os baldes ficam num armazenamento compartilhado (a Stripe usa Redis), e se ele cair o limiter falha aberto.",
        en: "The 495 rejections per second are cheap: the limiter checks a counter and answers. `Retry-After: 1` tells Rex how long to wait. With several servers, the buckets live in shared storage (Stripe uses Redis), and if it goes down the limiter fails open.",
      },
      key: {
        pt: "Rate limiting é por cliente: protege os outros de um só. Sobrecarga geral, de todo mundo, é outro problema (load shedding).",
        en: "Rate limiting is per client: it protects everyone else from one. Overall overload from everyone is a different problem (load shedding).",
      },
      packets: [
        { from: "limiter", to: "rex", label: { pt: "429 · Retry-After: 1", en: "429 · Retry-After: 1" }, tone: "back" },
      ],
      nodes: { app: "ok", site: "ok", rex: "undo", limiter: "ok", api: "ok", db: "ok" },
      notes: {
        app: { pt: "~ms", en: "~ms" },
        site: { pt: "~ms", en: "~ms" },
        rex: { pt: "espera 1 s", en: "waits 1 s" },
        limiter: { pt: "balde por chave", en: "bucket per key" },
        api: { pt: "75 de 200", en: "75 of 200" },
      },
      metrics: { ...healthy, bucket: { value: { pt: "429 · espera 1 s", en: "429 · wait 1 s" }, tone: "back" } },
    },
  ],
};
