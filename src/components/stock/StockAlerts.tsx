import type { Product } from '../../types/index.ts';
import { formatQuantity } from '../../utils/formatters.ts';
import { isLowStock } from '../../utils/products.ts';

interface StockAlertsProps {
  products: readonly Product[];
  onEdit: (product: Product) => void;
}

export function StockAlerts({ products, onEdit }: StockAlertsProps) {
  const alerts = products.filter(isLowStock);

  return (
    <section className="panel p-5" aria-labelledby="alertes-titre">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="alertes-titre" className="font-display text-2xl text-ink">
          À surveiller
        </h2>
        <p className="text-sm text-ink-soft tabular-nums">{formatQuantity(alerts.length)}</p>
      </div>
      {alerts.length === 0 ? (
        <p className="mt-3 text-sm text-ink-soft">Aucun produit sous son seuil d’alerte.</p>
      ) : (
        <ul className="mt-3 max-h-72 space-y-2 overflow-auto">
          {alerts.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => onEdit(product)}
                className="flex w-full items-center justify-between gap-3 rounded-xl bg-warning-bg px-3 py-2 text-left text-sm hover:brightness-95"
              >
                <span>
                  <span className="block font-medium text-ink">{product.name}</span>
                  <span className="text-warning">
                    {product.quantity === 0 ? 'Rupture' : 'Sous le seuil'} · seuil{' '}
                    {formatQuantity(product.alertThreshold ?? 0)}
                  </span>
                </span>
                <span className="tabular-nums text-ink">{formatQuantity(product.quantity)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
