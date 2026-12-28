import type { Database, SqlValue } from 'sql.js';

export function queryAll(
  db: Database,
  sql: string,
  params: SqlValue[] = [],
): Array<Record<string, SqlValue>> {
  const statement = db.prepare(sql);
  try {
    if (params.length > 0) statement.bind(params);
    const rows: Array<Record<string, SqlValue>> = [];
    while (statement.step()) {
      rows.push(statement.getAsObject());
    }
    return rows;
  } finally {
    statement.free();
  }
}

export function execute(db: Database, sql: string, params: SqlValue[] = []): void {
  if (params.length > 0) db.run(sql, params);
  else db.run(sql);
}

export function lastInsertId(db: Database): number {
  const rows = queryAll(db, 'SELECT last_insert_rowid() AS id');
  const row = rows[0];
  if (!row) return 0;
  const id = row.id;
  return typeof id === 'number' ? id : Number(id);
}
