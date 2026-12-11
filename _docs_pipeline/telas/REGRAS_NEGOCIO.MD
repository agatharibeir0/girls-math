# REGRAS DE NEGÓCIO — GIRLS MATH

> **REGRA PARA IA:** Leia este arquivo antes de criar ou editar qualquer `.js` ou `.html`. Implemente estritamente os RF01–RF11 e RNF01–RNF04 abaixo. Não inclua funcionalidades de investimentos.

## 1. Visão Geral e Arquitetura (RNF01, RNF02, RNF04)
- **Propósito:** Auxiliar mulheres na gestão financeira pessoal (entradas, saídas e metas visuais na Wishlist) e na prevenção de compras por impulso via motor **"Útil ou Fútil"** com simulação de parcelamento sem juros.
- **Slogan:** `"Cuidar de dinheiro nunca foi tão feminino"` (usar na identidade/Landing Page, mantendo o header do app limpo).
- **Stack 100% Client-Side (RNF01):** HTML5, CSS3 e JS Vanilla (ES6+) rodando no navegador, sem back-end ou banco de dados.
- **Persistência e Backup (RF05):** Salvar automaticamente dados, metas e `userName` no `localStorage` na chave `@girlsmath:data` (com dados iniciais de demonstração na primeira visita) e botões de **Exportar .json** / **Importar .json**.
- **Metas Leves (RNF01):** Salvar nas metas **apenas o ID de texto do ícone nativo** (ex: `"icon": "sparkles"`). Proibido upload ou URL externa de foto nas metas.
- **Segurança Psicológica (RNF02):** Tom acolhedor sem julgamento moral. Critérios de bem-estar restritos a academia, spa e viagens — **nunca vincular alimentação/comida**.

## 2. Entrada: Landing Page → App
- **`index.html`:** Vitrine responsiva inspirada em *Os Delírios de Consumo de Becky Bloom*.
- **Login Simulado (Final da Página):** Campos **Nome** e **Senha** (nunca retorna erro). Salva `userName` (ou `"Visitante"`) em `@girlsmath:data` e redireciona para `app.html`.

## 3. Requisitos Funcionais (`app.html` — 3 Abas: Visão Geral | Avaliar Compra | Wishlist)

### Módulo 1: Gestão Financeira e Dashboard (RF01–RF05)
- **RF01 — Receitas:** Cadastro manual de **Renda Fixa ($R_f$)** e **Entradas Eventuais**.
- **RF02 — Despesas:** Cadastro manual categorizado em **Despesas Fixas** e **Despesas Variáveis**.
- **RF03 — Parcelas Automáticas:** Ao confirmar compra parcelada sem juros no motor, registrar automaticamente as parcelas mensais ($P$) como **Despesas Fixas recorrentes** pelos próximos $N$ meses.
- **RF04 — Dashboard e Indicadores:**
  - Gráficos comparativos/evolutivos separando **Despesas Fixas**, **Despesas Variáveis** e **Renda Fixa**.
  - **Saldo Livre Guardado ($S_l$):** Total guardado disponível (não comprometido na Wishlist).
  - **Placar "Economizei na Girls Math":** Soma do valor total ($V_p$) das compras fúteis em que a usuária clicou em *"Desistir da Compra"*.

### Módulo 2: Motor "Útil ou Fútil" (RF06–RF09)
- **RF06 — Coleta e Questionário:** Inputs de Nome, Valor Total ($V_p$) e Parcelas sem juros ($N$, `1` a `12x`, onde $P = V_p / N$) + 6 perguntas fechadas (escala $-3$ a $+3$, **mantendo os pontos ocultos da tela**):
  - *Utilidade ($+1$ Sim | $0$ Não):* (1) Otimiza tempo na rotina; (2) Melhora saúde física/bem-estar (academia, spa, viagens — sem comida); (3) Economiza tempo e reduz gastos futuros recorrentes.
  - *Impulso/Redundância ($-1$ Sim | $0$ Não):* (4) Já possui item equivalente em bom estado; (5) Motivado por trend de redes sociais; (6) Existem alternativas mais acessíveis e equivalentes.
- **RF07 — Veredito "Item Útil" ($\text{Pontuação} \ge +1$):**
  - Seja $\text{Margem Livre} = R_f - \text{Despesas Fixas Mensais}$:
  - *À Vista:* Liberada se $V_p \le 0,30 \times S_l$. Caso contrário, calcular prazo poupando $20\%$ da Margem Livre: $\text{Prazo (meses)} = \lceil \frac{V_p - (0,30 \times S_l)}{0,20 \times \text{Margem Livre}} \rceil$.
  - *Parcelado sem Juros:* Liberado se $P \le 0,20 \times \text{Margem Livre}$; caso contrário, recomendar acumular entrada antes de parcelar.
- **RF08 — Veredito "Item Fútil" ($\text{Pontuação} \le 0$):**
  - *Risco Baixo:* $P \le 0,05 \times R_f$ **E** $V_p \le 0,15 \times S_l$.
  - *Risco Médio:* ($0,05 \times R_f < P \le 0,15 \times R_f$) **OU** ($0,15 \times S_l < V_p \le 0,40 \times S_l$).
  - *Risco Alto:* $P > 0,15 \times R_f$ **OU** $V_p > 0,40 \times S_l$ **OU** $S_l \le 0$.
- **RF09 — Ações Pós-Veredito:**
  - *"Confirmar Compra"* (útil): Registra compra (e ativa RF03 se parcelada).
  - *"Adicionar à Wishlist"*: Converte a compra em meta planejada com 1 clique (permitindo escolher o ícone).
  - *"Desistir da Compra"* (fútil): Soma $V_p$ ao placar *"Economizei na Girls Math"*.

### Módulo 3: Wishlist e Ícones Nativos (RF10–RF11)
- **RF10 — Cadastro de Metas:** Nome, Valor-alvo e seletor de ícone vetorial SVG nativo agrupado nos **6 nichos** (`assets/js/icons.js`):
  - **Beleza & Autocuidado:** `lipstick` (Batom), `sparkles` (Perfume/Frasco), `wind` (Secador/Escova), `flower` (Spa/Lótus).
  - **Moda & Acessórios:** `shopping-bag` (Bolsa), `footprints` (Salto/Sapato), `glasses` (Óculos de Sol), `gem` (Joia/Anel).
  - **Tecnologia & Eletrônicos:** `smartphone` (Celular), `laptop` (Notebook), `headphones` (Fone de Ouvido), `camera` (Câmera).
  - **Viagens & Lazer:** `plane` (Avião), `luggage` (Mala), `ticket` (Ingresso/Show), `sun` (Praia/Sol).
  - **Casa & Decoração:** `armchair` (Sofá/Poltrona), `sprout` (Planta), `coffee` (Xícara/Cafeteira).
  - **Saúde & Bem-Estar:** `dumbbell` (Academia/Haltere), `bike` (Bicicleta), `book-open` (Livro/Estudos).
- **RF11 — Aportes e Preenchimento Visual:** Registrar aportes manuais, exibir saldo acumulado, `"Faltam R$ X"` e aumentar progressivamente o preenchimento/opacidade rosa do ícone conforme o percentual concluído (de `15%` a `100%`), garantindo contraste acessível nos textos (RNF03).