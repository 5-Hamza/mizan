import type { Database } from 'sql.js';
import type { ZakatSettings } from '../../types/index.ts';
import { InventoryError } from '../errors.ts';
import { execute, queryAll } from '../query.ts';
import { asString } from '../rows.ts';

const ENABLED_KEY = 'zakat_enabled';
const RATE_KEY = 'zakat_rate';
const NISAB_KEY = 'nisab_threshold';

export const DEFAULT_ZAKAT_SETTINGS: ZakatSettings = {
  enabled: false,
  ratePercent: 2.5,
  nisab: 6000,
};

export function getSetting(db: Database, key: string): string | null {
  const rows = queryAll(db, 'SELECT value FROM settings WHERE key = ?', [key]);
  const row = rows[0];
  if (!row || row.value === null || row.value === undefined) return null;
  return asString(row.value);
}

function setSetting(db: Database, key: string, value: string): void {
  execute(db, 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value]);
}

export function readZakatSettings(db: Database): ZakatSettings {
  const enabledRaw = getSetting(db, ENABLED_KEY);
  const rateRaw = getSetting(db, RATE_KEY);
  const nisabRaw = getSetting(db, NISAB_KEY);
  const rate = rateRaw === null ? DEFAULT_ZAKAT_SETTINGS.ratePercent : Number(rateRaw);
  const nisab = nisabRaw === null ? DEFAULT_ZAKAT_SETTINGS.nisab : Number(nisabRaw);

  return {
    enabled: enabledRaw === '1',
    ratePercent:
      Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : DEFAULT_ZAKAT_SETTINGS.ratePercent,
    nisab: Number.isFinite(nisab) && nisab >= 0 ? nisab : DEFAULT_ZAKAT_SETTINGS.nisab,
  };
}

export function writeZakatSettings(db: Database, settings: ZakatSettings): void {
  if (!Number.isFinite(settings.ratePercent) || settings.ratePercent < 0 || settings.ratePercent > 100) {
    throw new InventoryError('Le taux de zakat doit être compris entre 0 et 100 %.');
  }
  if (!Number.isFinite(settings.nisab) || settings.nisab < 0) {
    throw new InventoryError('Le nisab doit être un montant positif ou nul.');
  }
  setSetting(db, ENABLED_KEY, settings.enabled ? '1' : '0');
  setSetting(db, RATE_KEY, String(settings.ratePercent));
  setSetting(db, NISAB_KEY, String(settings.nisab));
}

/** Insère les clés manquantes sans écraser un réglage déjà choisi. */
export function ensureZakatSettings(db: Database): boolean {
  let changed = false;
  if (getSetting(db, ENABLED_KEY) === null) {
    setSetting(db, ENABLED_KEY, '0');
    changed = true;
  }
  if (getSetting(db, RATE_KEY) === null) {
    setSetting(db, RATE_KEY, String(DEFAULT_ZAKAT_SETTINGS.ratePercent));
    changed = true;
  }
  if (getSetting(db, NISAB_KEY) === null) {
    setSetting(db, NISAB_KEY, String(DEFAULT_ZAKAT_SETTINGS.nisab));
    changed = true;
  }
  return changed;
}
