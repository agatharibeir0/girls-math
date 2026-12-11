# GUIA DE DESIGN — GIRLS MATH (DOCUMENTO VIVO / MUTÁVEL)

> **REGRA PARA IA:** Centralize todas as variáveis em `assets/css/tokens.css`. Respeite a diferença de intensidade visual entre a Landing Page (expressiva) e o Aplicativo (funcional e sem atrito).

## 1. Dosagem Visual por Ambiente
- **Landing Page (`index.html` — Alta Expressividade / Vitrine Becky Bloom):**
  - Visual vibrante, fashionista e tátil.
  - Permitido: blocos de cor contrastantes (Rosa Vibrante, Preto Grafite e Off-White Quente), etiquetas de vitrine inclinadas/estilizadas, sombras difusas com leve tintura rosa nos cards de destaque e animações suaves de revelação ao rolar (`fade-up`) e elevação no hover (`translateY(-4px)`).
- **Aplicativo (`app.html` — Usabilidade Prioritária / Foco e Clareza):**
  - Interface limpa, respirável e sem poluição visual para não atrapalhar tarefas financeiras.
  - Sombras muito sutis apenas para separar camadas (ex: modais e cards ativos) e transições rápidas (`180ms ease`) em botões, abas, carrossel e preenchimento progressivo dos ícones da Wishlist.

## 2. Design Tokens (`assets/css/tokens.css`)
- **Superfícies e Cores:**
  - `--bg-page`: `#F7F6F4` (Off-white quente editorial)
  - `--surface-card`: `#FFFFFF`
  - `--surface-dark`: `#141316` (Preto grafite para contraste forte)
  - `--brand-primary`: `#E11D62` (Rosa vibrante — CTAs e destaques)
  - `--brand-hover`: `#BE1250`
  - `--brand-soft`: `#FCE7F0` (Fundos suaves e pílula ativa)
  - `--accent-lilac`: `#F3E8FF` (Toque secundário sutil permitido apenas na Landing Page)
  - `--semantic-positive`: `#0F8A5F` (Placar Girls Math / Risco Baixo)
  - `--semantic-warning`: `#D97706` (Risco Médio)
  - `--semantic-danger`: `#DC2626` (Risco Alto)
  - `--text-primary`: `#141316` | `--text-secondary`: `#5C5863`
- **Bordas, Sombras e Movimento:**
  - `--border-subtle`: `1px solid #E4E2DD`
  - `--shadow-app`: `0 4px 14px rgba(20, 19, 22, 0.04)` (Sutil para o app)
  - `--shadow-landing`: `0 16px 36px rgba(225, 29, 98, 0.12)` (Expressiva com toque rosa para a vitrine)
  - `--transition-fast`: `180ms cubic-bezier(0.22, 1, 0.36, 1)`
  - `--transition-smooth`: `350ms cubic-bezier(0.22, 1, 0.36, 1)`
- **Tipografia:** `'Plus Jakarta Sans', sans-serif` (Títulos e números em `700/800` com `letter-spacing: -0.03em`; corpo em `400/500`).

## 3. Acessibilidade e Mídia (RNF01 & RNF03)
- Respeitar `@media (prefers-reduced-motion: reduce)` desativando animações caso o usuário prefira.
- Contraste mínimo WCAG AA em todos os textos e áreas de clique $\ge 44\text{px}$.
- Ícones da Wishlist via Lucide Icons (`stroke-width: 1.75px`), zero upload de fotos nas metas. Fotografias leves do Unsplash (`loading="lazy"`) apenas na Landing Page e destaques editoriais.