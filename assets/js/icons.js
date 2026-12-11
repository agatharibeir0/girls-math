/**
 * GIRLS MATH — DICIONÁRIO DE ÍCONES DA WISHLIST (assets/js/icons.js)
 * 6 categorias oficiais e 22 IDs nativos Lucide conforme REGRAS_NEGOCIO.MD (RF10).
 * Proibido upload ou URL externa de fotos nas metas (RNF01).
 */

export const WISHLIST_ICON_CATEGORIES = [
  {
    id: 'beleza-autocuidado',
    label: 'Beleza & Autocuidado',
    icons: [
      { id: 'lipstick', label: 'Batom' },
      { id: 'sparkles', label: 'Perfume/Frasco' },
      { id: 'wind', label: 'Secador/Escova' },
      { id: 'flower', label: 'Spa/Lótus' }
    ]
  },
  {
    id: 'moda-acessorios',
    label: 'Moda & Acessórios',
    icons: [
      { id: 'shopping-bag', label: 'Bolsa' },
      { id: 'footprints', label: 'Salto/Sapato' },
      { id: 'glasses', label: 'Óculos de Sol' },
      { id: 'gem', label: 'Joia/Anel' }
    ]
  },
  {
    id: 'tecnologia-eletronicos',
    label: 'Tecnologia & Eletrônicos',
    icons: [
      { id: 'smartphone', label: 'Celular' },
      { id: 'laptop', label: 'Notebook' },
      { id: 'headphones', label: 'Fone de Ouvido' },
      { id: 'camera', label: 'Câmera' }
    ]
  },
  {
    id: 'viagens-lazer',
    label: 'Viagens & Lazer',
    icons: [
      { id: 'plane', label: 'Avião' },
      { id: 'luggage', label: 'Mala' },
      { id: 'ticket', label: 'Ingresso/Show' },
      { id: 'sun', label: 'Praia/Sol' }
    ]
  },
  {
    id: 'casa-decoracao',
    label: 'Casa & Decoração',
    icons: [
      { id: 'armchair', label: 'Sofá/Poltrona' },
      { id: 'sprout', label: 'Planta' },
      { id: 'coffee', label: 'Xícara/Cafeteira' }
    ]
  },
  {
    id: 'saude-bem-estar',
    label: 'Saúde & Bem-Estar',
    icons: [
      { id: 'dumbbell', label: 'Academia/Haltere' },
      { id: 'bike', label: 'Bicicleta' },
      { id: 'book-open', label: 'Livro/Estudos' }
    ]
  }
];

export const WISHLIST_ICONS_BY_ID = WISHLIST_ICON_CATEGORIES.reduce((acc, category) => {
  for (const icon of category.icons) {
    acc[icon.id] = {
      ...icon,
      categoryId: category.id,
      categoryLabel: category.label
    };
  }
  return acc;
}, {});

export const DEFAULT_WISHLIST_ICON = 'sparkles';

/**
 * Retorna os metadados de um ícone pelo ID ou o fallback padrão.
 * @param {string} iconId
 */
export function getWishlistIcon(iconId) {
  return WISHLIST_ICONS_BY_ID[iconId] || WISHLIST_ICONS_BY_ID[DEFAULT_WISHLIST_ICON];
}
