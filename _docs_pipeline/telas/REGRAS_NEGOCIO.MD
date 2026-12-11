# REGRAS DE NEGÓCIO — GIRLS MATH

> **REGRA PARA IA:** Leia este arquivo antes de criar ou editar qualquer `.js` ou `.html`. Implemente estritamente os RF01–RF11 e RNF01–RNF04 abaixo. Não inclua funcionalidades de investimentos. Nunca exiba pontuações internas (`+1`, `-1`, `pts`) nem a palavra "motor" na interface da usuária.

## 1. Visão Geral e Arquitetura (RNF01, RNF02, RNF04)
- **Propósito:** Auxiliar mulheres na gestão financeira pessoal (entradas, saídas e metas visuais na Wishlist) e na prevenção de compras por impulso por meio da avaliação consciente ("Útil ou Fútil") com simulação de parcelamento sem juros.
- **Stack 100% Client-Side (RNF01):** HTML5, CSS3 e JS Vanilla (ES6+) rodando no navegador, sem back-end ou banco de dados.
- **Persistência e Backup (RF05):** Salvar automaticamente dados, metas e `userName` no `localStorage` na chave `@girlsmath:data` (com dados iniciais de demonstração na primeira visita) e botões de **Exportar .json** / **Importar .json**.
- **Metas Leves (RNF01):** Salvar nas metas apenas o ID do ícone/categoria escolhido (sem upload ou URL externa de foto nas metas).
- **Segurança Psicológica (RNF02):** Tom acolhedor sem julgamento moral. Critérios de bem-estar restritos a academia, spa e viagens — nunca vincular alimentação/comida.

## 2. Entrada: Landing Page → App
- **`index.html`:** Página responsiva apresentando o aplicativo e o que ele faz, com identidade visual viva, imagens contextuais e foto principal inspirada em *Os Delírios de Consumo de Becky Bloom* (`tt1093908` / `rm368136449`, salva localmente em `assets/img/hero-becky-bloom.jpg`).
- **Login Simulado (Final da Página):** Campos **Nome** e **Senha** (nunca retorna erro). Salva `userName` (ou `"Visitante"`) em `@girlsmath:data` e redireciona para `app.html`.

## 3. Requisitos Funcionais (`app.html` — Visão Geral | Avaliar Compra | Wishlist)

### Módulo 1: Gestão Financeira e Visão Geral (RF01–RF05)
- **RF01 — Receitas:** Cadastro manual de **Renda Fixa ($R_f$)** e **Entradas Eventuais**.
- **RF02 — Despesas:** Cadastro manual categorizado em **Despesas Fixas** e **Despesas Variáveis**.
- **RF03 — Parcelas Automáticas:** Ao confirmar compra parcelada sem juros, registrar automaticamente as parcelas mensais ($P$) como **Despesas Fixas recorrentes** pelos próximos $N$ meses (com identificação de parcela/prazo).
- **RF04 — Visão Geral com Ênfase em Gestão Financeira:**
  - Dar maior espaço e destaque visual à gestão financeira na Visão Geral sem criar novas abas nem remodelar todo o sistema.
  - Exibir comparativo mensal e **projeção mês a mês** com base na **Renda Fixa** e nas **Despesas Fixas**, discriminando cada despesa fixa individualmente (incluindo parcelas originadas na avaliação de compra).
  - Exibir **Saldo Livre Guardado ($S_l$)** (valores guardados não comprometidos na Wishlist) e **Placar "Economizei na Girls Math"** (soma de $V_p$ das compras fúteis em que a usuária desistiu).

### Módulo 2: Avaliação "Útil ou Fútil" (RF06–RF09)
- **RF06 — Coleta e Questionário:** Inputs de Nome, Valor Total ($V_p$), Parcelas sem juros ($N$, `1` a `12x`, onde $P = V_p / N$), **Categoria** do item + 6 perguntas fechadas (escala $-3$ a $+3$, **mantendo os pontos ocultos da tela**):
  - *Utilidade ($+1$ Sim | $0$ Não):* (1) Otimiza tempo na rotina; (2) Melhora saúde física/bem-estar (academia, spa, viagens — sem comida); (3) Economiza tempo e reduz gastos futuros recorrentes.
  - *Impulso/Redundância ($-1$ Sim | $0$ Não):* (4) Já possui item equivalente em bom estado; (5) Motivado por trend de redes sociais; (6) Existem alternativas mais acessíveis e equivalentes.
- **RF07 — Veredito "Item Útil" ($\text{Pontuação} \ge +1$):**
  - Seja $\text{Margem Livre} = R_f - \text{Despesas Fixas Mensais}$:
  - *À Vista:* Liberada se $V_p \le 0,30 \times S_l$. Caso contrário, calcular prazo poupando $20\%$ da Margem Livre: $\text{Prazo (meses)} = \lceil \frac{V_p - (0,30 \times S_l)}{0,20 \times \text{Margem Livre}} \rceil$.
  - *Parcelado sem Juros ($P = V_p / N$):* Liberado se $P \le 0,20 \times \text{Margem Livre}$; caso contrário, recomendar acumular entrada antes de parcelar.
  - Gerar mensagem dinâmica explicando o motivo específico do resultado conforme as respostas e o cálculo.
- **RF08 — Veredito "Item Fútil" ($\text{Pontuação} \le 0$):**
  - *Risco Baixo:* $P \le 0,05 \times R_f$ **E** $V_p \le 0,15 \times S_l$.
  - *Risco Médio:* ($0,05 \times R_f < P \le 0,15 \times R_f$) **OU** ($0,15 \times S_l < V_p \le 0,40 \times S_l$).
  - *Risco Alto:* $P > 0,15 \times R_f$ **OU** $V_p > 0,40 \times S_l$ **OU** $S_l \le 0$.
  - Gerar mensagem dinâmica explicando o motivo do veredito e o nível de risco de acordo com as respostas e o impacto financeiro.
- **RF09 — Ações Pós-Veredito e Reset Automático:**
  - *"Confirmar Compra"* (útil): Registra compra (e ativa RF03 se parcelada).
  - *"Adicionar à Wishlist"*: Converte o item avaliado em meta com 1 clique mantendo a **categoria escolhida na avaliação**.
  - *"Desistir da Compra"* (fútil): Soma $V_p$ ao placar *"Economizei na Girls Math"*.
  - Ao confirmar compra ou adicionar à Wishlist e navegar para outra seção/visão, limpar/resetar automaticamente o formulário e o resultado da avaliação anterior.

### Módulo 3: Wishlist e Conquistas (RF10–RF11)
- **RF10 — Cadastro de Metas:** Nome, Valor-alvo e categoria/ícone.
- **RF11 — Aportes, Conclusão e Histórico de Metas Batidas:**
  - Registrar aportes manuais, exibir saldo acumulado, `"Faltam R$ X"` e preenchimento visual progressivo conforme o percentual concluído, com contraste WCAG AA (RNF03).
  - Ao atingir o valor-alvo de uma meta, exibir um **pop-up/modal de meta concluída**.
  - Exibir as **metas já batidas** em uma área dedicada separada das metas ativas.
  - **Ícone Universal por Categoria:** Cada categoria/área possui um único ícone representativo universal (ex.: Beleza = batom, Lazer = praia, etc.), aplicado automaticamente aos itens avaliados e às metas da Wishlist conforme a categoria escolhida, sem múltiplos ícones diferentes para a mesma área e sem upload de imagens nas metas.