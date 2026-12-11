/**
 * GIRLS MATH — INTERFACE E INTERAÇÕES DO APP (assets/js/ui.js)
 * Integra storage.js, engine.js, icons.js e Lucide Icons.
 */

import {
  loadData,
  updateData,
  exportDataAsJson,
  importDataFromJsonFile
} from './storage.js';
import {
  PURCHASE_QUESTIONS,
  formatCurrency,
  getMonthKey,
  computeFinancialSummary,
  evaluatePurchase,
  buildInstallmentExpenses,
  computeWishlistProgress,
  computeMonthlyProjection,
  buildVerdictReasonText
} from './engine.js';
import {
  WISHLIST_CATEGORIES,
  DEFAULT_WISHLIST_ICON,
  getWishlistIcon
} from './icons.js';

let appData = loadData();
let lastEvaluation = null;
let lastAnswers = {};
let heroSlideIndex = 0;

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function showToast(message) {
  const toast = document.getElementById('toastBanner');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3000);
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.setAttribute('aria-selected', String(active));
  });

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `panel-${tabName}`);
  });
}

function setHeroSlide(index) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  heroSlideIndex = ((index % slides.length) + slides.length) % slides.length;

  slides.forEach((slide, i) => {
    slide.classList.toggle('is-active', i === heroSlideIndex);
  });
  dots.forEach((dot, i) => {
    dot.setAttribute('aria-selected', String(i === heroSlideIndex));
  });
}

function renderHeader() {
  const greeting = document.getElementById('userGreeting');
  if (greeting) {
    greeting.textContent = `Olá, ${appData.userName || 'Visitante'}`;
  }
}

