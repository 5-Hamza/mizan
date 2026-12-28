import type { Product } from '../../types/index.ts';
import {
  hasUncategorized,
  listCategories,
  UNCATEGORIZED,
  type ProductQuery,
  type StockFilter,
} from '../../utils/products.ts';
import { Button } from '../ui/Button.tsx';
import { Input } from '../ui/Input.tsx';
import { Select } from '../ui/Select.tsx';

interface ProductFiltersProps {
  products: readonly Product[];
  query: ProductQuery;
  onChange: (query: ProductQuery) => void;
  onReset: () => void;
  active: boolean;
}

export function ProductFilters({ products, query, onChange, onReset, active }: ProductFiltersProps) {
  const categories = listCategories(products);

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
      <Input
        label="Rechercher"
        value={query.search}
        onChange={(event) => onChange({ ...query, search: event.target.value })}
        placeholder="Nom ou catégorie"
        type="search"
      />
      <Select
        label="Catégorie"
        value={query.category}
        onChange={(event) => onChange({ ...query, category: event.target.value })}
      >
        <option value="">Toutes</option>
        {hasUncategorized(products) ? <option value={UNCATEGORIZED}>Sans catégorie</option> : null}
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </Select>
      <Select
        label="Stock"
        value={query.stock}
        onChange={(event) => onChange({ ...query, stock: event.target.value as StockFilter })}
      >
        <option value="all">Tous</option>
        <option value="low">Sous le seuil</option>
        <option value="out">Rupture</option>
        <option value="ok">Au-dessus du seuil</option>
      </Select>
      <Button variant="secondary" onClick={onReset} disabled={!active}>
        Réinitialiser
      </Button>
    </div>
  );
}
