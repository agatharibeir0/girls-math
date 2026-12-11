# GUIA DE DESIGN — GIRLS MATH (MUTÁVEL)

> **REGRA PARA IA:** Centralize estilos em `assets/css/tokens.css`. Ao atualizar este arquivo, altere apenas `.css` sem tocar na lógica de `assets/js/` nem violar `@REGRAS_NEGOCIO.md`.

## 1. Estabilidade e Dosagem Visual (RNF03)
- **Tamanho Constante dos Cards:** Os cards devem manter dimensões/alturas estáveis durante a navegação e interação do usuário (sem encolher ou esticar ao trocar estados, respostas ou valores; usar `min-height` / altura estável e controle de overflow/rolagem interna quando necessário).
- **Visão Geral com Maior Foco Financeiro:** Priorizar espaço e destaque visual para a gestão financeira na Visão Geral sem criar novas abas nem remodelar todo o sistema.
- **Landing Page (`index.html`):** Mais viva, com cores, sombras e transições sutis, menos poluição textual, imagens contextuais mostrando o aplicativo e a imagem principal local `assets/img/hero-becky-bloom.jpg` (referência do filme *Os Delírios de Consumo de Becky Bloom*, IMDb `tt1093908` / `rm368136449`).
- **Aplicativo (`app.html`):** Sombras e transições sutis priorizando clareza, leitura rápida e acessibilidade (contraste WCAG AA, áreas de clique $\ge 44\text{px}$ e suporte a `prefers-reduced-motion`).

## 2. Tokens (`assets/css/tokens.css`)
- `--bg-page`: `#F7F6F4` | `--surface-card`: `#FFFFFF` | `--surface-dark`: `#141316`
- `--border-subtle`: `#E4E2DD` (`1px solid`)
- `--brand-primary`: `#E11D62` | `--brand-hover`: `#BE1250` | `--brand-soft`: `#FCE7F0`
- `--semantic-positive`: `#0F8A5F` | `--semantic-warning`: `#D97706` | `--semantic-danger`: `#DC2626`
- `--text-primary`: `#141316` | `--text-secondary`: `#5C5863`
- `--font-main`: `'Plus Jakarta Sans', sans-serif`
- `--radius-card`: `16px` | `--radius-pill`: `999px`