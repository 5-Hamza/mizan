import { describe, expect, it } from 'vitest';
import { buildExampleProducts } from '../db/seed.ts';
import { DEFAULT_ZAKAT_SETTINGS } from '../db/repositories/settingsRepository.ts';
import {
  NISAB_NOT_REACHED_MESSAGE,
  calculateZakat,
  lineValue,
  roundMoney,
  summarizeStock,
  totalQuantity,
  totalStockValue,
} from './calculations.ts';
import { isLowStock } from './products.ts';

describe('arrondi et valeur de stock', () => {
  it('arrondit au centime le plus proche', () => {
    expect(roundMoney(1.005)).toBe(1.01);
    expect(roundMoney(1.004)).toBe(1);
    expect(roundMoney(-1.005)).toBe(-1.01);
    expect(roundMoney(30.864)).toBe(30.86);
    expect(roundMoney(Number.NaN)).toBe(0);
  });

  it('calcule la valeur de ligne et le total sans dérive binaire', () => {
    expect(lineValue(3, 0.1)).toBe(0.3);
    expect(
      totalStockValue([
        { quantity: 1, unitPrice: 0.1 },
        { quantity: 1, unitPrice: 0.2 },
      ]),
    ).toBe(0.3);
    expect(totalQuantity([{ quantity: 2, unitPrice: 1 }, { quantity: 5, unitPrice: 1 }])).toBe(7);
  });

  it('résume un stock vide', () => {
    expect(summarizeStock([])).toEqual({ productCount: 0, totalQuantity: 0, totalValue: 0 });
  });

  it('ne modifie pas le tableau reçu', () => {
    const lines = [{ quantity: 2, unitPrice: 10 }];
    totalStockValue(lines);
    expect(lines).toEqual([{ quantity: 2, unitPrice: 10 }]);
  });
});

describe('zakat', () => {
  it('utilise la phrase prévue quand le nisab n’est pas atteint', () => {
    expect(NISAB_NOT_REACHED_MESSAGE).toBe(
      "Le Nisab n'est pas atteint, aucune Zakat n'est due.",
    );
  });

  it('ne calcule rien sous le nisab', () => {
    const result = calculateZakat({
      enabled: true,
      stockValue: 4999.99,
      ratePercent: 2.5,
      nisab: 5000,
    });
    expect(result.nisabReached).toBe(false);
    expect(result.amount).toBe(0);
  });

  it('atteint le nisab dès l’égalité', () => {
    const result = calculateZakat({
      enabled: true,
      stockValue: 5000,
      ratePercent: 2.5,
      nisab: 5000,
    });
    expect(result.nisabReached).toBe(true);
    expect(result.amount).toBe(125);
  });

  it('applique le taux au-dessus du nisab', () => {
    const result = calculateZakat({
      enabled: true,
      stockValue: 10_000,
      ratePercent: 2.5,
      nisab: 5000,
    });
    expect(result.amount).toBe(250);
  });

  it('reste à zéro quand le calcul est désactivé', () => {
    const result = calculateZakat({
      enabled: false,
      stockValue: 10_000,
      ratePercent: 2.5,
      nisab: 5000,
    });
    expect(result.enabled).toBe(false);
    expect(result.nisabReached).toBe(true);
    expect(result.amount).toBe(0);
  });

  it('ignore un taux nul ou invalide', () => {
    expect(
      calculateZakat({ enabled: true, stockValue: 8000, ratePercent: 0, nisab: 1000 }).amount,
    ).toBe(0);
    expect(
      calculateZakat({ enabled: true, stockValue: 8000, ratePercent: Number.NaN, nisab: 1000 }).amount,
    ).toBe(0);
  });

  it('arrondit un produit de taux non trivial', () => {
    expect(
      calculateZakat({ enabled: true, stockValue: 1234.56, ratePercent: 2.5, nisab: 100 }).amount,
    ).toBe(30.86);
  });
});

describe('inventaire d’exemple', () => {
  const products = buildExampleProducts('2026-12-11');

  it('vaut 1 548,20 €, sous le nisab par défaut, avec des alertes', () => {
    expect(totalStockValue(products)).toBe(1548.2);
    expect(totalStockValue(products)).toBeLessThan(DEFAULT_ZAKAT_SETTINGS.nisab);
    expect(products.some(isLowStock)).toBe(true);
    expect(products.some((product) => product.quantity === 0)).toBe(true);
    expect(
      calculateZakat({
        enabled: true,
        stockValue: totalStockValue(products),
        ratePercent: DEFAULT_ZAKAT_SETTINGS.ratePercent,
        nisab: DEFAULT_ZAKAT_SETTINGS.nisab,
      }).nisabReached,
    ).toBe(false);
  });
});
