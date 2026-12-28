import type { StockLine, StockTotals, ZakatInput, ZakatResult } from '../types/index.ts';

/**
 * Arrondit un montant au centime le plus proche (half-up).
 * Le léger epsilon évite qu'un nombre comme 1,005, mal représenté en binaire,
 * ne retombe sur 1,00.
 */
export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const sign = value < 0 ? -1 : 1;
  const cents = Math.round(Math.abs(value) * 100 + 1e-8);
  return (sign * cents) / 100;
}

export function lineValue(quantity: number, unitPrice: number): number {
  if (!Number.isFinite(quantity) || !Number.isFinite(unitPrice)) return 0;
  return roundMoney(quantity * unitPrice);
}

export function totalQuantity(lines: readonly StockLine[]): number {
  return lines.reduce((sum, line) => sum + (Number.isFinite(line.quantity) ? line.quantity : 0), 0);
}

/**
 * Valeur du stock = somme des valeurs de ligne déjà arrondies au centime,
 * pour que le pied de tableau soit égal à l'addition des lignes affichées.
 */
export function totalStockValue(lines: readonly StockLine[]): number {
  const cents = lines.reduce(
    (sum, line) => sum + Math.round(lineValue(line.quantity, line.unitPrice) * 100),
    0,
  );
  return cents / 100;
}

export function summarizeStock(lines: readonly StockLine[]): StockTotals {
  return {
    productCount: lines.length,
    totalQuantity: totalQuantity(lines),
    totalValue: totalStockValue(lines),
  };
}

export const NISAB_NOT_REACHED_MESSAGE =
  "Le Nisab n'est pas atteint, aucune Zakat n'est due.";

function normalizeRate(ratePercent: number): number {
  if (!Number.isFinite(ratePercent) || ratePercent <= 0) return 0;
  if (ratePercent > 100) return 100;
  return ratePercent;
}

/**
 * Calcule la zakat due sur la valeur du stock commercial.
 *
 * Règle appliquée :
 * - calcul désactivé → montant nul (le seuil reste évalué pour l'interface) ;
 * - valeur strictement inférieure au nisab → seuil non atteint, montant nul ;
 * - sinon zakat = valeur du stock × (taux / 100), arrondie au centime.
 *
 * Le nisab est inclusif : il est atteint dès que la valeur lui est égale.
 * En droit, le seuil est « atteint » à partir de cette valeur, pas seulement au-delà.
 */
export function calculateZakat(input: ZakatInput): ZakatResult {
  const stockValue = Number.isFinite(input.stockValue) ? roundMoney(input.stockValue) : 0;
  const ratePercent = normalizeRate(input.ratePercent);
  const nisab = Number.isFinite(input.nisab) ? input.nisab : Number.POSITIVE_INFINITY;
  const nisabReached = stockValue >= nisab;
  const amount = input.enabled && nisabReached ? roundMoney(stockValue * (ratePercent / 100)) : 0;

  return {
    enabled: input.enabled,
    stockValue,
    ratePercent,
    nisab: Number.isFinite(input.nisab) ? input.nisab : 0,
    nisabReached,
    amount,
  };
}
