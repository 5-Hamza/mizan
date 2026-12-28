import { formatMoney, remaining } from './logic.ts';
import type { Debt, Templates, Tone } from './types.ts';

export const DEFAULT_TEMPLATES: Templates = {
  amiable:
    'Bonjour {prenom}, petit rappel amical : il reste {montant} à régler pour {motif}. Si c’est déjà fait, ignorez ce message. Bonne journée !',
  ferme:
    'Bonjour {prenom}, le règlement de {montant} est en attente. Merci de régulariser ou de nous contacter. Cordialement, {structure}.',
  miseEnDemeure:
    '{prenom}, le solde de {montant} reste impayé. Merci d’agir rapidement. {structure}.',
};

export function fillTemplate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');
}

export function messageFor(tone: Tone, debt: Debt, structure: string, templates: Templates): string {
  const key = tone === 'Amiable' ? 'amiable' : tone === 'Ferme' ? 'ferme' : 'miseEnDemeure';
  return fillTemplate(templates[key], {
    prenom: debt.first,
    montant: formatMoney(remaining(debt)),
    motif: debt.label,
    structure,
  }).trim();
}
