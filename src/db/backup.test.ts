import { describe, expect, it } from 'vitest';
import type { BackupFile } from '../types/index.ts';
import { isSqliteFile, parseBackup, serializeBackup } from './backup.ts';

const backup: BackupFile = {
  format: 'mizan-stock',
  version: 1,
  exportedAt: '2026-12-11T12:00:00.000Z',
  products: [
    {
      id: 1,
      name: 'Savon',
      category: 'Maison',
      quantity: 2,
      unitPrice: 6.5,
      alertThreshold: null,
      createdAt: '2026-12-11',
      updatedAt: '2026-12-11T12:00:00.000Z',
    },
  ],
  movements: [
    {
      id: 1,
      productId: 1,
      productName: 'Savon',
      type: 'in',
      quantityDelta: 2,
      quantityAfter: 2,
      note: 'Création du produit',
      createdAt: '2026-12-11T12:00:00.000Z',
    },
  ],
  settings: { zakatEnabled: true, zakatRate: 2.5, nisabThreshold: 6000 },
};

describe('sauvegarde', () => {
  it('relit un export JSON', () => {
    expect(parseBackup(serializeBackup(backup))).toEqual(backup);
  });

  it('refuse un fichier qui n’est pas un export Mizan', () => {
    expect(() => parseBackup('{"format":"autre"}')).toThrow(/export Mizan/);
    expect(() => parseBackup('{')).toThrow(/JSON/);
  });

  it('reconnaît l’en-tête SQLite', () => {
    const bytes = new Uint8Array(16);
    bytes.set(new TextEncoder().encode('SQLite format 3\0'));
    expect(isSqliteFile(bytes)).toBe(true);
    expect(isSqliteFile(new Uint8Array([1, 2, 3]))).toBe(false);
  });
});
