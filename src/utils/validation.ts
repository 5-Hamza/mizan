import type { ProductInput } from '../types/index.ts';
import { parseInteger, parseMoney } from './parsers.ts';

export interface ProductDraft {
  name: string;
  category: string;
  quantity: string;
  unitPrice: string;
  alertThreshold: string;
  createdAt: string;
}

export interface ProductFieldErrors {
  name?: string;
  category?: string;
  quantity?: string;
  unitPrice?: string;
  alertThreshold?: string;
  createdAt?: string;
}

export interface AdjustmentDraft {
  direction: 'in' | 'out';
  quantity: string;
  note: string;
  available: number;
}

export interface AdjustmentFieldErrors {
  quantity?: string;
  note?: string;
}

function isRealDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function hasFieldErrors(errors: object): boolean {
  return Object.values(errors).some((value) => typeof value === 'string' && value.length > 0);
}

export function validateProductInput(input: ProductInput): ProductFieldErrors {
  const errors: ProductFieldErrors = {};
  const name = input.name.trim();
  const category = input.category.trim();

  if (name.length === 0) errors.name = 'Le nom est obligatoire.';
  else if (name.length > 120) errors.name = 'Le nom ne peut pas dépasser 120 caractères.';

  if (category.length > 80) errors.category = 'La catégorie ne peut pas dépasser 80 caractères.';

  if (!Number.isInteger(input.quantity) || input.quantity < 0) {
    errors.quantity = 'La quantité doit être un entier positif ou nul.';
  }

  if (!Number.isFinite(input.unitPrice) || input.unitPrice < 0) {
    errors.unitPrice = 'Le prix unitaire doit être un montant positif ou nul.';
  }

  if (
    input.alertThreshold !== null &&
    (!Number.isInteger(input.alertThreshold) || input.alertThreshold < 0)
  ) {
    errors.alertThreshold = 'Le seuil doit être un entier positif ou nul.';
  }

  if (!isRealDate(input.createdAt)) {
    errors.createdAt = 'La date d’ajout est invalide.';
  }

  return errors;
}

export function parseProductDraft(draft: ProductDraft): {
  input: ProductInput | null;
  errors: ProductFieldErrors;
} {
  const errors: ProductFieldErrors = {};
  const quantity = parseInteger(draft.quantity);
  const unitPrice = parseMoney(draft.unitPrice);
  const thresholdRaw = draft.alertThreshold.trim();
  const alertThreshold = thresholdRaw.length === 0 ? null : parseInteger(draft.alertThreshold);

  if (quantity === null) errors.quantity = 'Indiquez une quantité entière, positive ou nulle.';
  if (unitPrice === null) errors.unitPrice = 'Indiquez un prix unitaire valide, par exemple 12,50.';
  if (thresholdRaw.length > 0 && alertThreshold === null) {
    errors.alertThreshold = 'Indiquez un seuil entier, ou laissez le champ vide.';
  }

  const input: ProductInput = {
    name: draft.name,
    category: draft.category,
    quantity: quantity ?? -1,
    unitPrice: unitPrice ?? -1,
    alertThreshold,
    createdAt: draft.createdAt,
  };
  const validated = validateProductInput(input);
  const merged = { ...validated, ...errors };
  if (hasFieldErrors(merged)) return { input: null, errors: merged };
  return {
    input: {
      ...input,
      name: input.name.trim(),
      category: input.category.trim(),
    },
    errors: {},
  };
}

export function parseAdjustmentDraft(draft: AdjustmentDraft): {
  quantity: number | null;
  note: string;
  errors: AdjustmentFieldErrors;
} {
  const errors: AdjustmentFieldErrors = {};
  const quantity = parseInteger(draft.quantity);
  const note = draft.note.trim();

  if (quantity === null || quantity <= 0) {
    errors.quantity = 'Indiquez une quantité entière supérieure à zéro.';
  } else if (draft.direction === 'out' && quantity > draft.available) {
    errors.quantity = `La sortie dépasse le stock disponible (${draft.available}).`;
  }

  if (note.length > 180) errors.note = 'La note ne peut pas dépasser 180 caractères.';

  if (hasFieldErrors(errors)) return { quantity: null, note, errors };
  return { quantity, note, errors };
}
