export type PaymentMethod = 'Espèces' | 'Mobile Money' | 'Virement' | 'Autre';

export interface Payment {
  id: string;
  amount: number;
  method: PaymentMethod;
  date: string;
}

export interface Debt {
  id: string;
  first: string;
  last: string;
  phone: string;
  label: string;
  total: number;
  due: string;
  payments: Payment[];
  createdAt: string;
}

export type DebtStatus = 'En retard' | 'En cours' | 'Soldé';
export type StatusFilter = 'Tous' | DebtStatus;
export type SortMode = 'due' | 'recent';
export type Tone = 'Amiable' | 'Ferme' | 'Mise en demeure';
export type Screen = 'home' | 'list' | 'detail' | 'form' | 'settings';
export type SheetKind = 'payment' | 'notify';

export interface Templates {
  amiable: string;
  ferme: string;
  miseEnDemeure: string;
}

export interface Settings {
  ownerName: string;
  city: string;
  structureName: string;
  dark: boolean;
  reminderDays: [number, number];
  templates: Templates;
}

export interface Store {
  version: 1;
  debts: Debt[];
  settings: Settings;
}
