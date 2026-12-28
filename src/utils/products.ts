import type { Product } from '../types/index.ts';
import { lineValue } from './calculations.ts';

export type StockFilter = 'all' | 'low' | 'out' | 'ok';
export type SortKey = 'name' | 'category' | 'quantity' | 'unitPrice' | 'value' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface ProductQuery {
  search: string;
  category: string;
  stock: StockFilter;
}

export const emptyProductQuery: ProductQuery = {
  search: '',
  category: '',
  stock: 'all',
};

const UNCATEGORIZED = '__none__';

export function isLowStock(product: Pick<Product, 'quantity' | 'alertThreshold'>): boolean {
  if (product.alertThreshold === null) return false;
  return product.quantity <= product.alertThreshold;
}

export function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function listCategories(products: readonly Product[]): string[] {
  const names = new Set<string>();
  for (const product of products) {
    const category = product.category.trim();
    if (category.length > 0) names.add(category);
  }
  return [...names].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
}

export function hasUncategorized(products: readonly Product[]): boolean {
  return products.some((product) => product.category.trim().length === 0);
}

export function isQueryActive(query: ProductQuery): boolean {
  return query.search.trim().length > 0 || query.category !== '' || query.stock !== 'all';
}

export function filterProducts(products: readonly Product[], query: ProductQuery): Product[] {
  const needle = fold(query.search.trim());
  return products.filter((product) => {
    if (needle.length > 0) {
      const haystack = fold(`${product.name} ${product.category}`);
      if (!haystack.includes(needle)) return false;
    }
    if (query.category === UNCATEGORIZED && product.category.trim().length > 0) return false;
    if (
      query.category !== '' &&
      query.category !== UNCATEGORIZED &&
      product.category !== query.category
    ) {
      return false;
    }
    if (query.stock === 'low' && !isLowStock(product)) return false;
    if (query.stock === 'out' && product.quantity !== 0) return false;
    if (query.stock === 'ok' && (product.quantity === 0 || isLowStock(product))) return false;
    return true;
  });
}

export function defaultSortDirection(key: SortKey): SortDirection {
  if (key === 'name' || key === 'category' || key === 'createdAt') return 'asc';
  return 'desc';
}

function compareProducts(a: Product, b: Product, key: SortKey): number {
  switch (key) {
    case 'name':
      return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
    case 'category':
      return a.category.localeCompare(b.category, 'fr', { sensitivity: 'base' });
    case 'quantity':
      return a.quantity - b.quantity;
    case 'unitPrice':
      return a.unitPrice - b.unitPrice;
    case 'value':
      return lineValue(a.quantity, a.unitPrice) - lineValue(b.quantity, b.unitPrice);
    case 'createdAt':
      return a.createdAt.localeCompare(b.createdAt);
    default:
      return 0;
  }
}

export function sortProducts(
  products: readonly Product[],
  key: SortKey,
  direction: SortDirection,
): Product[] {
  return products.toSorted((a, b) => {
    const result = compareProducts(a, b, key);
    if (result !== 0) return direction === 'asc' ? result : -result;
    return a.id - b.id;
  });
}

export { UNCATEGORIZED };