function renderOverview() {
  const summary = computeFinancialSummary(appData, getMonthKey());

  document.getElementById('kpiFixedIncome').textContent = formatCurrency(summary.fixedIncome);
  document.getElementById('kpiEventualIncome').textContent = `Entradas eventuais: ${formatCurrency(summary.eventualIncome)}`;
  document.getElementById('kpiSavedBalance').textContent = formatCurrency(summary.savedBalance);
  document.getElementById('kpiFreeMargin').textContent = formatCurrency(summary.freeMargin);
  document.getElementById('kpiGirlsMathSaved').textContent = formatCurrency(summary.girlsMathSavedTotal);

  const savedInput = document.getElementById('inputSavedBalance');
  if (savedInput) {
    savedInput.value = summary.savedBalance;
  }

  // Gráfico Comparativo (Renda Fixa vs Despesas Fixas vs Despesas Variáveis)
  const maxVal = Math.max(
    1,
    summary.fixedIncome,
    summary.fixedExpenses,
    summary.variableExpenses
  );

  const rows = [
    { label: 'Renda Fixa', value: summary.fixedIncome, cls: 'is-income' },
    { label: 'Despesas Fixas', value: summary.fixedExpenses, cls: 'is-fixed' },
    { label: 'Despesas Variáveis', value: summary.variableExpenses, cls: 'is-variable' }
  ];

  const chartEl = document.getElementById('comparativeChart');
  chartEl.innerHTML = rows
    .map((row) => {
      const pct = Math.min(100, Math.round((row.value / maxVal) * 100));
      return `
        <div class="chart-row">
          <div class="chart-row-head">
            <span>${row.label}</span>
            <strong>${formatCurrency(row.value)}</strong>
          </div>
          <div class="chart-track">
            <div class="chart-fill ${row.cls}" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  // Projeção Mês a Mês
  const projectionEl = document.getElementById('monthlyProjectionGrid');
  if (projectionEl) {
    const projection = computeMonthlyProjection(appData, 6, getMonthKey());
    projectionEl.innerHTML = projection
      .map(
        (m) => `
        <div class="projection-card">
          <span class="projection-month">${m.month}</span>
          <span class="ledger-tag">Renda Fixa: <strong>${formatCurrency(m.fixedIncome)}</strong></span>
          <span class="ledger-tag">Despesas Fixas: <strong>${formatCurrency(m.fixedExpenses)}</strong></span>
          <span class="ledger-tag">Margem: <strong>${formatCurrency(m.projectedMargin)}</strong></span>
          <ul class="projection-items">
            ${m.items.map((item) => `<li>${item.title}: ${formatCurrency(item.amount)}</li>`).join('')}
          </ul>
        </div>
      `
      )
      .join('');
  }

  // Lista de Lançamentos Recentes
  const ledgerEl = document.getElementById('ledgerList');
  const combined = [
    ...appData.incomes.map((item) => ({ ...item, kind: 'income' })),
    ...appData.expenses.map((item) => ({ ...item, kind: 'expense' }))
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8);

  if (combined.length === 0) {
    ledgerEl.innerHTML = '<li class="ledger-item">Nenhum lançamento registrado ainda.</li>';
    return;
  }

  ledgerEl.innerHTML = combined
    .map((item) => {
      const isIncome = item.kind === 'income';
      const tag = isIncome
        ? item.type === 'fixed'
          ? 'Renda Fixa'
          : 'Entrada Eventual'
        : item.type === 'fixed'
          ? 'Despesa Fixa'
          : 'Despesa Variável';

      return `
        <li class="ledger-item">
          <div class="ledger-meta">
            <span class="ledger-title">${item.title}</span>
            <span class="ledger-tag">${tag}${item.month ? ` • ${item.month}` : ''}</span>
          </div>
          <div class="ledger-right">
            <span>${isIncome ? '+' : '−'} ${formatCurrency(item.amount)}</span>
            <button
              type="button"
              class="btn btn-sm"
              data-remove-tx="${item.id}"
              data-tx-kind="${item.kind}"
              aria-label="Remover ${item.title}"
            >
              Remover
            </button>
          </div>
        </li>
      `;
    })
    .join('');
}

function renderEvaluatorQuestions() {
  const container = document.getElementById('questionList');
  container.innerHTML = PURCHASE_QUESTIONS.map(
    (q, idx) => `
      <div class="question-item">
        <span class="question-text">${idx + 1}. ${q.text}</span>
        <div class="toggle-pill" role="group" aria-label="${q.text}">
          <input type="radio" id="${q.id}-yes" name="${q.id}" value="yes" />
          <label for="${q.id}-yes">Sim</label>
          <input type="radio" id="${q.id}-no" name="${q.id}" value="no" checked />
          <label for="${q.id}-no">Não</label>
        </div>
      </div>
    `
  ).join('');
}

function resetEvaluator() {
  lastEvaluation = null;
  lastAnswers = {};
  document.getElementById('formEvaluate')?.reset();
  const container = document.getElementById('verdictContainer');
  if (container) {
    container.className = 'card verdict-card';
    container.innerHTML = `
      <span class="verdict-badge">Aguardando análise</span>
      <h3 class="section-title">Seu veredito aparece aqui</h3>
      <p class="section-subtitle">
        Preencha o item, o valor e as 6 perguntas ao lado para receber uma recomendação personalizada sem julgamentos.
      </p>
    `;
  }
}

function renderVerdict(result) {
  const container = document.getElementById('verdictContainer');
  if (!result) return;

  const badgeText =
    result.classification === 'useful'
      ? 'Item Útil'
      : result.riskLevel === 'high'
        ? 'Item Fútil • Risco Alto'
        : result.riskLevel === 'medium'
          ? 'Item Fútil • Risco Médio'
          : 'Item Fútil • Risco Baixo';

  const reasonText = buildVerdictReasonText(lastAnswers, result.classification);
  const iconOptions = WISHLIST_CATEGORIES.map(
    (cat) => `<option value="${cat.icon}">${cat.label}</option>`
  ).join('');

  container.className = `card verdict-card is-${result.riskLevel}`;
  container.innerHTML = `
    <span class="verdict-badge">${badgeText}</span>
    <h3 class="section-title">${result.title}</h3>
    <p class="section-subtitle">${result.message}</p>
    <p><strong>${reasonText}</strong></p>
    <p><strong>Recomendação:</strong> ${result.recommendation}</p>
    <div class="field" style="margin-top: 12px;">
      <label for="verdictWishlistIcon">Categoria na Wishlist (se desejar salvar)</label>
      <select id="verdictWishlistIcon">${iconOptions}</select>
    </div>
    <div class="verdict-actions">
      ${
        result.classification === 'useful'
          ? `<button type="button" id="btnConfirmPurchase" class="btn btn-positive">Confirmar Compra</button>`
          : `<button type="button" id="btnGiveUpPurchase" class="btn btn-positive">Desistir da Compra</button>`
      }
      <button type="button" id="btnAddToWishlist" class="btn btn-soft">Adicionar à Wishlist</button>
    </div>
  `;
}

function renderIconPicker() {
  const container = document.getElementById('iconPickerGroups');
  const selectedInput = document.getElementById('wishSelectedIcon');
  const currentIcon = selectedInput.value || DEFAULT_WISHLIST_ICON;

  container.innerHTML = `
    <div>
      <p class="icon-group-title">Categoria da meta</p>
      <div class="icon-picker-row">
        ${WISHLIST_CATEGORIES.map(
          (cat) => `
            <button
              type="button"
              class="icon-choice-btn ${cat.icon === currentIcon ? 'is-selected' : ''}"
              data-pick-icon="${cat.icon}"
            >
              <i data-lucide="${cat.icon}"></i>
              <span>${cat.label}</span>
            </button>
          `
        ).join('')}
      </div>
    </div>
  `;

  refreshIcons();
}

function renderWishlistCard(goal) {
  const progress = computeWishlistProgress(goal);
  const iconMeta = getWishlistIcon(goal.icon);

  return `
    <article class="card wishlist-card">
      <div class="wishlist-head">
        <div
          class="wishlist-icon-box"
          style="opacity: ${progress.iconOpacity};"
          title="${iconMeta.label} (${progress.percent}%)"
        >
          <i data-lucide="${iconMeta.id}"></i>
        </div>
        <div>
          <h3 class="section-title" style="font-size: 1.08rem; margin-bottom: 2px;">${goal.name}</h3>
          <span class="ledger-tag">${iconMeta.categoryLabel} • ${progress.percent}% concluído</span>
        </div>
      </div>

      <div class="wishlist-progress-bar" role="progressbar" aria-valuenow="${progress.percent}" aria-valuemin="0" aria-valuemax="100">
        <div class="wishlist-progress-fill" style="width: ${progress.percent}%"></div>
      </div>

      <div class="wishlist-stats">
        <span>Acumulado: <strong>${formatCurrency(progress.saved)}</strong></span>
        <span>${progress.isCompleted ? 'Meta atingida!' : `Faltam ${formatCurrency(progress.remaining)}`}</span>
      </div>

      <form class="form-grid" data-deposit-goal="${goal.id}" style="margin-bottom: 0;">
        <div class="field">
          <label for="deposit-${goal.id}" class="sr-only">Valor do aporte</label>
          <input id="deposit-${goal.id}" type="number" min="1" step="0.01" placeholder="Aporte (R$)" required />
        </div>
        <button type="submit" class="btn btn-soft btn-sm">Registrar Aporte</button>
        <button type="button" class="btn btn-sm" data-remove-goal="${goal.id}">Excluir</button>
      </form>
    </article>
  `;
}

function renderWishlist() {
  const grid = document.getElementById('wishlistGrid');
  const completedSection = document.getElementById('completedWishlistSection');
  const completedGrid = document.getElementById('completedWishlistGrid');
  const goals = Array.isArray(appData.wishlist) ? appData.wishlist : [];

  const activeGoals = goals.filter((g) => !computeWishlistProgress(g).isCompleted);
  const completedGoals = goals.filter((g) => computeWishlistProgress(g).isCompleted);

  if (activeGoals.length === 0) {
    grid.innerHTML = `
      <article class="card">
        <p class="section-subtitle" style="margin: 0;">
          Nenhuma meta em andamento. Crie uma meta acima ou envie um item da avaliação de compra.
        </p>
      </article>
    `;
  } else {
    grid.innerHTML = activeGoals.map(renderWishlistCard).join('');
  }

  if (completedSection && completedGrid) {
    completedSection.style.display = completedGoals.length > 0 ? 'block' : 'none';
    completedGrid.innerHTML = completedGoals.map(renderWishlistCard).join('');
  }

  refreshIcons();
}

function renderAll() {
  renderHeader();
  renderOverview();
  renderWishlist();
  refreshIcons();
}

function bindEvents() {
  // Navegação por abas
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-go-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.goTab));
  });

  // Carrossel Hero
  document.querySelectorAll('[data-slide-dot]').forEach((dot) => {
    dot.addEventListener('click', () => setHeroSlide(Number(dot.dataset.slideDot)));
  });

  // Exportar / Importar JSON
  document.getElementById('btnExportJson').addEventListener('click', () => {
    exportDataAsJson();
    showToast('Backup .json exportado com sucesso.');
  });

  document.getElementById('inputImportJson').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    const result = await importDataFromJsonFile(file);
    e.target.value = '';
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    appData = result.data;
    renderAll();
    showToast('Dados importados com sucesso.');
  });

  // Atualizar Saldo Livre Guardado
  document.getElementById('formSavedBalance').addEventListener('submit', (e) => {
    e.preventDefault();
    const value = Number(document.getElementById('inputSavedBalance').value || 0);
    appData = updateData((draft) => {
      draft.savedBalance = Math.max(0, value);
      return draft;
    });
    renderOverview();
    showToast('Saldo Livre Guardado atualizado.');
  });

  // Adicionar Receita ou Despesa
  document.getElementById('formTransaction').addEventListener('submit', (e) => {
    e.preventDefault();
    const kind = document.getElementById('txKind').value;
    const title = document.getElementById('txTitle').value.trim();
    const amount = Number(document.getElementById('txAmount').value || 0);
    if (!title || amount <= 0) return;

    const [group, type] = kind.split('-');
    const newItem = {
      id: `${group}-${Date.now()}`,
      title,
      amount,
      type,
      month: getMonthKey(),
      createdAt: new Date().toISOString()
    };

    appData = updateData((draft) => {
      if (group === 'income') {
        draft.incomes.push(newItem);
      } else {
        draft.expenses.push({ ...newItem, installment: null });
      }
      return draft;
    });

    e.target.reset();
    renderOverview();
    showToast('Lançamento adicionado.');
  });

  // Remover lançamento
  document.getElementById('ledgerList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-tx]');
    if (!btn) return;
    const id = btn.dataset.removeTx;
    const kind = btn.dataset.txKind;

    appData = updateData((draft) => {
      if (kind === 'income') {
        draft.incomes = draft.incomes.filter((item) => item.id !== id);
      } else {
        draft.expenses = draft.expenses.filter((item) => item.id !== id);
      }
      return draft;
    });

    renderOverview();
    showToast('Lançamento removido.');
  });

  // Avaliar Compra (Motor Útil ou Fútil)
  document.getElementById('formEvaluate').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('evalName').value.trim();
    const totalAmount = Number(document.getElementById('evalAmount').value || 0);
    const installments = Number(document.getElementById('evalInstallments').value || 1);

    const answers = {};
    PURCHASE_QUESTIONS.forEach((q) => {
      const checked = document.querySelector(`input[name="${q.id}"]:checked`);
      answers[q.id] = checked?.value === 'yes';
    });

    lastAnswers = answers;
    const summary = computeFinancialSummary(appData, getMonthKey());
    lastEvaluation = evaluatePurchase({
      name,
      totalAmount,
      installments,
      answers,
      summary
    });

    renderVerdict(lastEvaluation);
  });

  // Ações pós-veredito
  document.getElementById('verdictContainer').addEventListener('click', (e) => {
    if (!lastEvaluation) return;

    if (e.target.id === 'btnConfirmPurchase') {
      const expensesToAdd = buildInstallmentExpenses({
        name: lastEvaluation.name,
        totalAmount: lastEvaluation.totalAmount,
        installments: lastEvaluation.installments,
        startMonth: getMonthKey()
      });

      appData = updateData((draft) => {
        draft.expenses.push(...expensesToAdd);
        draft.purchaseHistory.push({
          ...lastEvaluation,
          action: 'confirmed',
          date: new Date().toISOString()
        });
        return draft;
      });

      const msg =
        lastEvaluation.installments > 1
          ? `${lastEvaluation.installments} parcelas lançadas nas Despesas Fixas.`
          : 'Compra registrada nas Despesas Fixas.';
      renderOverview();
      resetEvaluator();
      switchTab('overview');
      showToast(msg);
    }

    if (e.target.id === 'btnGiveUpPurchase') {
      appData = updateData((draft) => {
        draft.girlsMathSavedTotal += lastEvaluation.totalAmount;
        draft.purchaseHistory.push({
          ...lastEvaluation,
          action: 'saved',
          date: new Date().toISOString()
        });
        return draft;
      });

      renderOverview();
      showToast(`+${formatCurrency(lastEvaluation.totalAmount)} no placar Economizei na Girls Math!`);
    }

    if (e.target.id === 'btnAddToWishlist') {
      const chosenIcon = document.getElementById('verdictWishlistIcon')?.value || DEFAULT_WISHLIST_ICON;
      appData = updateData((draft) => {
        draft.wishlist.push({
          id: `wish-${Date.now()}`,
          name: lastEvaluation.name,
          targetAmount: lastEvaluation.totalAmount,
          savedAmount: 0,
          icon: chosenIcon,
          createdAt: new Date().toISOString()
        });
        return draft;
      });

      renderWishlist();
      resetEvaluator();
      switchTab('wishlist');
      showToast('Item adicionado à sua Wishlist!');
    }
  });

  // Seletor de ícones da Wishlist
  document.getElementById('iconPickerGroups').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-icon]');
    if (!btn) return;
    document.getElementById('wishSelectedIcon').value = btn.dataset.pickIcon;
    renderIconPicker();
  });

  // Criar meta na Wishlist
  document.getElementById('formWishlist').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('wishName').value.trim();
    const targetAmount = Number(document.getElementById('wishTarget').value || 0);
    const savedAmount = Number(document.getElementById('wishInitial').value || 0);
    const icon = document.getElementById('wishSelectedIcon').value || DEFAULT_WISHLIST_ICON;

    if (!name || targetAmount <= 0) return;

    appData = updateData((draft) => {
      draft.wishlist.push({
        id: `wish-${Date.now()}`,
        name,
        targetAmount,
        savedAmount: Math.max(0, savedAmount),
        icon,
        createdAt: new Date().toISOString()
      });
      return draft;
    });

    e.target.reset();
    document.getElementById('wishSelectedIcon').value = DEFAULT_WISHLIST_ICON;
    renderIconPicker();
    renderWishlist();
    showToast('Meta criada na Wishlist!');
  });

  // Aportes e exclusão na Wishlist
  const handleDepositSubmit = (e) => {
    const form = e.target.closest('[data-deposit-goal]');
    if (!form) return;
    e.preventDefault();

    const goalId = form.dataset.depositGoal;
    const input = form.querySelector('input[type="number"]');
    const deposit = Number(input?.value || 0);
    if (deposit <= 0) return;

    let completedGoalName = null;
    appData = updateData((draft) => {
      const target = draft.wishlist.find((g) => g.id === goalId);
      if (target) {
        const wasCompleted = computeWishlistProgress(target).isCompleted;
        target.savedAmount = Number(target.savedAmount || 0) + deposit;
        const nowCompleted = computeWishlistProgress(target).isCompleted;
        if (!wasCompleted && nowCompleted) {
          completedGoalName = target.name;
        }
      }
      return draft;
    });

    renderWishlist();
    if (completedGoalName) {
      const modal = document.getElementById('goalModal');
      const modalText = document.getElementById('goalModalText');
      if (modal && modalText) {
        modalText.textContent = `Você atingiu 100% da meta "${completedGoalName}"!`;
        modal.hidden = false;
      }
    } else {
      showToast(`Aporte de ${formatCurrency(deposit)} registrado!`);
    }
  };

  document.getElementById('wishlistGrid').addEventListener('submit', handleDepositSubmit);
  document.getElementById('completedWishlistGrid')?.addEventListener('submit', handleDepositSubmit);

  document.getElementById('btnCloseGoalModal')?.addEventListener('click', () => {
    const modal = document.getElementById('goalModal');
    if (modal) modal.hidden = true;
  });

  const handleRemoveGoal = (e) => {
    const btn = e.target.closest('[data-remove-goal]');
    if (!btn) return;
    const goalId = btn.dataset.removeGoal;

    appData = updateData((draft) => {
      draft.wishlist = draft.wishlist.filter((g) => g.id !== goalId);
      return draft;
    });

    renderWishlist();
    showToast('Meta removida da Wishlist.');
  };

  document.getElementById('wishlistGrid').addEventListener('click', handleRemoveGoal);
  document.getElementById('completedWishlistGrid')?.addEventListener('click', handleRemoveGoal);
}

document.addEventListener('DOMContentLoaded', () => {
  renderEvaluatorQuestions();
  renderIconPicker();
  renderAll();
  bindEvents();
});
