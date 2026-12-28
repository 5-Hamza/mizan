import { addDays, atNoon, isoDate } from './logic.ts';
import { DEFAULT_TEMPLATES } from './messages.ts';
import type { Debt, Payment, PaymentMethod, Settings } from './types.ts';

function payment(
  id: string,
  amount: number,
  method: PaymentMethod,
  daysAgo: number,
  today: Date,
): Payment {
  return { id, amount, method, date: atNoon(addDays(today, -daysAgo)) };
}

export function defaultSettings(): Settings {
  return {
    ownerName: 'Aminata',
    city: 'Abidjan',
    structureName: 'La boutique d’Aminata',
    dark: false,
    reminderDays: [7, 30],
    templates: { ...DEFAULT_TEMPLATES },
  };
}

export function seedDebts(today = new Date()): Debt[] {
  const due = (days: number) => isoDate(addDays(today, days));
  const created = (daysAgo: number) => atNoon(addDays(today, -daysAgo));
  return [
    {
      id: '1',
      first: 'Jean',
      last: 'Dupont',
      phone: '+225 07 00 00 00',
      label: 'Achat marchandise',
      total: 50_000,
      due: due(-20),
      payments: [payment('p1', 20_000, 'Espèces', 12, today)],
      createdAt: created(1),
    },
    {
      id: '2',
      first: 'Aya',
      last: 'Koné',
      phone: '+225 05 44 82 10',
      label: 'Approvisionnement',
      total: 85_000,
      due: due(15),
      payments: [
        payment('p2', 20_000, 'Mobile Money', 18, today),
        payment('p3', 15_000, 'Espèces', 4, today),
      ],
      createdAt: created(3),
    },
    {
      id: '3',
      first: 'Moussa',
      last: 'Traoré',
      phone: '+225 01 22 18 67',
      label: 'Livraison de boissons',
      total: 32_000,
      due: due(-10),
      payments: [],
      createdAt: created(5),
    },
    {
      id: '4',
      first: 'Aïcha',
      last: 'Diallo',
      phone: '+225 07 68 10 24',
      label: 'Vente en gros',
      total: 120_000,
      due: due(21),
      payments: [payment('p4', 90_000, 'Virement', 9, today)],
      createdAt: created(8),
    },
    {
      id: '5',
      first: 'Koffi',
      last: 'Yao',
      phone: '+225 05 90 45 12',
      label: 'Matériel boutique',
      total: 45_000,
      due: due(-30),
      payments: [payment('p5', 45_000, 'Espèces', 28, today)],
      createdAt: created(20),
    },
  ];
}
