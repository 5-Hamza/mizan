import { useEffect, useRef, useState } from 'react';
import { toErrorMessage } from '../../db/errors.ts';
import type { ZakatResult, ZakatSettings } from '../../types/index.ts';
import { NISAB_NOT_REACHED_MESSAGE } from '../../utils/calculations.ts';
import { formatCurrency, formatInputNumber, formatPercent } from '../../utils/formatters.ts';
import { parseMoney } from '../../utils/parsers.ts';
import { Input } from '../ui/Input.tsx';
import { Toggle } from '../ui/Toggle.tsx';

interface ZakatCalculatorProps {
  result: ZakatResult;
  settings: ZakatSettings;
  error: string | null;
  onChange: (patch: Partial<ZakatSettings>) => Promise<void>;
}

export function ZakatCalculator({ result, settings, error, onChange }: ZakatCalculatorProps) {
  const [pending, setPending] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  async function update(patch: Partial<ZakatSettings>) {
    setPending(true);
    setLocalError(null);
    try {
      await onChange(patch);
    } catch (caught) {
      setLocalError(toErrorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  const message = localError ?? error;

  return (
    <section aria-labelledby="zakat-titre" className="flex flex-col gap-4">
      <div className="on-dark rounded-3xl bg-moss p-5 text-cream">
        <h2 id="zakat-titre" className="font-display text-2xl">
          Zakat du stock
        </h2>
        <div className="mt-4">
          <Toggle
            tone="inverse"
            checked={settings.enabled}
            disabled={pending}
            onChange={(enabled) => {
              void update({ enabled });
            }}
            label="Calculer la zakat"
            description="Applique le taux à la valeur de tout le stock, si le nisab est atteint."
          />
        </div>
        <div className="mt-5" aria-live="polite">
          {!result.enabled ? (
            <p className="text-sm text-cream/80">Le calcul de la zakat est désactivé.</p>
          ) : !result.nisabReached ? (
            <div>
              <p className="text-base text-gold">{NISAB_NOT_REACHED_MESSAGE}</p>
              <p className="mt-2 text-sm text-cream/75">
                Valeur du stock {formatCurrency(result.stockValue)} · nisab {formatCurrency(result.nisab)}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs tracking-[0.14em] text-gold uppercase">Zakat due</p>
              <p className="mt-1 font-display text-4xl text-gold tabular-nums">{formatCurrency(result.amount)}</p>
              <p className="mt-2 text-sm text-cream/75">
                {formatCurrency(result.stockValue)} × {formatPercent(result.ratePercent)}
              </p>
            </div>
          )}
        </div>
      </div>
      {result.enabled ? (
        <ZakatFields settings={settings} disabled={pending} onSave={update} />
      ) : null}
      {message ? (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      ) : null}
    </section>
  );
}

function ZakatFields({
  settings,
  disabled,
  onSave,
}: {
  settings: ZakatSettings;
  disabled: boolean;
  onSave: (patch: Partial<ZakatSettings>) => Promise<void>;
}) {
  const [rateText, setRateText] = useState(() => formatInputNumber(settings.ratePercent));
  const [nisabText, setNisabText] = useState(() => formatInputNumber(settings.nisab));
  const [rateError, setRateError] = useState<string | undefined>();
  const [nisabError, setNisabError] = useState<string | undefined>();
  const rateFocused = useRef(false);
  const nisabFocused = useRef(false);

  useEffect(() => {
    if (!rateFocused.current) setRateText(formatInputNumber(settings.ratePercent));
  }, [settings.ratePercent]);

  useEffect(() => {
    if (!nisabFocused.current) setNisabText(formatInputNumber(settings.nisab));
  }, [settings.nisab]);

  async function commitRate() {
    const parsed = parseMoney(rateText);
    if (parsed === null || parsed > 100) {
      setRateError('Indiquez un taux entre 0 et 100 %.');
      return;
    }
    setRateError(undefined);
    if (parsed === settings.ratePercent) return;
    await onSave({ ratePercent: parsed });
    setRateText(formatInputNumber(parsed));
  }

  async function commitNisab() {
    const parsed = parseMoney(nisabText);
    if (parsed === null) {
      setNisabError('Indiquez un montant de nisab, par exemple 6000.');
      return;
    }
    setNisabError(undefined);
    if (parsed === settings.nisab) return;
    await onSave({ nisab: parsed });
    setNisabText(formatInputNumber(parsed));
  }

  return (
    <div className="panel grid gap-4 p-5">
      <Input
        label="Taux de zakat (%)"
        value={rateText}
        onChange={(event) => setRateText(event.target.value)}
        onFocus={() => {
          rateFocused.current = true;
        }}
        onBlur={() => {
          rateFocused.current = false;
          void commitRate();
        }}
        error={rateError}
        disabled={disabled}
        inputMode="decimal"
        hint="Le taux usuel de la zakat al-māl sur les biens de commerce est de 2,5 %."
      />
      <Input
        label="Seuil du nisab (€)"
        value={nisabText}
        onChange={(event) => setNisabText(event.target.value)}
        onFocus={() => {
          nisabFocused.current = true;
        }}
        onBlur={() => {
          nisabFocused.current = false;
          void commitNisab();
        }}
        error={nisabError}
        disabled={disabled}
        inputMode="decimal"
        hint="Valeur minimale imposable. À titre indicatif, le nisab correspond souvent à 85 g d’or ou 595 g d’argent : indiquez le montant en vigueur."
      />
      <p className="text-sm text-ink-soft">
        Calcul indicatif sur l’ensemble du stock, indépendamment des filtres d’affichage. Il ne remplace pas
        l’avis d’une personne compétente.
      </p>
    </div>
  );
}
