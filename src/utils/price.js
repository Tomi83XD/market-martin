const priceFormatters = new Map();

const dateFormatter = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export function formatPrice(value, currency = 'ARS') {
  if (!priceFormatters.has(currency)) {
    priceFormatters.set(
      currency,
      new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    );
  }
  return priceFormatters.get(currency).format(value);
}

export function formatDate(value) {
  if (!value) return 'Recién';
  const date = typeof value?.toDate === 'function' ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? 'Recién' : dateFormatter.format(date);
}

export function parseDecimal(input) {
  let text = String(input ?? '').trim().replace(/\s/g, '');
  if (!text) return null;
  if (text.includes(',')) text = text.replace(/\./g, '').replace(',', '.');
  if (!/^-?\d*\.?\d+$/.test(text) && !/^-?\d+\.$/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function parsePrice(input) {
  const value = parseDecimal(input);
  if (value === null || value < 0) return null;
  return round2(value);
}

export const applyPercent = (price, percent) => Math.max(0, round2(price * (1 + percent / 100)));

export const toEditableString = (value) => String(value).replace('.', ',');

export const normalizeText = (text) =>
  String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
