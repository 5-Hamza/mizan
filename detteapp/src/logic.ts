import type { Debt, DebtStatus, PaymentMethod, SortMode, StatusFilter, Tone } from './types.ts';

export const PAYMENT_METHODS: PaymentMethod[] = ['Espèces', 'Mobile Money', 'Virement', 'Autre'];
export const TONES: Tone[] = ['Amiable', 'Ferme', 'Mise en demeure'];
export const FILTERS: StatusFilter[] = ['Tous', 'En retard', 'En cours', 'Soldé'];

export function paidAmount(debt: Debt): number {
  return debt.payments.reduce((sum, payment) => sum + payment.amount, 0);
}

export function remaining(debt: Debt): number {
  return Math.max(0, debt.total - paidAmount(debt));
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year || 0, (month || 1) - 1, day || 1);
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function atNoon(date: Date): string {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0).toISOString();
}

export function daysOverdue(debt: Debt, today = new Date()): number {
  const due = parseISODate(debt.due);
  const now = startOfDay(today);
  return Math.round((now.getTime() - due.getTime()) / 86_400_000);
}

export function debtStatus(debt: Debt, today = new Date()): DebtStatus {
  if (remaining(debt) <= 0) return 'Soldé';
  if (daysOverdue(debt, today) > 0) return 'En retard';
  return 'En cours';
}

export function reminderMark(debt: Debt, thresholds: number[], today = new Date()): string | null {
  if (debtStatus(debt, today) !== 'En retard') return null;
  const days = daysOverdue(debt, today);
  const hit = thresholds.filter((value) => value > 0 && days >= value).sort((a, b) => b - a)[0];
  return hit ? `J+${hit}` : null;
}

export function progressPercent(debt: Debt): number {
  if (debt.total <= 0) return 0;
  return Math.min(100, Math.round((paidAmount(debt) / debt.total) * 100));
}

export function summarize(debts: Debt[], today = new Date()) {
  return {
    remainingSum: debts.reduce((sum, debt) => sum + remaining(debt), 0),
    collected: debts.reduce((sum, debt) => sum + paidAmount(debt), 0),
    openCount: debts.filter((debt) => remaining(debt) > 0).length,
    lateCount: debts.filter((debt) => debtStatus(debt, today) === 'En retard').length,
  };
}

export function formatMoney(amount: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(Math.round(amount))} FCFA`;
}

export function formatDue(iso: string): string {
  const date = parseISODate(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatLongDate(date: Date): string {
  const text = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatPaymentDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date);
}

export function initials(debt: Pick<Debt, 'first' | 'last'>): string {
  return `${debt.first.charAt(0)}${debt.last.charAt(0)}`.toUpperCase();
}

export function fullName(debt: Pick<Debt, 'first' | 'last'>): string {
  return `${debt.first} ${debt.last}`.trim();
}

export function avatarIndex(id: string): number {
  if (/^\d+$/.test(id)) return Number(id) % 4;
  let sum = 0;
  for (const char of id) sum += char.charCodeAt(0);
  return sum % 4;
}

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

export function matchesQuery(debt: Debt, query: string): boolean {
  const haystack = fold(`${debt.first} ${debt.last} ${debt.phone} ${debt.label}`);
  return haystack.includes(fold(query.trim()));
}

export function sortDebts(debts: Debt[], mode: SortMode, today = new Date()): Debt[] {
  const copy = [...debts];
  if (mode === 'recent') {
    copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return copy;
  }
  copy.sort((a, b) => {
    const aSettled = debtStatus(a, today) === 'Soldé' ? 1 : 0;
    const bSettled = debtStatus(b, today) === 'Soldé' ? 1 : 0;
    if (aSettled !== bSettled) return aSettled - bSettled;
    return a.due.localeCompare(b.due) || b.createdAt.localeCompare(a.createdAt);
  });
  return copy;
}

export function visibleDebts(
  debts: Debt[],
  filter: StatusFilter,
  query: string,
  sort: SortMode,
  today = new Date(),
): Debt[] {
  const filtered = debts.filter(
    (debt) => (filter === 'Tous' || debtStatus(debt, today) === filter) && matchesQuery(debt, query),
  );
  return sortDebts(filtered, sort, today);
}

export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function telHref(phone: string): string {
  const digits = phoneDigits(phone);
  return `tel:${phone.trim().startsWith('+') ? '+' : ''}${digits}`;
}

export function smsHref(phone: string, body: string, ios = false): string {
  const digits = phoneDigits(phone);
  const number = `${phone.trim().startsWith('+') ? '+' : ''}${digits}`;
  return `sms:${number}${ios ? '&' : '?'}body=${encodeURIComponent(body)}`;
}

export function whatsappHref(phone: string, body: string): string {
  return `https://wa.me/${phoneDigits(phone)}?text=${encodeURIComponent(body)}`;
}

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
