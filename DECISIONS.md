# Decisions

- **Design system**: adotado o tema escuro do projeto Stitch (`#10131B` + acento `#0A84FF`, Instrument Serif/Sans) em vez do "calm light" do prompt de PDV copiado. O tema escuro é padrão em toda tela; tokens claros/escuros ficam centralizados em `globals.css` (atende `WORKFLOW.md`).
- **Estrutura**: mantidos os padrões do prompt (AppShell, `shared/ui/*`, `lib/brand-config.ts`, single-file-per-page, Server Components por padrão), substituindo as rotas de PDV por rotas de streaming (`/`, `/eras`, `/tours`, `/search`, `/films/[slug]`).
- **Dados e API**: catálogo local tipado em `lib/catalog.ts` + Route Handlers `/api/*` para que o futuro app SwiftUI consuma o mesmo contrato. Sem auth no MVP (sem `requireSession`).
- **Idioma da UI**: textos em inglês para replicar fielmente as 4 telas do Stitch; docs e comentários em português.
- **Imagens**: 8 imagens válidas extraídas dos HTMLs do Stitch. As imagens externas `lh3.googleusercontent.com/aida/...` exigem login Google e retornavam HTML de sign-in; foram substituídas por imagens locais válidas do próprio Stitch. `screens/` fica fora do git via `.gitignore` (referência local, ~24 MB).
- **Sem dependências extras**: apenas Next.js, React, Tailwind 4 e `lucide-react`; `cn()` implementado sem `clsx`/`tailwind-merge`.
