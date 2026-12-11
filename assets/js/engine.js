/**
 * GIRLS MATH — MOTOR DE CÁLCULO E REGRAS DE NEGÓCIO (assets/js/engine.js)
 * Lógica pura para RF01–RF11 conforme _docs_pipeline/telas/REGRAS_NEGOCIO.MD.
 */

export const PURCHASE_QUESTIONS = [
  {
    id: 'q1_routine',
    text: 'Este item otimiza tempo na sua rotina?',
    type: 'utility',
    weight: 1
  },
  {
    id: 'q2_wellbeing',
    text: 'Melhora sua saúde física ou bem-estar (academia, spa, viagens)?',
    type: 'utility',
    weight: 1
  },
  {
    id: 'q3_savings',
    text: 'Economiza tempo e reduz gastos futuros recorrentes?',
    type: 'utility',
    weight: 1
  },
  {
    id: 'q4_redundant',
    text: 'Você já possui um item equivalente em bom estado?',
    type: 'impulse',
    weight: -1
  },
  {
    id: 'q5_trend',
    text: 'A vontade de comprar foi motivada por trend de redes sociais?',
    type: 'impulse',
    weight: -1
  },
  {
    id: 'q6_alternatives',
    text: 'Existem alternativas mais acessíveis e equivalentes?',
    type: 'impulse',
    weight: -1
  }
];

/**
 * Formata valor numérico para moeda brasileira (BRL).
 * @param {number} value
 * @returns {string}
 */
export function formatCurrency(value) {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(safe);
}

/**
 * Retorna o mês atual no formato YYYY-MM.
 * @param {Date} [date]
 */
export function getMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Soma meses a uma chave YYYY-MM.
 * @param {string} monthKey
 * @param {number} offset
 */
export function addMonthsToKey(monthKey, offset) {
  const [yearStr, monthStr] = monthKey.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1 + offset, 1);
  return getMonthKey(date);
}

/**
 * Calcula os indicadores financeiros principais (RF01, RF02, RF04).
 * @param {object} data
 * @param {string} [targetMonth]
 */
export function computeFinancialSummary(data, targetMonth = getMonthKey()) {
  const incomes = Array.isArray(data?.incomes) ? data.incomes : [];
  const expenses = Array.isArray(data?.expenses) ? data.expenses : [];

  const fixedIncome = incomes
    .filter((item) => item.type === 'fixed')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const eventualIncome = incomes
    .filter((item) => item.type === 'eventual' && (!item.month || item.month === targetMonth))
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const fixedExpenses = expenses
    .filter((item) => item.type === 'fixed' && (!item.month || item.month === targetMonth))
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const variableExpenses = expenses
    .filter((item) => item.type === 'variable' && (!item.month || item.month === targetMonth))
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const savedBalance = Number(data?.savedBalance || 0);
  const girlsMathSavedTotal = Number(data?.girlsMathSavedTotal || 0);
  const freeMargin = fixedIncome - fixedExpenses;

  return {
    targetMonth,
    fixedIncome,
    eventualIncome,
    totalIncome: fixedIncome + eventualIncome,
    fixedExpenses,
    variableExpenses,
    totalExpenses: fixedExpenses + variableExpenses,
    savedBalance,
    freeMargin,
    girlsMathSavedTotal
  };
}

/**
 * Calcula a pontuação oculta das 6 perguntas (-3 a +3) (RF06).
 * @param {Record<string, boolean>} answers
 * @returns {number}
 */
export function computePurchaseScore(answers = {}) {
  return PURCHASE_QUESTIONS.reduce((score, question) => {
    const isYes = Boolean(answers[question.id]);
    return isYes ? score + question.weight : score;
  }, 0);
}

/**
 * Avalia uma compra segundo o motor "Útil ou Fútil" (RF06, RF07, RF08).
 * @param {object} params
 * @param {string} params.name
 * @param {number} params.totalAmount - V_p
 * @param {number} params.installments - N (1 a 12)
 * @param {Record<string, boolean>} params.answers
 * @param {object} params.summary - Resultado de computeFinancialSummary
 */
