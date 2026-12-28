import { describe, expect, it } from 'vitest';
import { parseMoney, parseInteger } from './parsers.ts';
import { formatDate } from './formatters.ts';
import { parseAdjustmentDraft, parseProductDraft } from './validation.ts';

describe('saisie', () => {
  it('lit les montants français', () => {
    expect(parseMoney('1 234,56')).toBe(1234.56);
    expect(parseMoney('12.5')).toBe(12.5);
    expect(parseMoney('')).toBeNull();
    expect(parseMoney('-1')).toBeNull();
    expect(parseInteger('03')).toBe(3);
    expect(parseInteger('1,5')).toBeNull();
  });

  it('formate une date sans décalage de fuseau', () => {
    expect(formatDate('2026-12-11')).toBe('11 décembre 2026');
  });

  it('accepte une fiche produit complète', () => {
    const parsed = parseProductDraft({
      name: ' Savon noir ',
      category: 'Maison',
      quantity: '8',
      unitPrice: '6,90',
      alertThreshold: '',
      createdAt: '2026-12-11',
    });
    expect(parsed.errors).toEqual({});
    expect(parsed.input).toEqual({
      name: 'Savon noir',
      category: 'Maison',
      quantity: 8,
      unitPrice: 6.9,
      alertThreshold: null,
      createdAt: '2026-12-11',
    });
  });

  it('refuse un nom vide, une date impossible et un prix illisible', () => {
    const parsed = parseProductDraft({
      name: '   ',
      category: '',
      quantity: '2',
      unitPrice: 'abc',
      alertThreshold: 'x',
      createdAt: '2026-02-31',
    });
    expect(parsed.input).toBeNull();
    expect(parsed.errors.name).toBeTruthy();
    expect(parsed.errors.unitPrice).toBeTruthy();
    expect(parsed.errors.alertThreshold).toBeTruthy();
    expect(parsed.errors.createdAt).toBeTruthy();
  });

  it('refuse une sortie supérieure au stock', () => {
    const parsed = parseAdjustmentDraft({
      direction: 'out',
      quantity: '5',
      note: '',
      available: 2,
    });
    expect(parsed.quantity).toBeNull();
    expect(parsed.errors.quantity).toMatch(/disponible/);
  });
});
