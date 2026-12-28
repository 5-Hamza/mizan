import type { StockTotals } from '../../types/index.ts';
import { countLabel, formatCurrency } from '../../utils/formatters.ts';

interface StockSummaryProps {
  totals: StockTotals;
}

export function StockSummary({ totals }: StockSummaryProps) {
  const items = [
    { label: 'Produits', value: countLabel(totals.productCount, 'référence', 'références') },
    { label: 'Articles', value: countLabel(totals.totalQuantity, 'unité', 'unités') },
    { label: 'Valeur du stock', value: formatCurrency(totals.totalValue) },
  ];

  return (
    <section aria-label="Récapitulatif du stock" className="grid gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <article key={item.label} className="panel px-5 py-4">
          <p className="text-xs font-medium tracking-[0.14em] text-ink-soft uppercase">{item.label}</p>
          <p className="mt-2 font-display text-3xl text-ink tabular-nums">{item.value}</p>
        </article>
      ))}
    </section>
  );
}
