import { useState, type FormEvent } from 'react';
import type { Product } from '../../types/index.ts';
import { toErrorMessage } from '../../db/errors.ts';
import { countLabel } from '../../utils/formatters.ts';
import { parseAdjustmentDraft } from '../../utils/validation.ts';
import { Button } from '../ui/Button.tsx';
import { Input } from '../ui/Input.tsx';

interface AdjustStockFormProps {
  product: Product;
  onSubmit: (direction: 'in' | 'out', quantity: number, note: string) => Promise<void>;
  onCancel: () => void;
}

export function AdjustStockForm({ product, onSubmit, onCancel }: AdjustStockFormProps) {
  const [direction, setDirection] = useState<'in' | 'out'>('in');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [quantityError, setQuantityError] = useState<string | undefined>();
  const [noteError, setNoteError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const parsedPreview = parseAdjustmentDraft({
    direction,
    quantity,
    note,
    available: product.quantity,
  });
  const preview =
    parsedPreview.quantity === null
      ? null
      : product.quantity + (direction === 'in' ? parsedPreview.quantity : -parsedPreview.quantity);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseAdjustmentDraft({ direction, quantity, note, available: product.quantity });
    setQuantityError(parsed.errors.quantity);
    setNoteError(parsed.errors.note);
    setFormError(null);
    if (parsed.quantity === null) return;
    setSaving(true);
    try {
      await onSubmit(direction, parsed.quantity, parsed.note);
    } catch (caught) {
      setFormError(toErrorMessage(caught));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="mb-4 text-sm text-ink-soft">
        Stock actuel de {product.name} : {countLabel(product.quantity, 'article', 'articles')}.
      </p>
      {formError ? (
        <p role="alert" className="mb-4 rounded-xl bg-[#fde8ee] px-3 py-2 text-sm text-[#9f1239]">
          {formError}
        </p>
      ) : null}
      <fieldset className="mb-4">
        <legend className="mb-2 text-sm font-medium text-ink">Type de mouvement</legend>
        <div className="flex flex-wrap gap-4">
          <label className="inline-flex min-h-11 items-center gap-2">
            <input
              type="radio"
              name="direction"
              value="in"
              checked={direction === 'in'}
              onChange={() => setDirection('in')}
              data-autofocus="true"
            />
            Entrée
          </label>
          <label className="inline-flex min-h-11 items-center gap-2">
            <input
              type="radio"
              name="direction"
              value="out"
              checked={direction === 'out'}
              onChange={() => setDirection('out')}
            />
            Sortie
          </label>
        </div>
      </fieldset>
      <div className="grid gap-4">
        <Input
          label="Quantité"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          error={quantityError}
          inputMode="numeric"
          required
        />
        <Input
          label="Note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          error={noteError}
          maxLength={180}
          hint="Optionnelle. Par exemple : livraison, vente, casse."
        />
      </div>
      {preview !== null ? (
        <p className="mt-4 text-sm text-ink-soft">
          Stock après opération : {countLabel(preview, 'article', 'articles')}.
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Annuler
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Enregistrement…' : 'Enregistrer le mouvement'}
        </Button>
      </div>
    </form>
  );
}
