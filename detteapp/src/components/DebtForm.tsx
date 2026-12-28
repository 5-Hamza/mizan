import type { FormEvent } from 'react';
import { formatMoney, paidAmount } from '../logic.ts';
import type { Debt } from '../types.ts';

export interface DebtDraft {
  first: string;
  last: string;
  phone: string;
  label: string;
  total: number;
  due: string;
}

function readDraft(form: HTMLFormElement): DebtDraft | null {
  const data = new FormData(form);
  const first = String(data.get('first') ?? '').trim();
  const last = String(data.get('last') ?? '').trim();
  const phone = String(data.get('phone') ?? '').trim();
  const label = String(data.get('label') ?? '').trim();
  const total = Math.round(Number(data.get('total')));
  const due = String(data.get('due') ?? '');
  if (!first || !last || !phone || !label || !Number.isFinite(total) || total < 1 || !/^\d{4}-\d{2}-\d{2}$/.test(due)) {
    return null;
  }
  return { first, last, phone, label, total, due };
}

export function DebtForm({
  debt,
  onCancel,
  onSubmit,
}: {
  debt: Debt | null;
  onCancel: () => void;
  onSubmit: (draft: DebtDraft) => void;
}) {
  const editing = debt !== null;
  const alreadyPaid = debt ? paidAmount(debt) : 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = readDraft(event.currentTarget);
    if (!draft) return;
    onSubmit(editing ? { ...draft, total: Math.max(draft.total, alreadyPaid) } : draft);
  }

  return (
    <form className="debt-form" onSubmit={handleSubmit}>
      <div className="form-section">
        <p className="eyebrow">INFORMATIONS DU CLIENT</p>
        <Field label="Prénom" name="first" placeholder="Ex. Jean" required defaultValue={debt?.first} />
        <Field label="Nom" name="last" placeholder="Ex. Dupont" required defaultValue={debt?.last} />
        <Field
          label="Téléphone"
          name="phone"
          placeholder="+225 07 00 00 00"
          required
          type="tel"
          defaultValue={debt?.phone}
        />
      </div>
      <div className="form-section">
        <p className="eyebrow">DÉTAILS DE LA DETTE</p>
        <Field
          label="Motif de la dette"
          name="label"
          placeholder="Ex. Achat de marchandises"
          required
          defaultValue={debt?.label}
        />
        <Field
          label="Montant total"
          name="total"
          placeholder="50 000"
          required
          type="number"
          defaultValue={debt ? String(debt.total) : undefined}
        />
        {editing ? <p className="field-help">Déjà payé : {formatMoney(alreadyPaid)}. Le total ne peut pas passer en dessous.</p> : null}
        <Field label="Date d’échéance" name="due" required type="date" defaultValue={debt?.due} />
      </div>
      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onCancel}>
          Annuler
        </button>
        <button type="submit" className="primary-button">
          {editing ? 'Enregistrer les modifications' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  placeholder,
  required,
  type = 'text',
  defaultValue,
}: {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
  defaultValue?: string;
}) {
  return (
    <label className="field-label">
      <span className="field-name">
        {label}
        {required ? (
          <span className="req" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </span>
      <input
        className="form-input"
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        min={type === 'number' ? '1' : undefined}
        inputMode={type === 'number' ? 'numeric' : undefined}
        defaultValue={defaultValue}
      />
      <span className="field-error">{required ? 'Ce champ est requis' : ''}</span>
    </label>
  );
}
