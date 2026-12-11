/**
 * GIRLS MATH — DICIONÁRIO DE ÍCONES DA WISHLIST (assets/js/icons.js)
 * Cada uma das 6 categorias oficiais possui um único ícone universal (Lucide).
 * Proibido upload ou URL externa de fotos nas metas (RNF01).
 */

export const WISHLIST_CATEGORIES = [
  {
    id: 'beleza-autocuidado',
    label: 'Beleza & Autocuidado',
    icon: 'lipstick',
    iconLabel: 'Batom'
  },
  {
    id: 'moda-acessorios',
    label: 'Moda & Acessórios',
    icon: 'shopping-bag',
    iconLabel: 'Bolsa'
  },
  {
    id: 'tecnologia-eletronicos',
    label: 'Tecnologia & Eletrônicos',
    icon: 'smartphone',
    iconLabel: 'Celular'
  },
  {
    id: 'viagens-lazer',
    label: 'Viagens & Lazer',
    icon: 'sun',
    iconLabel: 'Praia/Sol'
  },
  {
    id: 'casa-decoracao',
    label: 'Casa & Decoração',
    icon: 'armchair',
    iconLabel: 'Casa/Poltrona'
  },
  {
    id: 'saude-bem-estar',
    label: 'Saúde & Bem-Estar',
    icon: 'dumbbell',
    iconLabel: 'Academia/Haltere'
  }
];

export const DEFAULT_WISHLIST_ICON = 'lipstick';

export const WISHLIST_ICONS_BY_ID = WISHLIST_CATEGORIES.reduce((acc, category) => {
  acc[category.icon] = {
    id: category.icon,
    label: category.iconLabel,
    categoryId: category.id,
    categoryLabel: category.label
  };
  return acc;
}, {});

/**
 * Retorna os metadados do ícone universal da categoria ou o fallback padrão.
 * @param {string} iconId
 */
export function getWishlistIcon(iconId) {
  return WISHLIST_ICONS_BY_ID[iconId] || WISHLIST_ICONS_BY_ID[DEFAULT_WISHLIST_ICON];
}