export function evaluatePurchase({ name, totalAmount, installments, answers, summary }) {
  const Vp = Math.max(0, Number(totalAmount || 0));
  const N = Math.min(12, Math.max(1, Math.round(Number(installments || 1))));
  const P = Vp / N;

  const Rf = summary.fixedIncome;
  const Sl = summary.savedBalance;
  const freeMargin = summary.freeMargin;

  const score = computePurchaseScore(answers);
  const isUseful = score >= 1;

  if (isUseful) {
    // RF07 — Veredito "Item Útil"
    if (N === 1) {
      const cashLimit = 0.3 * Sl;
      const approved = Sl > 0 && Vp <= cashLimit;

      if (approved) {
        return {
          name,
          totalAmount: Vp,
          installments: N,
          installmentAmount: P,
          classification: 'useful',
          approved: true,
          riskLevel: 'low',
          title: 'Item Útil — Compra à vista liberada',
          message: `O valor cabe com folga dentro de 30% do seu Saldo Livre Guardado (${formatCurrency(cashLimit)}).`,
          recommendation: 'Você pode confirmar a compra sem comprometer sua reserva.'
        };
      }

      const monthlySavingCapacity = 0.2 * freeMargin;
      const gap = Math.max(0, Vp - Math.max(0, cashLimit));
      const monthsNeeded =
        monthlySavingCapacity > 0 ? Math.ceil(gap / monthlySavingCapacity) : null;

      return {
        name,
        totalAmount: Vp,
        installments: N,
        installmentAmount: P,
        classification: 'useful',
        approved: false,
        riskLevel: 'medium',
        monthsNeeded,
        title: 'Item Útil — Vale planejar antes de pagar à vista',
        message:
          monthsNeeded !== null
            ? `Poupando 20% da sua Margem Livre (${formatCurrency(monthlySavingCapacity)}/mês), você alcança esse valor em ${monthsNeeded} ${monthsNeeded === 1 ? 'mês' : 'meses'}.`
            : 'Sua Margem Livre atual não permite poupar 20% ao mês sem ajustar despesas fixas.',
        recommendation: 'Adicione à Wishlist para acompanhar seus aportes com tranquilidade.'
      };
    }

    // Parcelado sem juros (N > 1)
    const installmentLimit = 0.2 * freeMargin;
    const approved = freeMargin > 0 && P <= installmentLimit;

    if (approved) {
      return {
        name,
        totalAmount: Vp,
        installments: N,
        installmentAmount: P,
        classification: 'useful',
        approved: true,
        riskLevel: 'low',
        title: `Item Útil — Parcelamento em ${N}x liberado`,
        message: `A parcela de ${formatCurrency(P)}/mês respeita o limite de 20% da sua Margem Livre (${formatCurrency(installmentLimit)}).`,
        recommendation: 'Ao confirmar, as parcelas serão lançadas automaticamente nas suas Despesas Fixas.'
      };
    }

    return {
      name,
      totalAmount: Vp,
      installments: N,
      installmentAmount: P,
      classification: 'useful',
      approved: false,
      riskLevel: 'medium',
      title: 'Item Útil — Recomendamos acumular entrada',
      message: `A parcela de ${formatCurrency(P)}/mês ultrapassa 20% da sua Margem Livre (${formatCurrency(Math.max(0, installmentLimit))}).`,
      recommendation: 'Acumule uma entrada na Wishlist antes de parcelar para manter seu mês leve.'
    };
  }

  // RF08 — Veredito "Item Fútil" (Pontuação <= 0)
  const isHighRisk = Sl <= 0 || P > 0.15 * Rf || Vp > 0.4 * Sl;
  const isMediumRisk =
    !isHighRisk &&
    ((P > 0.05 * Rf && P <= 0.15 * Rf) || (Vp > 0.15 * Sl && Vp <= 0.4 * Sl));

  if (isHighRisk) {
    return {
      name,
      totalAmount: Vp,
      installments: N,
      installmentAmount: P,
      classification: 'futile',
      approved: false,
      riskLevel: 'high',
      title: 'Item Fútil — Risco Alto no orçamento',
      message:
        Sl <= 0
          ? 'Seu Saldo Livre Guardado está zerado ou negativo no momento.'
          : `O impacto de ${formatCurrency(Vp)} (${N}x de ${formatCurrency(P)}) pesa acima do limite seguro para sua renda e reserva.`,
      recommendation: 'Que tal desistir da compra e somar esse valor ao seu placar Girls Math?'
    };
  }

  if (isMediumRisk) {
    return {
      name,
      totalAmount: Vp,
      installments: N,
      installmentAmount: P,
      classification: 'futile',
      approved: false,
      riskLevel: 'medium',
      title: 'Item Fútil — Risco Médio',
      message: `Este desejo representa uma fatia intermediária da sua renda ou reserva (${N}x de ${formatCurrency(P)}).`,
      recommendation: 'Você pode transformar em meta na Wishlist ou desistir para turbinar sua economia.'
    };
  }

  return {
    name,
    totalAmount: Vp,
    installments: N,
    installmentAmount: P,
    classification: 'futile',
    approved: false,
    riskLevel: 'low',
    title: 'Item Fútil — Risco Baixo',
    message: `O valor cabe com suavidade (${N}x de ${formatCurrency(P)}), mas ainda é uma compra por impulso.`,
    recommendation: 'Se decidir desistir, você soma o valor integral no placar "Economizei na Girls Math".'
  };
}

