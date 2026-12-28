import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import {
  exportDatabaseBytes,
  getDatabase,
  getPersistenceWarning,
  getStoreVersion,
  resetDatabase,
  subscribe,
} from '../db/database.ts';
import { toErrorMessage } from '../db/errors.ts';
import {
  adjustStock,
  createProduct,
  loadExampleInventory,
  removeProduct,
  updateProductDetails,
} from '../db/inventory.ts';
import { listMovements } from '../db/repositories/movementRepository.ts';
import { listProducts } from '../db/repositories/productRepository.ts';
import { exportBackup, importBackupText, importSqliteBytes } from '../db/transfer.ts';
import type { Movement, Product } from '../types/index.ts';

export function useProducts() {
  const version = useSyncExternalStore(subscribe, getStoreVersion, getStoreVersion);
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [ready, setReady] = useState(false);
  const [available, setAvailable] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getDatabase()
      .then((db) => {
        if (cancelled) return;
        setProducts(listProducts(db));
        setMovements(listMovements(db));
        setError(null);
        setAvailable(true);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError(toErrorMessage(caught));
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [version, attempt]);

  const retry = useCallback(() => {
    setReady(false);
    setAttempt((current) => current + 1);
  }, []);

  return {
    products,
    movements,
    ready,
    available,
    error,
    persistenceWarning: getPersistenceWarning(),
    retry,
    createProduct,
    updateProduct: updateProductDetails,
    removeProduct,
    adjustStock,
    loadExampleInventory,
    resetDatabase,
    exportBackup,
    exportSqlite: exportDatabaseBytes,
    importBackupText,
    importSqliteBytes,
  };
}
