import { describe, expect, it } from 'vitest';
import type { Product } from '../types/index.ts';
import { filterProducts, isLowStock, sortProducts } from './products.ts';

function product(partial: Partial<Product> & Pick<Product, 'id' | 'name'>): Product {
  return {
    category: '',
    quantity: 1,
    unitPrice: 1,
    alertThreshold: null,
    createdAt: '2026-12-11',
    updatedAt: '2026-12-11T00:00:00.000Z',
    ...partial,
  };
}

const catalog = [
  product({ id: 1, name: 'Huile d’argan', category: 'Cosmétiques', quantity: 24, unitPrice: 18.5, alertThreshold: 6 }),
  product({ id: 2, name: 'Miel de jujubier', category: 'Épicerie', quantity: 15, unitPrice: 14, alertThreshold: 4 }),
  product({ id: 3, name: 'Dattes Medjool', category: 'Épicerie', quantity: 0, unitPrice: 12.5, alertThreshold: 5 }),
];

describe('filtres et tri', () => {
  it('repère le stock sous le seuil, y compris à zéro', () => {
    expect(isLowStock(catalog[0]!)).toBe(false);
    expect(isLowStock(catalog[2]!)).toBe(true);
    expect(isLowStock(product({ id: 4, name: 'Libre', quantity: 0, alertThreshold: null }))).toBe(false);
  });

  it('cherche sans tenir compte des accents', () => {
    const found = filterProducts(catalog, { search: 'epic', category: '', stock: 'all' });
    expect(found.map((item) => item.id)).toEqual([2, 3]);
  });

  it('filtre les ruptures et trie par valeur décroissante', () => {
    const out = filterProducts(catalog, { search: '', category: '', stock: 'out' });
    expect(out.map((item) => item.name)).toEqual(['Dattes Medjool']);
    const sorted = sortProducts(catalog, 'value', 'desc');
    expect(sorted.map((item) => item.id)).toEqual([1, 2, 3]);
  });
});
