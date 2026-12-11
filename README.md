# Girls Math

> *"Cuidar de dinheiro nunca foi tão feminino"*

Aplicação web **100% Client-Side** para gestão financeira pessoal e prevenção de compras por impulso, acompanhada de uma Landing Page responsiva com acesso rápido (login simulado) para o aplicativo. Tudo funciona direto no navegador com persistência em `localStorage` — **sem banco de dados e sem necessidade de back-end**.

---

## O que o projeto faz

- **Visão Geral (Dashboard):** Acompanhamento de receitas (renda fixa e eventuais) e despesas (fixas e variáveis), carrossel de destaques, gráficos comparativos, **Saldo Livre Guardado** e placar **"Economizei na Girls Math"**.
- **Motor "Útil ou Fútil":** Avaliação de compras com 6 perguntas fechadas, simulação de pagamento à vista ou parcelado sem juros (`1x` a `12x`, com registro automático de parcelas em despesas fixas ao confirmar), análise de risco para itens fúteis, opção de desistir da compra somando ao placar de economia ou enviar direto para a Wishlist.
- **Wishlist Visual:** Cadastro de metas com **22 ícones vetoriais agrupados em 6 categorias** (*Beleza & Autocuidado*, *Moda & Acessórios*, *Tecnologia & Eletrônicos*, *Viagens & Lazer*, *Casa & Decoração* e *Saúde & Bem-Estar*), registro de aportes, cálculo do valor restante e preenchimento visual progressivo do ícone.
- **Persistência e Backup:** Dados salvos automaticamente no navegador na chave `@girlsmath:data`, com suporte a **Exportar** e **Importar** backup em `.json`.
- **Landing Page + Login Simulado:** Página inicial responsiva com vitrine temática e formulário de entrada (Nome e Senha sem bloqueio de erro) que salva o nome no `localStorage` e redireciona para o aplicativo.

---

## Para quem é

Criado para mulheres que querem cuidar do próprio dinheiro de forma clara, visual e acessível, com linguagem acolhedora e foco em escolhas conscientes no dia a dia.

---

## Custo para executar

**Gratuito (`R$ 0,00`).** Não exige servidor back-end, banco de dados ou serviços pagos; pode ser executado localmente no navegador e publicado gratuitamente no **GitHub Pages**.

---

## Estrutura do repositório

```text
girls-math/
├── REGRAS_NEGOCIO.md       # Regras funcionais, cálculos e diretrizes de produto
├── DESIGN.md               # Tokens visuais, acessibilidade e direcionamento estético
├── index.html              # Landing Page e login simulado
├── app.html                # Aplicação principal (Visão Geral, Avaliar Compra e Wishlist)
├── assets/
│   ├── css/
│   │   ├── tokens.css      # Variáveis visuais centralizadas
│   │   ├── landing.css     # Estilos da Landing Page
│   │   └── app.css         # Estilos da aplicação
│   └── js/
│       ├── icons.js        # Catálogo de ícones por categoria
│       ├── storage.js      # Leitura/escrita no localStorage (@girlsmath:data) e JSON
│       ├── engine.js       # Regras de cálculo e motor de decisão
│       └── ui.js           # Renderização de interface e eventos
└── README.md