/**
 * GIRLS MATH — GERENCIAMENTO DE PERSISTÊNCIA (assets/js/storage.js)
 * Armazena estado completo no localStorage na chave '@girlsmath:data' (RF05 / RNF01).
 */

export const STORAGE_KEY = '@girlsmath:data';

/**
 * Gera um seed inicial realista para a primeira visita.
 */
export function createSeedData() {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  return {
    version: 1,
    userName: 'Visitante',
    savedBalance: 3200, // Saldo Livre Guardado (S_l) inicial
    girlsMathSavedTotal: 489.9, // Placar "Economizei na Girls Math"
    incomes: [
      {
        id: 'inc-1',
        title: 'Salário Mensal',
        amount: 4800,
        type: 'fixed', // 'fixed' (Renda Fixa) | 'eventual' (Entrada Eventual)
        month: currentMonth,
        createdAt: now.toISOString()
      },
      {
        id: 'inc-2',
        title: 'Freela de Consultoria',
        amount: 650,
        type: 'eventual',
        month: currentMonth,
        createdAt: now.toISOString()
      }
    ],
    expenses: [
      {
        id: 'exp-1',
        title: 'Aluguel + Condomínio',
        amount: 1650,
        type: 'fixed', // 'fixed' (Despesa Fixa) | 'variable' (Despesa Variável)
        month: currentMonth,
        installment: null,
        createdAt: now.toISOString()
      },
      {
        id: 'exp-2',
        title: 'Academia & Bem-Estar',
        amount: 189.9,
        type: 'fixed',
        month: currentMonth,
        installment: null,
        createdAt: now.toISOString()
      },
      {
        id: 'exp-3',
        title: 'Internet & Celular',
        amount: 149.9,
        type: 'fixed',
        month: currentMonth,
        installment: null,
        createdAt: now.toISOString()
      },
      {
        id: 'exp-4',
        title: 'Lazer & Skincare',
        amount: 320,
        type: 'variable',
        month: currentMonth,
        installment: null,
        createdAt: now.toISOString()
      }
    ],
    wishlist: [
      {
        id: 'wish-1',
        name: 'Perfume Floral Signature',
        targetAmount: 550,
        savedAmount: 275,
        icon: 'sparkles',
        createdAt: now.toISOString()
      },
      {
        id: 'wish-2',
        name: 'Viagem Fim de Semana',
        targetAmount: 1800,
        savedAmount: 450,
        icon: 'plane',
        createdAt: now.toISOString()
      }
    ],
    purchaseHistory: []
  };
}

/**
 * Valida a estrutura mínima de um objeto de dados do Girls Math.
 * @param {unknown} data
 * @returns {boolean}
 */
export function isValidGirlsMathData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;

  const hasValidArrays =
    Array.isArray(data.incomes) &&
    Array.isArray(data.expenses) &&
    Array.isArray(data.wishlist);

  const hasValidNumbers =
    typeof data.savedBalance === 'number' &&
    Number.isFinite(data.savedBalance) &&
    typeof data.girlsMathSavedTotal === 'number' &&
    Number.isFinite(data.girlsMathSavedTotal);

  const hasValidUser = typeof data.userName === 'string';

  return hasValidArrays && hasValidNumbers && hasValidUser;
}

/**
 * Lê os dados do localStorage. Caso não existam ou estejam corrompidos,
 * inicializa com o seed realista e persiste.
 */
export function loadData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      saveData(seed);
      return seed;
    }

    const parsed = JSON.parse(raw);
    if (!isValidGirlsMathData(parsed)) {
      const seed = createSeedData();
      saveData(seed);
      return seed;
    }

    return parsed;
  } catch {
    const seed = createSeedData();
    saveData(seed);
    return seed;
  }
}

/**
 * Salva os dados no localStorage.
 * @param {object} data
 * @returns {boolean}
 */
export function saveData(data) {
  if (!isValidGirlsMathData(data)) {
    return false;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/**
 * Atualiza parcialmente os dados existentes e persiste.
 * @param {(current: object) => object} updater
 */
export function updateData(updater) {
  const current = loadData();
  const next = updater(structuredClone(current));
  saveData(next);
  return next;
}

/**
 * Exporta os dados atuais como download de arquivo .json.
 */
export function exportDataAsJson() {
  const data = loadData();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `girls-math-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Valida e importa um arquivo .json para o localStorage.
 * @param {File} file
 * @returns {Promise<{ ok: boolean, data?: object, error?: string }>}
 */
export async function importDataFromJsonFile(file) {
  if (!file) {
    return { ok: false, error: 'Nenhum arquivo selecionado.' };
  }

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);

    if (!isValidGirlsMathData(parsed)) {
      return {
        ok: false,
        error: 'Arquivo JSON inválido ou incompatível com o formato Girls Math.'
      };
    }

    const normalized = {
      ...createSeedData(),
      ...parsed,
      purchaseHistory: Array.isArray(parsed.purchaseHistory) ? parsed.purchaseHistory : []
    };

    const saved = saveData(normalized);
    if (!saved) {
      return { ok: false, error: 'Não foi possível salvar os dados no navegador.' };
    }

    return { ok: true, data: normalized };
  } catch {
    return { ok: false, error: 'Não foi possível ler o arquivo JSON.' };
  }
}
