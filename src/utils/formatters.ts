const currencyFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
});

const quantityFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return currencyFormatter.format(value);
}

export function formatQuantity(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return quantityFormatter.format(value);
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `${percentFormatter.format(value)} %`;
}

export function formatDelta(value: number): string {
  const formatted = formatQuantity(Math.abs(value));
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `−${formatted}`;
  return formatted;
}

export function countLabel(count: number, singular: string, plural: string): string {
  return `${formatQuantity(count)} ${count === 1 ? singular : plural}`;
}

export function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return dateFormatter.format(new Date(year, month - 1, day));
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return formatDate(value);
  return dateTimeFormatter.format(date);
}

export function formatInputNumber(value: number): string {
  if (!Number.isFinite(value)) return '';
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 2,
    useGrouping: false,
  }).format(value);
}

export function todayDateInput(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toDateInputValue(value: string): string {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  return match?.[1] ?? todayDateInput();
}

export function displayText(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : '—';
}
