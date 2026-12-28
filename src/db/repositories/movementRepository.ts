import type { Database, SqlValue } from 'sql.js';
import type { Movement, MovementInput, MovementType } from '../../types/index.ts';
import { execute, queryAll } from '../query.ts';
import { asNullableNumber, asNumber, asString } from '../rows.ts';

function asMovementType(value: SqlValue | undefined): MovementType {
  return value === 'out' ? 'out' : 'in';
}

function mapMovement(row: Record<string, SqlValue>): Movement {
  return {
    id: asNumber(row.id),
    productId: asNullableNumber(row.product_id),
    productName: asString(row.product_name),
    type: asMovementType(row.type),
    quantityDelta: asNumber(row.quantity_delta),
    quantityAfter: asNumber(row.quantity_after),
    note: asString(row.note),
    createdAt: asString(row.created_at),
  };
}

export function listMovements(db: Database): Movement[] {
  return queryAll(
    db,
    `SELECT id, product_id, product_name, type, quantity_delta, quantity_after, note, created_at
     FROM movements
     ORDER BY created_at DESC, id DESC`,
  ).map(mapMovement);
}

export function insertMovement(db: Database, input: MovementInput): void {
  execute(
    db,
    `INSERT INTO movements (product_id, product_name, type, quantity_delta, quantity_after, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.productId,
      input.productName.trim(),
      input.type,
      input.quantityDelta,
      input.quantityAfter,
      input.note.trim(),
      new Date().toISOString(),
    ],
  );
}

export function insertMovementRecord(db: Database, movement: Movement): void {
  execute(
    db,
    `INSERT INTO movements (id, product_id, product_name, type, quantity_delta, quantity_after, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      movement.id,
      movement.productId,
      movement.productName.trim(),
      movement.type,
      movement.quantityDelta,
      movement.quantityAfter,
      movement.note.trim(),
      movement.createdAt,
    ],
  );
}
