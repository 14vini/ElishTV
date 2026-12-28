# Workflow

Workflow enxuto de alta qualidade. Sem cerimônia, sem sub-agent por hábito.

PRODUTO: Eilish TV+ — catálogo/streaming visual de Billie Eilish (MVP: Home, Eras, Tours, Search, Film Detail, Player + API para reuso no app SwiftUI nativo) | Next.js 16 App Router, React 19, TS 5 strict, Tailwind 4, next/font/google, lucide-react | restrições: tema escuro padrão com modo claro alternável, sem libs UI externas, rotas/contrato estáveis para SwiftUI | referências visuais: `screens/` (5 screens Stitch desktop: Home, Eras, Search, Film Detail, Player; 5 mobile para o iOS).

## Início (sempre)
1. `git status --short` → preserve trabalho sujo.
2. Leia `AGENTS.md` (se existir) + só 1 doc relevante. Nunca leia caches/build nem arquivos gerados grandes por inteiro; use grep/script direcionado.
3. Se faltar decisão estrutural (stack, modelo, auth), pergunte antes de codar.
4. Docs canônicos fora de src/: `AGENTS.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `DOMAIN.md`, `WORKFLOW.md`. Atualize o único doc afetado no mesmo commit que mudar o código.

## Decisão de execução (use a menor que servir)
- Direto (padrão): 1–3 arquivos, copy, bug localizado, tarefa mecânica (download/script/format) → execute sem contrato e sem sub-agent.
- Contrato curto: 4+ arquivos ou nova regra → `objective / scope / invariants / acceptance` em 4 linhas, 1 dono.
- Sub-agents SÓ se: ≥3 módulos independentes, escopos exclusivos, implementação não-trivial e paralelismo economizar tempo real. Nunca delegue trabalho determinístico. Cada prompt aponta arquivos exatos, sem reescrever docs.
- Reviewer independente: no máximo 1 rodada, só após build+visual QA, somente leitura, cita `arquivo:linha`, classifica `blocking` vs `suggestion`. Vague "done" não conta.

## Invariantes de código
Preserve funcionalidade; sem rewrites sem justificativa; reuse abstrações; sem deps novas sem ok; sem over-engineering.
Design system centralizado: tokens claros/escuros, tema escuro como padrão em toda tela com alternância para modo claro, animações respeitando reduzir movimento, cabeçalho padrão do IDE e Preview/Story em toda UI.

## Validação (ordem de maior ROI)
`./scripts/verify.sh hygiene` → `all` (build + testes) → `visual` claro+escuro e INSPECIONE as imagens → reviewer só se necessário.
Build ≠ aparência: contraste, clip e artefato de render só aparecem na captura.
Build ≠ comportamento: carrossel, scroll, capítulos e tema só contam como prontos após teste real no navegador/simulador (screenshot, log ou CDP).
Retry cap: 2 tentativas focadas na camada que falhou; depois pare e reporte o output exato.

## Aceleração e falhas conhecidas (aprendizados)
- **Checkpoint a cada marco**: limites de uso do provedor interrompem a execução no meio; commit/push e handoff curto (4 linhas) após cada entrega coerente evitam retrabalho.
- **HTMLs do Stitch**: cada arquivo tem linhas com megabytes de base64; extraia antes de ler (`python3` removendo `data:image/...`), nunca abra o arquivo inteiro no contexto.
- **Base antes de paralelizar**: tokens, helpers e componentes compartilhados primeiro; depois cada sub-agent recebe escopo de arquivos exclusivo, contrato de design (tokens `media`/`on-media`, `.liquid-glass` vs `.liquid-glass-dark`) e a lista exata de arquivos que pode editar.
- **Conflitos de recurso**: `xcodebuild` concorrente na mesma `DerivedData` dá resultado falso — use `-derivedDataPath` por agente; não rode `next build` enquanto um teste de simulador/E2E usa o `next start` (a porta 3000 é a do iOS). Rebuilds só depois de todos os editores pararem.
- **Identidade no SwiftUI**: `Group(subviews:)` quebra `.scrollPosition(id:)`/`ScrollViewReader` quando o id usado não é o identity real do filho; use IDs primitivos iguais aos do `ForEach` que alimenta os slides e valide no simulador.
- **Mídia antes de confiar**: nomes de arquivos no Wikimedia Commons podem enganar (ex.: `Billie Eilish portrait.jpg` era fan art); inspecione a imagem baixada e registre licença/autor em `public/images/CREDITS.md`.
- **Dark + Light juntos**: contraste de vidro sobre arte some no tema claro; por isso conteúdo sobre imagem usa tokens fixos (`media`, `on-media`, `media-primary`) e `.liquid-glass-dark`.

## Entrega
Commite e push em branch de trabalho a cada marco coerente; nunca commite caches.
Handoff em 4 linhas: resultado | arquivos alterados | validação realmente rodada | riscos restantes.
