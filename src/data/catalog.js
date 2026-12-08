export const CATEGORIES = [
  { id: 'almacen', name: 'Almacén', currency: 'ARS' },
  { id: 'bebidas', name: 'Bebidas', currency: 'ARS' },
  { id: 'lacteos', name: 'Lácteos', currency: 'ARS' },
  { id: 'limpieza', name: 'Limpieza', currency: 'ARS' },
  { id: 'electronica', name: 'Electrónica', currency: 'USD' },
];

const CATEGORY_MAP = new Map(CATEGORIES.map((category) => [category.id, category]));

export const getCategory = (id) => CATEGORY_MAP.get(id) ?? { id, name: id, currency: 'ARS' };

const BASE_DATE = '2026-12-01T09:00:00.000Z';

export const INITIAL_PRODUCTS = [
  { id: 'p-001', name: 'Arroz largo fino 1 kg', category: 'almacen', price: 1850, sku: 'ALM-001' },
  { id: 'p-002', name: 'Fideos tirabuzón 500 g', category: 'almacen', price: 1290, sku: 'ALM-002' },
  { id: 'p-003', name: 'Aceite de girasol 1,5 L', category: 'almacen', price: 3450, sku: 'ALM-003' },
  { id: 'p-004', name: 'Azúcar común 1 kg', category: 'almacen', price: 1420, sku: 'ALM-004' },
  { id: 'p-005', name: 'Yerba mate 1 kg', category: 'almacen', price: 4990, sku: 'ALM-005' },
  { id: 'p-006', name: 'Harina 0000 1 kg', category: 'almacen', price: 980, sku: 'ALM-006' },
  { id: 'p-101', name: 'Agua mineral 2 L', category: 'bebidas', price: 1150, sku: 'BEB-101' },
  { id: 'p-102', name: 'Gaseosa cola 2,25 L', category: 'bebidas', price: 3200, sku: 'BEB-102' },
  { id: 'p-103', name: 'Jugo de naranja 1 L', category: 'bebidas', price: 1890, sku: 'BEB-103' },
  { id: 'p-104', name: 'Cerveza rubia lata 473 ml', category: 'bebidas', price: 1650, sku: 'BEB-104' },
  { id: 'p-105', name: 'Vino tinto Malbec 750 ml', category: 'bebidas', price: 6800, sku: 'BEB-105' },
  { id: 'p-201', name: 'Leche entera 1 L', category: 'lacteos', price: 1390, sku: 'LAC-201' },
  { id: 'p-202', name: 'Yogur bebible frutilla 1 L', category: 'lacteos', price: 2150, sku: 'LAC-202' },
  { id: 'p-203', name: 'Queso cremoso 1 kg', category: 'lacteos', price: 8900, sku: 'LAC-203' },
  { id: 'p-204', name: 'Manteca 200 g', category: 'lacteos', price: 2480, sku: 'LAC-204' },
  { id: 'p-301', name: 'Detergente 750 ml', category: 'limpieza', price: 1990, sku: 'LIM-301' },
  { id: 'p-302', name: 'Lavandina 2 L', category: 'limpieza', price: 1350, sku: 'LIM-302' },
  { id: 'p-303', name: 'Jabón en polvo 3 kg', category: 'limpieza', price: 9450, sku: 'LIM-303' },
  { id: 'p-304', name: 'Papel higiénico x4', category: 'limpieza', price: 2790, sku: 'LIM-304' },
  { id: 'p-401', name: 'Auriculares Bluetooth', category: 'electronica', price: 39.9, sku: 'ELE-401' },
  { id: 'p-402', name: 'Cargador USB-C 20 W', category: 'electronica', price: 18.5, sku: 'ELE-402' },
  { id: 'p-403', name: 'Pendrive 64 GB', category: 'electronica', price: 12.99, sku: 'ELE-403' },
  { id: 'p-404', name: 'Mouse inalámbrico', category: 'electronica', price: 21, sku: 'ELE-404' },
].map((product) => ({ ...product, updatedAt: BASE_DATE }));
