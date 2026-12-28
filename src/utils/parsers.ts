import { roundMoney } from './calculations.ts';

export function parseInteger(raw: string): number | null {
  const compact = raw.trim().replace(/\s/g, '');
  if (!/^\d+$/.test(compact)) return null;
  const value = Number(compact);
  if (!Number.isSafeInteger(value)) return null;
  return value;
}

/** Accepte « 1 234,56 » et « 1234.56 ». Arrondit au centime. */
export function parseMoney(raw: string): number | null {
  const compact = raw.trim().replace(/\s/g, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(compact)) return null;
  const value = Number(compact);
  if (!Number.isFinite(value)) return null;
  return roundMoney(value);
}
