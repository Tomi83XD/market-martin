import { CATEGORIES, getCategory } from '../data/catalog';

const CATEGORY_ORDER = new Map(CATEGORIES.map((category, index) => [category.id, index]));

const EXPORT_FIELDS = ['id', 'sku', 'name', 'category', 'categoryName', 'currency', 'price', 'updatedAt'];

export function buildExportRows(products) {
  return [...products]
    .sort(
      (a, b) =>
        (CATEGORY_ORDER.get(a.category) ?? 99) - (CATEGORY_ORDER.get(b.category) ?? 99) ||
        a.name.localeCompare(b.name, 'es'),
    )
    .map((product) => {
      const category = getCategory(product.category);
      return {
        id: product.id,
        sku: product.sku ?? '',
        name: product.name,
        category: product.category,
        categoryName: category.name,
        currency: category.currency,
        price: product.price,
        updatedAt: product.updatedAt,
      };
    });
}

export const toJSON = (rows) => JSON.stringify(rows, null, 2);

const escapeCsv = (value) => {
  const text = String(value ?? '');
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const toCSV = (rows) =>
  [EXPORT_FIELDS.join(','), ...rows.map((row) => EXPORT_FIELDS.map((field) => escapeCsv(row[field])).join(','))].join(
    '\n',
  );

export async function copyToClipboard(text, fallbackElement) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (!fallbackElement) return false;
    fallbackElement.select();
    return document.execCommand('copy');
  }
}

export function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
