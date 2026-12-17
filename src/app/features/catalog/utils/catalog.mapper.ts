import {
  CategorySection,
  Inscription,
  UserCatalogResponse,
} from '../../../models/catalog.models';

// Mapa de íconos por id de sector para mostrar junto al título de cada categoría
const SECTOR_ICONS: Record<number, string> = {
  1: '🌱',
  2: '🛒',
  4: '🏭',
  6: '🤝',
  7: '💻',
  10: '🍽️',
  11: '💼',
  13: '🎓',
  14: '🩺',
  17: '✈️',
  18: '♻️',
  21: '🧩',
  23: '🚀',
  24: '📈',
  32: '🧠',
  37: '🏛️',
  53: '🎙️',
  67: '🎨',
  74: '🛠️',
  76: '🌟',
  82: '📚',
};

// Agrupa las inscripciones recibidas del servicio por el id del sector de cada curso
export function mapCatalogToCategories(
  response: UserCatalogResponse
): CategorySection[] {
  const categories = new Map<number, CategorySection>();

  (response.inscriptions ?? []).forEach((inscription: Inscription) => {
    const sector = inscription?.course?.sector;
    if (!sector) {
      return;
    }

    if (!categories.has(sector.id)) {
      categories.set(sector.id, {
        sector,
        icon: SECTOR_ICONS[sector.id] ?? '📘',
        items: [],
      });
    }

    categories.get(sector.id)!.items.push(inscription);
  });

  return Array.from(categories.values());
}
