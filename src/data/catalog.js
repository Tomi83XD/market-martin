export const CURRENCIES = ['ARS', 'USD'];

export function getCategory(categories, id) {
  return categories.find((category) => category.id === id) ?? { id, name: id || 'Sin clase', currency: 'ARS' };
}
