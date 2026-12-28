import { Calendar, Search, SlidersHorizontal, X } from 'lucide-react';
import { FILTERS } from '../logic.ts';
import type { Debt, SortMode, StatusFilter } from '../types.ts';
import { DebtRow } from './DebtRow.tsx';

export function ListScreen({
  debts,
  filter,
  query,
  sort,
  today,
  onFilter,
  onQuery,
  onToggleSort,
  onOpen,
  onNotify,
  onCreate,
}: {
  debts: Debt[];
  filter: StatusFilter;
  query: string;
  sort: SortMode;
  today: Date;
  onFilter: (filter: StatusFilter) => void;
  onQuery: (query: string) => void;
  onToggleSort: () => void;
  onOpen: (debt: Debt) => void;
  onNotify: (debt: Debt) => void;
  onCreate: () => void;
}) {
  return (
    <section className="list-screen">
      <div className="search-box">
        <Search size={18} />
        <input
          aria-label="Rechercher un client"
          placeholder="Nom, téléphone, dette…"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
        />
        {query ? (
          <button type="button" aria-label="Effacer la recherche" onClick={() => onQuery('')}>
            <X size={17} />
          </button>
        ) : null}
        <button
          type="button"
          className="filter-button"
          aria-label="Trier les impayés"
          aria-pressed={sort === 'due'}
          onClick={onToggleSort}
        >
          <SlidersHorizontal size={18} />
        </button>
      </div>
      <div className="filter-chips" role="group" aria-label="Filtrer les impayés">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            className={filter === item ? 'filter-chip active' : 'filter-chip'}
            aria-pressed={filter === item}
            onClick={() => onFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="list-summary">
        <span>
          {debts.length} résultat{debts.length > 1 ? 's' : ''}
        </span>
        <span>
          {sort === 'due' ? 'Échéance la plus proche' : 'Ajout le plus récent'} <Calendar size={14} />
        </span>
      </div>
      {debts.length > 0 ? (
        <div className="debt-list">
          {debts.map((debt) => (
            <DebtRow
              key={debt.id}
              debt={debt}
              today={today}
              onOpen={() => onOpen(debt)}
              onNotify={() => onNotify(debt)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon">
            <Search size={27} />
          </span>
          <h3>Aucun impayé trouvé</h3>
          <p>Essayez un autre nom ou filtre, ou ajoutez votre premier impayé.</p>
          <button type="button" className="primary-button" onClick={onCreate}>
            Ajouter un impayé
          </button>
        </div>
      )}
    </section>
  );
}
