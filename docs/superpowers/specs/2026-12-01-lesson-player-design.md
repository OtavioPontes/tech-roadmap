# Player de lição interativo — design

## Por quê
Sites como designed-to-scale e kubernetes-visual ensinam com um diagrama animado que você avança passo a passo. A ideia é trazer essa experiência para as lições do site sem perder os artigos longos que já existem (PT/EN).

## Objetivos
- Um componente reutilizável que toca um "roteiro" de passos sobre um diagrama SVG.
- Primeira lição: Saga Pattern (pedido #1042 da Ana), no topo da página; o artigo continua abaixo.
- Bilíngue (pt/en), no mesmo padrão `{ pt, en }` de `src/data/lessons.ts`.

## Não-objetivos
- Não reescrever nem cortar o artigo existente.
- Não converter rate-limit agora (o player deve servir para ela depois).
- Sem biblioteca nova (nada de framer-motion, d3 etc.).

## Anti-objetivos
- Não copiar o visual das referências (isométrico, layout idêntico): o player usa a identidade escura e plana do site.
- Não quebrar leitura sem JS nem quem prefere menos movimento.

## Abordagens consideradas
- **A. Player no topo + artigo embaixo** — escolhida. Mantém a profundidade do artigo, adiciona o "gancho" interativo, reaproveitável.
- B. Player como a lição inteira — mais impacto, mas exige reescrever e condensar o conteúdo nas duas línguas.
- C. Cada figura vira um mini-player — discreto, mas perde a sensação de seguir o pedido de ponta a ponta.

## Design
**Dados** — `src/data/players/<slug>.ts` exporta um `PlayerScript`:
- `nodes`: caixas do diagrama (id, rótulo pt/en, posição x/y no viewBox).
- `edges`: ligações fixas entre nós.
- `metrics`: faixa de "estado dos bancos" acima do diagrama (ex.: Pedido, Estoque, Saldo, Entrega).
- `steps[]`: título e texto curto (pt/en); estado de cada nó (`idle | active | ok | fail | undo`); pacotes animados (de → para, rótulo, cor ida/volta/erro); valores da faixa de métricas; opcional "ideia-chave".

**Componente** — `src/components/lesson-player/` (client component):
- Desktop: diagrama à esquerda, painel de narração à direita; celular: empilhado.
- Barra de passos numerados clicáveis; botões Voltar / Próximo; Repetir passo.
- Teclado: ← → passo, R repete, Espaço pausa/retoma a animação. Só age quando o player está visível na tela e o foco não está num campo de texto.
- Animação: SVG + transições CSS (pacote percorre a aresta, nós mudam de cor). `prefers-reduced-motion`: sem deslocamento, só troca de estado.
- Cores: paleta de `globals.css` (azul = ida, areia/âmbar = volta/compensação, vermelho = erro, verde = ok, roxo = termos).

**Integração** — `src/views/lesson.tsx` renderiza o player acima do artigo quando existe roteiro para o slug. A lista de lições ganha um selo "interativo".

**Roteiro da saga (10 passos)** — nós: Cliente, Orquestrador "Criar pedido", Pedidos, Estoque, Pagamento, Entrega.
1. Ana compra 2 fones de R$ 150 (Cliente → Orquestrador).
2. T1 · Pedidos cria #1042 PENDENTE — COMMIT ✓.
3. T2 · Estoque reserva 2 fones (10 → 8) — COMMIT ✓.
4. T3 · Pagamento tenta cobrar R$ 300 com saldo R$ 120 — RECUSADO ✗ (pivô).
5. Sem saga: pedido PENDENTE para sempre, 2 fones presos; não há ROLLBACK que abrace quatro bancos.
6. O orquestrador recebe "Recusado" e decide compensar, do último passo para o primeiro.
7. C2 · Estoque libera os 2 fones (8 → 10).
8. C1 · Pedidos → CANCELADO.
9. Consistência eventual: os bancos voltam a concordar; Entrega nunca foi chamada.
10. Recapitulação: compensável (T1, T2), pivô (T3), repetível (T4) — e o caminho feliz, se o pagamento passasse.

## Deixado para quem constrói
Posições exatas no viewBox, durações das animações, texto final de cada passo (fiel ao artigo), estilo dos controles dentro do padrão de `src/components/ui.tsx`.
