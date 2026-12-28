import { PAYMENT_METHODS } from './logic.ts';
import { defaultSettings, seedDebts } from './seed.ts';
import type { Debt, Payment, Settings, Store, Templates } from './types.ts';

export const STORAGE_KEY = 'detteapp-data-v1';
export const THEME_KEY = 'detteapp-theme';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPayment(value: unknown): value is Payment {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    value.amount >= 0 &&
    typeof value.method === 'string' &&
    PAYMENT_METHODS.includes(value.method as Payment['method']) &&
    typeof value.date === 'string'
  );
}

function isDebt(value: unknown): value is Debt {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.first === 'string' &&
    value.first.trim().length > 0 &&
    typeof value.last === 'string' &&
    value.last.trim().length > 0 &&
    typeof value.phone === 'string' &&
    typeof value.label === 'string' &&
    value.label.trim().length > 0 &&
    typeof value.total === 'number' &&
    Number.isFinite(value.total) &&
    value.total >= 0 &&
    typeof value.due === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.due) &&
    Array.isArray(value.payments) &&
    value.payments.every(isPayment) &&
    typeof value.createdAt === 'string'
  );
}

function isTemplates(value: unknown): value is Templates {
  if (!isRecord(value)) return false;
  return (
    typeof value.amiable === 'string' &&
    typeof value.ferme === 'string' &&
    typeof value.miseEnDemeure === 'string'
  );
}

function isSettings(value: unknown): value is Settings {
  if (!isRecord(value)) return false;
  return (
    typeof value.ownerName === 'string' &&
    typeof value.city === 'string' &&
    typeof value.structureName === 'string' &&
    typeof value.dark === 'boolean' &&
    Array.isArray(value.reminderDays) &&
    value.reminderDays.length === 2 &&
    value.reminderDays.every(
      (day) => typeof day === 'number' && Number.isFinite(day) && day >= 0 && day <= 365,
    ) &&
    isTemplates(value.templates)
  );
}

export function isStore(value: unknown): value is Store {
  if (!isRecord(value)) return false;
  return value.version === 1 && Array.isArray(value.debts) && value.debts.every(isDebt) && isSettings(value.settings);
}

export function freshStore(today = new Date()): Store {
  return { version: 1, debts: seedDebts(today), settings: defaultSettings() };
}

export function loadStore(): Store {
  if (typeof localStorage === 'undefined') return freshStore();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshStore();
    const parsed: unknown = JSON.parse(raw);
    if (!isStore(parsed)) return freshStore();
    return parsed;
  } catch {
    return freshStore();
  }
}

export function saveStore(store: Store): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    localStorage.setItem(THEME_KEY, store.settings.dark ? 'dark' : 'light');
    return true;
  } catch {
    return false;
  }
}

export function storeFromJson(raw: string): Store | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return isStore(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
