import type { Movement, Product } from '../../types/index.ts';
import { displayText, formatDateTime, formatDelta, formatQuantity } from '../../utils/formatters.ts';
import { Table, TBody, Td, Th, THead, Tr } from '../ui/Table.tsx';

interface MovementListProps {
  movements: readonly Movement[];
  products: readonly Product[];
}

export function MovementList({ movements, products }: MovementListProps) {
  const known = new Set(products.map((product) => product.id));

  if (movements.length === 0) {
    return (
      <div className="panel px-6 py-12 text-center">
        <h2 className="font-display text-3xl text-ink">Aucun mouvement</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Les entrées, sorties et suppressions apparaîtront ici.
        </p>
      </div>
    );
  }

  return (
    <div className="panel min-w-0 overflow-hidden">
      <ul className="flex flex-col gap-3 p-4 lg:hidden">
        {movements.map((movement) => {
          const removed = movement.productId === null || !known.has(movement.productId);
          return (
            <li key={movement.id} className="rounded-2xl border border-line p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium text-ink">
                  {movement.productName}
                  {removed ? <span className="ml-2 text-sm font-normal text-ink-soft">· supprimé</span> : null}
                </p>
                <p className="font-medium tabular-nums text-ink">{formatDelta(movement.quantityDelta)}</p>
              </div>
              <p className="mt-1 text-sm text-ink-soft">
                {movement.type === 'in' ? 'Entrée' : 'Sortie'}
                {' · stock '}
                {formatQuantity(movement.quantityAfter)}
              </p>
              <p className="mt-2 text-sm text-ink">{displayText(movement.note)}</p>
              <p className="mt-1 text-sm text-ink-soft">{formatDateTime(movement.createdAt)}</p>
            </li>
          );
        })}
      </ul>
      <div className="hidden lg:block">
      <Table caption="Historique des mouvements de stock">
        <THead>
          <Tr>
            <Th>Date</Th>
            <Th>Produit</Th>
            <Th>Type</Th>
            <Th className="text-right">Quantité</Th>
            <Th className="text-right">Stock après</Th>
            <Th>Note</Th>
          </Tr>
        </THead>
        <TBody>
          {movements.map((movement) => {
            const removed = movement.productId === null || !known.has(movement.productId);
            return (
              <Tr key={movement.id}>
                <Td>{formatDateTime(movement.createdAt)}</Td>
                <Td>
                  {movement.productName}
                  {removed ? <span className="ml-2 text-sm text-ink-soft">· supprimé</span> : null}
                </Td>
                <Td>{movement.type === 'in' ? 'Entrée' : 'Sortie'}</Td>
                <Td className="text-right tabular-nums">{formatDelta(movement.quantityDelta)}</Td>
                <Td className="text-right tabular-nums">{formatQuantity(movement.quantityAfter)}</Td>
                <Td>{displayText(movement.note)}</Td>
              </Tr>
            );
          })}
        </TBody>
      </Table>
      </div>
    </div>
  );
}
