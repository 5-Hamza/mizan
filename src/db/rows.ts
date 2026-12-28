import type { SqlValue } from 'sql.js';

export function asString(value: SqlValue | undefined): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  return '';
}

export function asNumber(value: SqlValue | undefined): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'bigint') return Number(value);
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

export function asNullableNumber(value: SqlValue | undefined): number | null {
  if (value === null || value === undefined) return null;
  return asNumber(value);
}
