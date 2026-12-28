import { describe, expect, it } from 'vitest';
import {
  debtStatus,
  daysOverdue,
  formatMoney,
  remaining,
  reminderMark,
  smsHref,
  summarize,
  visibleDebts,
  whatsappHref,
} from './logic.ts';
import { messageFor } from './messages.ts';
import { defaultSettings, seedDebts } from './seed.ts';
import { isStore, storeFromJson } from './storage.ts';
import type { Debt } from './types.ts';

const today = new Date(2026, 11, 13);

function debt(partial: Partial<Debt> & Pick<Debt, 'due' | 'total'>): Debt {
  return {
    id: 'x',
    first: 'Awa',
    last: 'Bamba',
    phone: '+225 01 00 00 00',
    label: 'Course',
    payments: [],
    createdAt: '2026-12-01T12:00:00.000Z',
    ...partial,
  };
}

describe('soldes et statuts', () => {
  it('calcule le reste à payer sans descendre sous zéro', () => {
    const item = debt({
      due: '2026-12-20',
      total: 10_000,
      payments: [
        { id: 'a', amount: 4_000, method: 'Espèces', date: '2026-12-02T12:00:00.000Z' },
        { id: 'b', amount: 8_000, method: 'Virement', date: '2026-12-03T12:00:00.000Z' },
      ],
    });
    expect(remaining(item)).toBe(0);
    expect(debtStatus(item, today)).toBe('Soldé');
  });

  it('marque en retard seulement après le jour d’échéance', () => {
    const dueToday = debt({ due: '2026-12-13', total: 1_000 });
    const dueYesterday = debt({ due: '2026-12-12', total: 1_000 });
    expect(daysOverdue(dueToday, today)).toBe(0);
    expect(debtStatus(dueToday, today)).toBe('En cours');
    expect(debtStatus(dueYesterday, today)).toBe('En retard');
  });

  it('signale le seuil de rappel le plus élevé atteint', () => {
    const late = debt({ due: '2026-11-01', total: 1_000 });
    expect(reminderMark(late, [7, 30], today)).toBe('J+30');
    expect(reminderMark(debt({ due: '2026-12-01', total: 1_000 }), [7, 30], today)).toBe('J+7');
    expect(reminderMark(debt({ due: '2026-12-20', total: 1_000 }), [7, 30], today)).toBeNull();
  });
});

describe('exemple Aminata', () => {
  const debts = seedDebts(today);

  it('retrouve les totaux de la démo', () => {
    const stats = summarize(debts, today);
    expect(stats.remainingSum).toBe(142_000);
    expect(stats.collected).toBe(190_000);
    expect(stats.openCount).toBe(4);
    expect(stats.lateCount).toBe(2);
  });

  it('filtre, recherche et trie', () => {
    expect(visibleDebts(debts, 'En retard', '', 'due', today).map((item) => item.first)).toEqual([
      'Jean',
      'Moussa',
    ]);
    expect(visibleDebts(debts, 'Tous', 'boisson', 'recent', today)).toHaveLength(1);
    expect(visibleDebts(debts, 'Tous', 'kone', 'recent', today).map((item) => item.first)).toEqual(['Aya']);
    expect(visibleDebts(debts, 'Tous', 'aicha', 'recent', today)).toHaveLength(1);
    expect(visibleDebts(debts, 'Tous', '', 'recent', today)[0]?.first).toBe('Jean');
    expect(visibleDebts(debts, 'Soldé', '', 'due', today).map((item) => item.last)).toEqual(['Yao']);
  });

  it('écrit une relance amiable avec le reste dû', () => {
    const jean = debts[0];
    if (!jean) throw new Error('exemple incomplet');
    const text = messageFor('Amiable', jean, defaultSettings().structureName, defaultSettings().templates);
    expect(text).toContain('Bonjour Jean');
    expect(text).toContain('Achat marchandise');
    expect(text).toContain(formatMoney(30_000));
  });
});

describe('liens et import', () => {
  it('ouvre WhatsApp et le SMS avec le numéro seul', () => {
    expect(whatsappHref('+225 07 00 00 00', 'Bonjour')).toBe(
      'https://wa.me/22507000000?text=Bonjour',
    );
    expect(smsHref('+225 07 00 00 00', 'Bonjour', false)).toBe('sms:+22507000000?body=Bonjour');
    expect(smsHref('07 00', 'Oui', true)).toBe('sms:0700&body=Oui');
  });

  it('accepte un export puis refuse un fichier incomplet', () => {
    const store = { version: 1 as const, debts: seedDebts(today), settings: defaultSettings() };
    expect(isStore(JSON.parse(JSON.stringify(store)))).toBe(true);
    expect(storeFromJson('{"version":1}')).toBeNull();
    expect(storeFromJson('pas du json')).toBeNull();
  });
});