/**
 * Gera os registros de despesas fixas recorrentes para compra parcelada (RF03).
 * @param {object} params
 * @param {string} params.name
 * @param {number} params.totalAmount
 * @param {number} params.installments
 * @param {string} [params.startMonth]
 */
export function buildInstallmentExpenses({
  name,
  totalAmount,
  installments,
  startMonth = getMonthKey()
}) {
  const N = Math.min(12, Math.max(1, Math.round(Number(installments || 1))));
  const P = Number((totalAmount / N).toFixed(2));
  const nowIso = new Date().toISOString();
  const groupId = `inst-${Date.now()}`;

  const created = [];
  for (let i = 0; i < N; i += 1) {
    const month = addMonthsToKey(startMonth, i);
    created.push({
      id: `${groupId}-${i + 1}`,
      title: N > 1 ? `${name} (${i + 1}/${N})` : name,
      amount: P,
      type: 'fixed',
      month,
      installment: {
        groupId,
        current: i + 1,
        total: N
      },
      createdAt: nowIso
    });
  }

  return created;
}

/**
 * Calcula progresso, valor restante e opacidade visual do ícone da Wishlist (RF11).
 * Opacidade varia progressivamente de 0.15 (15%) até 1.0 (100%).
 * @param {object} goal
 */
export function computeWishlistProgress(goal) {
  const target = Math.max(0, Number(goal?.targetAmount || 0));
  const saved = Math.max(0, Number(goal?.savedAmount || 0));
  const ratio = target > 0 ? Math.min(1, saved / target) : 0;
  const percent = Math.round(ratio * 100);
  const remaining = Math.max(0, target - saved);
  const iconOpacity = Number((0.15 + ratio * 0.85).toFixed(2));

  return {
    target,
    saved,
    percent,
    remaining,
    iconOpacity,
    isCompleted: target > 0 && saved >= target
  };
}

/**
 * Gera projeção mês a mês com Renda Fixa e Despesas Fixas discriminadas,
 * incluindo parcelas ativas de compras avaliadas.
 * @param {object} data
 * @param {number} [monthsCount=6]
 * @param {string} [startMonth]
 */
export function computeMonthlyProjection(data, monthsCount = 6, startMonth = getMonthKey()) {
  const incomes = Array.isArray(data?.incomes) ? data.incomes : [];
  const expenses = Array.isArray(data?.expenses) ? data.expenses : [];

  const fixedIncome = incomes
    .filter((item) => item.type === 'fixed')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const recurringFixed = expenses.filter((item) => item.type === 'fixed' && !item.installment);

  const months = [];
  for (let i = 0; i < monthsCount; i += 1) {
    const month = addMonthsToKey(startMonth, i);
    const installmentItems = expenses.filter(
      (item) => item.type === 'fixed' && item.installment && item.month === month
    );
    const items = [...recurringFixed, ...installmentItems];
    const fixedExpenses = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);

    months.push({
      month,
      fixedIncome,
      fixedExpenses,
      projectedMargin: fixedIncome - fixedExpenses,
      items
    });
  }

  return months;
}

/**
 * Gera texto dinâmico de motivos com base nas respostas do questionário.
 * @param {Record<string, boolean>} answers
 * @param {'useful' | 'futile'} classification
 */
export function buildVerdictReasonText(answers = {}, classification) {
  const positiveReasons = [];
  const impulseReasons = [];

  if (answers.q1_routine) positiveReasons.push('otimiza sua rotina');
  if (answers.q2_wellbeing) positiveReasons.push('contribui para seu bem-estar');
  if (answers.q3_savings) positiveReasons.push('reduz gastos futuros');

  if (answers.q4_redundant) impulseReasons.push('você já possui item equivalente');
  if (answers.q5_trend) impulseReasons.push('foi motivada por trend de redes sociais');
  if (answers.q6_alternatives) impulseReasons.push('há alternativas mais acessíveis');

  if (classification === 'useful' && positiveReasons.length > 0) {
    return `Motivo principal: ${positiveReasons.join(', ')}.`;
  }
  if (classification === 'futile' && impulseReasons.length > 0) {
    return `Sinal de alerta: ${impulseReasons.join(', ')}.`;
  }
  return 'Análise baseada no equilíbrio entre utilidade prática e impacto no seu orçamento.';
}

