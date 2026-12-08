import { collection, doc, getDocs, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { CURRENCIES } from '../data/catalog';
import { normalizeText, round2 } from '../utils/price';

const BATCH_LIMIT = 450;

export const IMPORT_TEMPLATE = {
  categories: [
    { id: 'bebidas', name: 'Bebidas', currency: 'ARS' },
    { id: 'almacen', name: 'Almacén', currency: 'ARS' },
  ],
  products: [
    {
      name: 'Coca-Cola 2.25L',
      category: 'bebidas',
      price: 3500,
      sku: 'BEB-001',
    },
    {
      name: 'Arroz largo fino 1kg',
      category: 'almacen',
      price: 1850,
      sku: 'ALM-001',
    },
  ],
};

function toSlug(text) {
  const slug = normalizeText(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'clase';
}

function normalizeCurrency(value) {
  const upper = String(value ?? 'ARS').trim().toUpperCase();
  return CURRENCIES.includes(upper) ? upper : 'ARS';
}

export function parseAndValidateCatalogJson(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { fatalError: 'El archivo no contiene un JSON válido.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { fatalError: 'El JSON debe ser un objeto con las propiedades "categories" y "products".' };
  }

  if (!Array.isArray(parsed.products)) {
    return { fatalError: 'El JSON debe incluir un array "products".' };
  }

  if (parsed.categories !== undefined && !Array.isArray(parsed.categories)) {
    return { fatalError: 'La propiedad "categories" debe ser un array.' };
  }

  const errors = [];
  const categoryMap = new Map();
  const categoryByName = new Map();

  (parsed.categories ?? []).forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      errors.push(`Categoría #${index + 1}: formato inválido.`);
      return;
    }
    const rawName = typeof item.name === 'string' ? item.name.trim() : '';
    const rawId = typeof item.id === 'string' ? item.id.trim() : '';
    const id = rawId || (rawName ? toSlug(rawName) : '');
    const name = rawName || rawId;

    if (!id || !name) {
      errors.push(`Categoría #${index + 1}: debe tener "id" o "name".`);
      return;
    }

    const category = {
      id,
      name,
      currency: normalizeCurrency(item.currency),
      autoCreated: false,
    };
    categoryMap.set(id, category);
    categoryByName.set(normalizeText(name), category);
    categoryByName.set(normalizeText(id), category);
  });

  const validProducts = [];

  parsed.products.forEach((item, index) => {
    const rowNum = index + 1;
    if (!item || typeof item !== 'object') {
      errors.push(`Artículo #${rowNum}: formato inválido.`);
      return;
    }

    const name = typeof item.name === 'string' ? item.name.trim() : '';
    const rawCategory = typeof item.category === 'string' ? item.category.trim() : '';
    const price = item.price;

    if (!name) {
      errors.push(`Artículo #${rowNum}: falta "name" válido.`);
      return;
    }
    if (!rawCategory) {
      errors.push(`Artículo #${rowNum} (${name}): falta "category" válido.`);
      return;
    }
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
      errors.push(`Artículo #${rowNum} (${name}): "price" debe ser un número mayor o igual a 0.`);
      return;
    }

    let matchedCategory = categoryMap.get(rawCategory) ?? categoryByName.get(normalizeText(rawCategory));
    if (!matchedCategory) {
      const autoId = toSlug(rawCategory);
      matchedCategory = categoryMap.get(autoId) ?? {
        id: autoId,
        name: rawCategory,
        currency: 'ARS',
        autoCreated: true,
      };
      categoryMap.set(matchedCategory.id, matchedCategory);
      categoryByName.set(normalizeText(matchedCategory.name), matchedCategory);
      categoryByName.set(normalizeText(matchedCategory.id), matchedCategory);
    }

    validProducts.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : null,
      name,
      category: matchedCategory.id,
      price: round2(price),
      sku: typeof item.sku === 'string' ? item.sku.trim() : '',
    });
  });

  const categories = Array.from(categoryMap.values());
  const autoCreatedCategories = categories.filter((c) => c.autoCreated);

  return {
    fatalError: null,
    categories,
    autoCreatedCategories,
    products: validProducts,
    errors,
  };
}

