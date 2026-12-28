import { useState, type FormEvent } from 'react';
import type { Product, ProductInput } from '../../types/index.ts';
import { toErrorMessage } from '../../db/errors.ts';
import { todayDateInput, toDateInputValue } from '../../utils/formatters.ts';
import { parseProductDraft, type ProductFieldErrors } from '../../utils/validation.ts';
import { Button } from '../ui/Button.tsx';
import { Input } from '../ui/Input.tsx';

interface ProductFormProps {
  product?: Product | null;
  categories: readonly string[];
  submitLabel: string;
  onSubmit: (input: ProductInput) => Promise<void>;
  onCancel: () => void;
}

export function ProductForm({ product, categories, submitLabel, onSubmit, onCancel }: ProductFormProps) {
  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState(product?.category ?? '');
  const [quantity, setQuantity] = useState(product ? String(product.quantity) : '');
  const [unitPrice, setUnitPrice] = useState(product ? String(product.unitPrice).replace('.', ',') : '');
  const [alertThreshold, setAlertThreshold] = useState(
    product?.alertThreshold === null || product?.alertThreshold === undefined
      ? ''
      : String(product.alertThreshold),
  );
  const [createdAt, setCreatedAt] = useState(
    product ? toDateInputValue(product.createdAt) : todayDateInput(),
  );
  const [errors, setErrors] = useState<ProductFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseProductDraft({ name, category, quantity, unitPrice, alertThreshold, createdAt });
    setErrors(parsed.errors);
    setFormError(null);
    if (!parsed.input) return;
    setSaving(true);
    try {
      await onSubmit(parsed.input);
    } catch (caught) {
      setFormError(toErrorMessage(caught));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError ? (
        <p role="alert" className="mb-4 rounded-xl bg-[#fde8ee] px-3 py-2 text-sm text-[#9f1239]">
          {formError}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Nom"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={errors.name}
            required
            data-autofocus="true"
            maxLength={120}
            autoComplete="off"
          />
        </div>
        <div className="sm:col-span-2">
          <Input
            label="Catégorie"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            error={errors.category}
            list="categories-produit"
            maxLength={80}
            placeholder="Épicerie, textile…"
          />
          <datalist id="categories-produit">
            {categories.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>
        <Input
          label="Quantité"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          error={errors.quantity}
          inputMode="numeric"
          required
        />
        <Input
          label="Prix unitaire (€)"
          value={unitPrice}
          onChange={(event) => setUnitPrice(event.target.value)}
          error={errors.unitPrice}
          inputMode="decimal"
          required
          placeholder="12,50"
        />
        <Input
          label="Date d’ajout"
          type="date"
          value={createdAt}
          onChange={(event) => setCreatedAt(event.target.value)}
          error={errors.createdAt}
          required
        />
        <Input
          label="Seuil d’alerte"
          value={alertThreshold}
          onChange={(event) => setAlertThreshold(event.target.value)}
          error={errors.alertThreshold}
          inputMode="numeric"
          hint="Optionnel. Vide : pas d’alerte. 0 : alerte seulement en rupture."
        />
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Annuler
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Enregistrement…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
