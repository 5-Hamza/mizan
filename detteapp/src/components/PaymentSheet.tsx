import { useState } from 'react';
import { Check } from 'lucide-react';
import { formatMoney, PAYMENT_METHODS, remaining } from '../logic.ts';
import type { Debt, PaymentMethod } from '../types.ts';

export function PaymentSheet({
  debt,
  onSave,
  onCancel,
}: {
  debt: Debt;
  onSave: (amount: number, method: PaymentMethod) => boolean;
  onCancel: () => void;
}) {
  const left = remaining(debt);
  const [amount, setAmount] = useState(String(left));
  const [method, setMethod] = useState<PaymentMethod>('Espèces');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(Math.round(Number(amount)), method);
      }}
    >
      <div className="sheet-heading">
        <p className="eyebrow">PAIEMENT</p>
        <h2 id="modal-title">Enregistrer un paiement</h2>
        <p>
          Reste à payer <strong>{formatMoney(left)}</strong>
        </p>
      </div>
      <label className="field-label">
        <span className="field-name">Montant versé</span>
        <input
          className="form-input amount-input"
          type="number"
          inputMode="numeric"
          min="1"
          max={left}
          value={amount}
          autoFocus
          onChange={(event) => setAmount(event.target.value)}
          placeholder="0"
        />
        <span className="currency-suffix">FCFA</span>
      </label>
      <div className="quick-amounts">
        {[25, 50, 100].map((part) => (
          <button
            key={part}
            type="button"
            onClick={() => setAmount(String(Math.max(1, Math.round((left * part) / 100))))}
          >
            {part}%
          </button>
        ))}
      </div>
      <p className="field-title">Mode de paiement</p>
      <div className="payment-methods">
        {PAYMENT_METHODS.map((item) => (
          <button
            key={item}
            type="button"
            className={method === item ? 'chosen' : ''}
            aria-pressed={method === item}
            onClick={() => setMethod(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="sheet-actions">
        <button type="submit" className="primary-button payment-submit">
          <Check size={16} />
          Valider le paiement
        </button>
        <button type="button" className="cancel-link" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}
