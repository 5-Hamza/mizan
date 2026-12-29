import type { Product } from '../../types/index.ts';
import { lineValue } from '../../utils/calculations.ts';
import { displayText, formatCurrency, formatDate, formatQuantity } from '../../utils/formatters.ts';
import { isLowStock } from '../../utils/products.ts';
import { Button } from '../ui/Button.tsx';
import { Td, Th, Tr } from '../ui/Table.tsx';
import { StockBadge } from './StockBadge.tsx';

interface ProductRowProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onAdjust: (product: Product) => void;
}

export function ProductRow({ product, onEdit, onDelete, onAdjust }: ProductRowProps) {
  const low = isLowStock(product);
  const out = product.quantity === 0;

  return (
    <Tr className={low ? 'bg-warning-bg' : undefined}>
      <Th scope="row" className="font-medium text-ink">
        <span className="block">{product.name}</span>
        {out || low ? (
          <span className="mt-1 block">
            <StockBadge out={out} low={low} />
          </span>
        ) : null}
      </Th>
      <Td>{displayText(product.category)}</Td>
      <Td className="text-right tabular-nums">{formatQuantity(product.quantity)}</Td>
      <Td className="text-right tabular-nums">{formatCurrency(product.unitPrice)}</Td>
      <Td className="text-right tabular-nums">{formatCurrency(lineValue(product.quantity, product.unitPrice))}</Td>
      <Td className="text-right tabular-nums">
        {product.alertThreshold === null ? '—' : formatQuantity(product.alertThreshold)}
      </Td>
      <Td className="whitespace-nowrap">{formatDate(product.createdAt)}</Td>
      <Td>
        <div className="flex flex-nowrap justify-end gap-1">
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Entrée ou sortie pour ${product.name}`}
            onClick={() => onAdjust(product)}
          >
            Mouvement
          </Button>
          <Button size="sm" variant="ghost" aria-label={`Modifier ${product.name}`} onClick={() => onEdit(product)}>
            Modifier
          </Button>
          <Button
            size="sm"
            variant="quiet-danger"
            aria-label={`Supprimer ${product.name}`}
            onClick={() => onDelete(product)}
          >
            Supprimer
          </Button>
        </div>
      </Td>
    </Tr>
  );
}
