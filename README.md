# Girls Math

Aplicação web **100% Client-Side** acompanhada de uma Landing Page responsiva que apresenta e explica o funcionamento do aplicativo, tudo rodando direto no navegador com persistência em `localStorage` (`@girlsmath:data`), sem banco de dados e sem servidor back-end.

## O que o projeto faz

- **Visão Geral:** Acompanhamento de receitas e despesas, comparativo e projeção mês a mês com renda fixa e despesas fixas discriminadas (incluindo parcelas originadas na avaliação de compra), **Saldo Livre Guardado** e placar **"Economizei na Girls Math"**.
- **Avaliação "Útil ou Fútil":** Questionário com seleção de categoria, simulação à vista ou parcelada sem juros (`1x` a `12x`, com registro automático de parcelas em despesas fixas ao confirmar), mensagens contextuais conforme as respostas, análise de risco em compras fúteis, opção de desistir somando ao placar ou enviar para a Wishlist com reset automático após concluir/navegar.
- **Wishlist:** Cadastro de metas com categoria e **ícone universal por área** (um ícone representativo para cada categoria, como batom para beleza e praia para lazer), registro de aportes, cálculo do valor restante, preenchimento visual progressivo, aviso ao concluir uma meta e área dedicada às metas já batidas.

- **Persistência e Backup:** Dados salvos automaticamente em `@girlsmath:data` no `localStorage`, com suporte a **Exportar** e **Importar** backup em `.json` e login simulado ao final da Landing Page.

## Para quem é

Mulheres que querem organizar a vida financeira pessoal de forma clara, visual e acessível, evitando compras por impulso no dia a dia.

## Custo para executar

**Gratuito (`R$ 0,00`).** Roda localmente no navegador e pode ser publicado gratuitamente no **GitHub Pages**, sem necessidade de servidor ou banco de dados pago.

## Estrutura do projeto

```text
girls-math/
├── REGRAS_NEGOCIO.md
├── DESIGN.md
├── README.md
├── index.html
├── app.html
└── assets/
    ├── css/
    │   ├── tokens.css
    │   ├── landing.css
    │   └── app.css
    ├── img/
    │   └── hero-becky-bloom.jpg
    └── js/
        ├── storage.js
        ├── engine.js
        └── ui.js