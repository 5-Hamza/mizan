import { useState } from 'react';
import type { Product } from '../../types/index.ts';
import { summarizeStock } from '../../utils/calculations.ts';
import { countLabel, formatCurrency, formatQuantity } from '../../utils/formatters.ts';
import {
  defaultSortDirection,
  emptyProductQuery,
  filterProducts,
  isQueryActive,
  sortProducts,
  type ProductQuery,
  type SortDirection,
  type SortKey,
} from '../../utils/products.ts';
import { Button } from '../ui/Button.tsx';
import { Table, TBody, Td, TFoot, Th, THead, Tr } from '../ui/Table.tsx';
import { ProductFilters } from './ProductFilters.tsx';
import { ProductRow } from './ProductRow.tsx';

interface ProductListProps {
  products: readonly Product[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onAdjust: (product: Product) => void;
  onLoadExample: () => void;
  examplePending: boolean;
}

const columns: Array<{ key: SortKey; label: string }> = [
  { key: 'name', label: 'Produit' },
  { key: 'quantity', label: 'Quantité' },
  { key: 'unitPrice', label: 'Prix unitaire' },
  { key: 'value', label: 'Valeur' },
];

export function ProductList({
  products,
  onEdit,
  onDelete,
  onAdjust,
  onLoadExample,
  examplePending,
}: ProductListProps) {
  const [query, setQuery] = useState<ProductQuery>(emptyProductQuery);
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const active = isQueryActive(query);
  const visible = sortProducts(filterProducts(products, query), sortKey, sortDirection);
  const totals = summarizeStock(visible);

  function onSort(key: SortKey) {
    if (key === sortKey) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortKey(key);
    setSortDirection(defaultSortDirection(key));
  }

  if (products.length === 0) {
    return (
      <div className="panel px-6 py-12 text-center">
        <h2 className="font-display text-3xl text-ink">Aucun produit pour le moment</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
          Ajoutez un article, ou chargez un inventaire d’exemple pour voir les totaux, les alertes et la zakat.
        </p>
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onClick={onLoadExample} disabled={examplePending}>
            {examplePending ? 'Chargement…' : 'Charger un inventaire d’exemple'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="panel min-w-0 overflow-hidden">
      <div className="border-b border-line p-4 sm:p-5">
        <ProductFilters
          products={products}
          query={query}
          onChange={setQuery}
          onReset={() => setQuery(emptyProductQuery)}
          active={active}
        />
      </div>
      <p className="px-4 pt-3 text-sm text-ink-soft lg:hidden">Faites défiler le tableau horizontalement.</p>
      <Table caption="Liste des produits en stock" className="min-w-[36rem]">
        <THead>
          <Tr>
            {columns.map((column) =>
              column.key === 'name' ? (
                <Th
                  key={column.key}
                  aria-sort={
                    sortKey === 'name' || sortKey === 'createdAt'
                      ? sortDirection === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  <div className="flex flex-col items-start">
                    <button type="button" className="inline-flex min-h-11 items-center gap-1" onClick={() => onSort('name')}>
                      Produit
                      <span aria-hidden="true">{sortKey === 'name' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}</span>
                    </button>
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center gap-1 text-sm font-normal text-ink-soft"
                      onClick={() => onSort('createdAt')}
                    >
                      Date
                      <span aria-hidden="true">
                        {sortKey === 'createdAt' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
                      </span>
                    </button>
                  </div>
                </Th>
              ) : (
                <Th
                  key={column.key}
                  aria-sort={
                    sortKey === column.key ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'
                  }
                  className="text-right"
                >
                  <button
                    type="button"
                    className="inline-flex min-h-11 w-full items-center justify-end gap-1"
                    onClick={() => onSort(column.key)}
                  >
                    {column.label}
                    <span aria-hidden="true">{sortKey === column.key ? (sortDirection === 'asc' ? '↑' : '↓') : ''}</span>
                  </button>
                </Th>
              ),
            )}
            <Th className="text-right">
              <span className="sr-only">Actions</span>
            </Th>
          </Tr>
        </THead>
        <TBody>
          {visible.length === 0 ? (
            <Tr>
              <Td colSpan={5} className="py-8 text-center text-ink-soft">
                Aucun produit ne correspond aux filtres.
              </Td>
            </Tr>
          ) : (
            visible.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                onEdit={onEdit}
                onDelete={onDelete}
                onAdjust={onAdjust}
              />
            ))
          )}
        </TBody>
        <TFoot>
          <Tr>
            <Td>
              {active ? 'Totaux affichés' : 'Totaux'}
              <span className="mt-1 block text-sm font-normal text-ink-soft">
                {countLabel(totals.productCount, 'produit', 'produits')}
                {active ? ` sur ${formatQuantity(products.length)}` : ''}
              </span>
            </Td>
            <Td className="text-right tabular-nums">{formatQuantity(totals.totalQuantity)}</Td>
            <Td />
            <Td className="text-right tabular-nums">{formatCurrency(totals.totalValue)}</Td>
            <Td />
          </Tr>
        </TFoot>
      </Table>
    </div>
  );
}
