import type { Database, SqlValue } from 'sql.js';
import type { Product, ProductInput } from '../../types/index.ts';
import { execute, lastInsertId, queryAll } from '../query.ts';
import { asNullableNumber, asNumber, asString } from '../rows.ts';

const PRODUCT_COLUMNS =
  'id, name, category, quantity, unit_price, alert_threshold, created_at, updated_at';

function mapProduct(row: Record<string, SqlValue>): Product {
  return {
    id: asNumber(row.id),
    name: asString(row.name),
    category: asString(row.category),
    quantity: asNumber(row.quantity),
    unitPrice: asNumber(row.unit_price),
    alertThreshold: asNullableNumber(row.alert_threshold),
    createdAt: asString(row.created_at),
    updatedAt: asString(row.updated_at),
  };
}

export function listProducts(db: Database): Product[] {
  return queryAll(
    db,
    `SELECT ${PRODUCT_COLUMNS} FROM products ORDER BY name COLLATE NOCASE ASC, id ASC`,
  ).map(mapProduct);
}

export function findProduct(db: Database, id: number): Product | null {
  const rows = queryAll(db, `SELECT ${PRODUCT_COLUMNS} FROM products WHERE id = ?`, [id]);
  const row = rows[0];
  return row ? mapProduct(row) : null;
}

export function insertProduct(db: Database, input: ProductInput): number {
  const now = new Date().toISOString();
  execute(
    db,
    `INSERT INTO products (name, category, quantity, unit_price, alert_threshold, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.name.trim(),
      input.category.trim(),
      input.quantity,
      input.unitPrice,
      input.alertThreshold,
      input.createdAt,
      now,
    ],
  );
  return lastInsertId(db);
}

export function insertProductRecord(db: Database, product: Product): void {
  execute(
    db,
    `INSERT INTO products (id, name, category, quantity, unit_price, alert_threshold, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      product.id,
      product.name.trim(),
      product.category.trim(),
      product.quantity,
      product.unitPrice,
      product.alertThreshold,
      product.createdAt,
      product.updatedAt,
    ],
  );
}

export function updateProduct(db: Database, id: number, input: ProductInput): void {
  execute(
    db,
    `UPDATE products
     SET name = ?, category = ?, quantity = ?, unit_price = ?, alert_threshold = ?, created_at = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.name.trim(),
      input.category.trim(),
      input.quantity,
      input.unitPrice,
      input.alertThreshold,
      input.createdAt,
      new Date().toISOString(),
      id,
    ],
  );
}

export function deleteProduct(db: Database, id: number): void {
  execute(db, 'DELETE FROM products WHERE id = ?', [id]);
}
