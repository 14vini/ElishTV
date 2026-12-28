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
Retry cap: 2 tentativas focadas na camada que falhou; depois pare e reporte o output exato.

## Entrega
Commite e push em branch de trabalho a cada marco coerente; nunca commite caches.
Handoff em 4 linhas: resultado | arquivos alterados | validação realmente rodada | riscos restantes.
