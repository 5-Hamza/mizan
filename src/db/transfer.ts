import type { BackupFile } from '../types/index.ts';
import type { Database as SqlDatabase } from 'sql.js';
import { parseBackup } from './backup.ts';
import {
  exportDatabaseBytes,
  getDatabase,
  getSqlJs,
  prepareDatabase,
  swapDatabase,
} from './database.ts';
import { InventoryError } from './errors.ts';
import { insertMovementRecord, listMovements } from './repositories/movementRepository.ts';
import { insertProductRecord, listProducts } from './repositories/productRepository.ts';
import { readZakatSettings, writeZakatSettings } from './repositories/settingsRepository.ts';
import { queryAll } from './query.ts';

function buildBackup(db: SqlDatabase): BackupFile {
  const settings = readZakatSettings(db);
  return {
    format: 'mizan-stock',
    version: 1,
    exportedAt: new Date().toISOString(),
    products: listProducts(db),
    movements: listMovements(db),
    settings: {
      zakatEnabled: settings.enabled,
      zakatRate: settings.ratePercent,
      nisabThreshold: settings.nisab,
    },
  };
}

export async function exportBackup(): Promise<BackupFile> {
  const db = await getDatabase();
  return buildBackup(db);
}

export async function exportSqlite(): Promise<Uint8Array> {
  return exportDatabaseBytes();
}

export async function importBackupText(raw: string): Promise<void> {
  const backup = parseBackup(raw);
  const SQL = await getSqlJs();
  const next = new SQL.Database();
  try {
    prepareDatabase(next);
    next.run('BEGIN');
    for (const product of backup.products) insertProductRecord(next, product);
    for (const movement of backup.movements) insertMovementRecord(next, movement);
    writeZakatSettings(next, {
      enabled: backup.settings.zakatEnabled,
      ratePercent: Math.min(100, backup.settings.zakatRate),
      nisab: backup.settings.nisabThreshold,
    });
    next.run('COMMIT');
  } catch (error) {
    try {
      next.run('ROLLBACK');
    } catch {
      /* Base neuve, transaction peut-être déjà close. */
    }
    next.close();
    if (error instanceof InventoryError) throw error;
    throw new InventoryError('Impossible d’importer ce JSON.', { cause: error });
  }
  await swapDatabase(next);
}

export async function importSqliteBytes(bytes: Uint8Array): Promise<void> {
  const SQL = await getSqlJs();
  let next: SqlDatabase;
  try {
    next = new SQL.Database(bytes);
  } catch (error) {
    throw new InventoryError('Impossible de lire cette base SQLite.', { cause: error });
  }
  try {
    const tables = queryAll(
      next,
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'products'",
    );
    if (tables.length === 0) {
      throw new InventoryError('Cette base ne contient pas de table products.');
    }
    prepareDatabase(next);
    listProducts(next);
    listMovements(next);
  } catch (error) {
    next.close();
    if (error instanceof InventoryError) throw error;
    throw new InventoryError('Impossible de lire cette base SQLite.', { cause: error });
  }
  await swapDatabase(next);
}