export async function importCatalogToFirestore({
  categories,
  products,
  mode,
  existingCategories = [],
  existingProducts = [],
  onProgress,
}) {
  const operations = [];

  if (mode === 'replace') {
    const [catSnap, prodSnap] = await Promise.all([
      getDocs(collection(db, 'categories')),
      getDocs(collection(db, 'products')),
    ]);

    prodSnap.forEach((d) => {
      operations.push({ type: 'delete', ref: d.ref });
    });
    catSnap.forEach((d) => {
      operations.push({ type: 'delete', ref: d.ref });
    });

    categories.forEach((cat) => {
      const ref = doc(db, 'categories', cat.id);
      operations.push({
        type: 'set',
        ref,
        data: { id: cat.id, name: cat.name, currency: cat.currency },
      });
    });

    products.forEach((prod) => {
      const ref = prod.id ? doc(db, 'products', prod.id) : doc(collection(db, 'products'));
      operations.push({
        type: 'set',
        ref,
        data: {
          id: ref.id,
          name: prod.name,
          category: prod.category,
          price: prod.price,
          sku: prod.sku,
          updatedAt: serverTimestamp(),
        },
      });
    });
  } else {
    const existingCatById = new Map(existingCategories.map((c) => [c.id, c]));
    const existingCatByName = new Map(existingCategories.map((c) => [normalizeText(c.name), c]));
    const resolvedCategoryIdMap = new Map();

    categories.forEach((cat) => {
      const existing = existingCatById.get(cat.id) ?? existingCatByName.get(normalizeText(cat.name));
      const targetId = existing ? existing.id : cat.id;
      resolvedCategoryIdMap.set(cat.id, targetId);

      if (!existing || !cat.autoCreated) {
        const ref = doc(db, 'categories', targetId);
        operations.push({
          type: 'set',
          ref,
          merge: true,
          data: {
            id: targetId,
            name: existing && cat.autoCreated ? existing.name : cat.name,
            currency: existing && cat.autoCreated ? existing.currency : cat.currency,
          },
        });
      }
    });

    const existingById = new Map(existingProducts.map((p) => [p.id, p]));
    const existingBySku = new Map(
      existingProducts.filter((p) => p.sku).map((p) => [normalizeText(p.sku), p]),
    );
    const existingByNameCat = new Map(
      existingProducts.map((p) => [`${normalizeText(p.name)}::${p.category}`, p]),
    );

    products.forEach((prod) => {
      const resolvedCategory = resolvedCategoryIdMap.get(prod.category) ?? prod.category;
      const existing =
        (prod.id && existingById.get(prod.id)) ||
        (prod.sku && existingBySku.get(normalizeText(prod.sku))) ||
        existingByNameCat.get(`${normalizeText(prod.name)}::${resolvedCategory}`);

      const ref = existing
        ? doc(db, 'products', existing.id)
        : prod.id
          ? doc(db, 'products', prod.id)
          : doc(collection(db, 'products'));

      operations.push({
        type: 'set',
        ref,
        merge: Boolean(existing),
        data: {
          id: ref.id,
          name: prod.name,
          category: resolvedCategory,
          price: prod.price,
          sku: prod.sku,
          updatedAt: serverTimestamp(),
        },
      });
    });
  }

  const totalOps = operations.length;
  const totalBatches = Math.max(1, Math.ceil(totalOps / BATCH_LIMIT));

  if (totalOps === 0) {
    onProgress?.({ currentBatch: 1, totalBatches: 1, processedOps: 0, totalOps: 0 });
    return { categoriesCount: 0, productsCount: 0, batchesCount: 0 };
  }

  for (let i = 0; i < totalBatches; i += 1) {
    const chunk = operations.slice(i * BATCH_LIMIT, (i + 1) * BATCH_LIMIT);
    const batch = writeBatch(db);

    chunk.forEach((op) => {
      if (op.type === 'delete') {
        batch.delete(op.ref);
      } else if (op.merge) {
        batch.set(op.ref, op.data, { merge: true });
      } else {
        batch.set(op.ref, op.data);
      }
    });

    await batch.commit();
    onProgress?.({
      currentBatch: i + 1,
      totalBatches,
      processedOps: Math.min((i + 1) * BATCH_LIMIT, totalOps),
      totalOps,
    });
  }

  return {
    categoriesCount: categories.length,
    productsCount: products.length,
    batchesCount: totalBatches,
  };
}
