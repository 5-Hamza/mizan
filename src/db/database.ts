import initSqlJs from 'sql.js';
import type { Database, SqlJsStatic } from 'sql.js';
import schemaSql from './schema.sql?raw';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { InventoryError } from './errors.ts';
import { ensureZakatSettings } from './repositories/settingsRepository.ts';

const IDB_NAME = 'mizan';
const IDB_STORE = 'sqlite';
const IDB_KEY = 'main';

export type PersistenceMode = 'indexeddb' | 'memory';

/**
 * Base SQLite tenue en mémoire par sql.js (WASM), recopiée dans IndexedDB
 * après chaque modification. Aucun serveur : le fichier vit dans ce navigateur.
 * Si IndexedDB est indisponible, l'inventaire reste utilisable jusqu'au rechargement.
 */
let sqlPromise: Promise<SqlJsStatic> | null = null;
let instance: Database | null = null;
let opening: Promise<Database> | null = null;
let persistenceMode: PersistenceMode = 'indexeddb';
let persistenceWarning: string | null = null;
let version = 0;
let queue: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getStoreVersion(): number {
  return version;
}

export function getPersistenceMode(): PersistenceMode {
  return persistenceMode;
}

export function getPersistenceWarning(): string | null {
  return persistenceWarning;
}

function emit(): void {
  version += 1;
  for (const listener of listeners) listener();
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({ locateFile: () => wasmUrl }).catch((error: unknown) => {
      sqlPromise = null;
      throw error;
    });
  }
  return sqlPromise;
}

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB est indisponible.'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(IDB_STORE)) {
        database.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Ouverture IndexedDB impossible.'));
  });
}

async function readSnapshot(): Promise<Uint8Array | null> {
  try {
    const database = await openIdb();
    try {
      const result = await new Promise<unknown>((resolve, reject) => {
        const transaction = database.transaction(IDB_STORE, 'readonly');
        const request = transaction.objectStore(IDB_STORE).get(IDB_KEY);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('Lecture IndexedDB impossible.'));
      });
      if (result instanceof Uint8Array && result.byteLength > 0) return result;
      if (result instanceof ArrayBuffer && result.byteLength > 0) return new Uint8Array(result);
      return null;
    } finally {
      database.close();
    }
  } catch (error) {
    persistenceMode = 'memory';
    persistenceWarning =
      'Ce navigateur bloque l’enregistrement local. L’inventaire sera perdu au rechargement.';
    console.error(error);
    return null;
  }
}

async function saveSnapshot(bytes: Uint8Array): Promise<void> {
  const database = await openIdb();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(IDB_STORE, 'readwrite');
      transaction.objectStore(IDB_STORE).put(bytes, IDB_KEY);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Écriture IndexedDB impossible.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Écriture IndexedDB annulée.'));
    });
  } finally {
    database.close();
  }
}

async function persist(db: Database): Promise<void> {
  if (persistenceMode === 'memory') return;
  try {
    const exported = db.export();
    await saveSnapshot(new Uint8Array(exported));
  } catch (error) {
    persistenceMode = 'memory';
    persistenceWarning =
      'La sauvegarde locale a échoué. Les données restent disponibles jusqu’au rechargement de la page.';
    console.error(error);
  }
}

export function prepareDatabase(db: Database): void {
  db.exec(schemaSql);
  ensureZakatSettings(db);
}

async function openDatabase(): Promise<Database> {
  const SQL = await getSqlJs();
  const snapshot = await readSnapshot();
  let db: Database;

  if (snapshot) {
    let opened: Database | null = null;
    try {
      opened = new SQL.Database(snapshot);
      opened.exec('SELECT count(*) AS n FROM sqlite_master');
      prepareDatabase(opened);
      db = opened;
    } catch (error) {
      opened?.close();
      console.error(error);
      throw new InventoryError(
        'La base locale est illisible. Vous pouvez l’effacer et recommencer.',
        { cause: error },
      );
    }
  } else {
    db = new SQL.Database();
    prepareDatabase(db);
  }

  instance = db;
  await persist(db);
  return db;
}

export function getDatabase(): Promise<Database> {
  if (instance) return Promise.resolve(instance);
  if (!opening) {
    opening = openDatabase().catch((error: unknown) => {
      opening = null;
      throw error;
    });
  }
  return opening;
}

export async function mutate(task: (db: Database) => void, failureMessage: string): Promise<void> {
  await enqueue(async () => {
    const db = await getDatabase();
    db.run('BEGIN');
    try {
      task(db);
      db.run('COMMIT');
    } catch (error) {
      try {
        db.run('ROLLBACK');
      } catch {
        /* La transaction est déjà refermée. */
      }
      console.error(error);
      if (error instanceof InventoryError) throw error;
      throw new InventoryError(failureMessage, { cause: error });
    }
    await persist(db);
    emit();
  });
}

export async function swapDatabase(next: Database): Promise<void> {
  await enqueue(async () => {
    if (instance && instance !== next) instance.close();
    instance = next;
    opening = Promise.resolve(next);
    await persist(next);
    emit();
  });
}

export async function resetDatabase(): Promise<void> {
  const SQL = await getSqlJs();
  const next = new SQL.Database();
  prepareDatabase(next);
  await swapDatabase(next);
}

export async function exportDatabaseBytes(): Promise<Uint8Array> {
  const db = await getDatabase();
  return new Uint8Array(db.export());
}
