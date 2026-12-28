import { useMemo } from 'react';
import type { Product, StockTotals } from '../types/index.ts';
import { summarizeStock } from '../utils/calculations.ts';

export function useStockTotal(products: readonly Product[]): StockTotals {
  return useMemo(() => summarizeStock(products), [products]);
}
