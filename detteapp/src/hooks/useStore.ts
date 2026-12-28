import { useCallback, useEffect, useState } from 'react';
import { loadStore, saveStore } from '../storage.ts';
import type { Debt, Settings, Store } from '../types.ts';

export function useStore() {
  const [store, setStore] = useState<Store>(() => loadStore());
  const [persistError, setPersistError] = useState(false);

  useEffect(() => {
    setPersistError(!saveStore(store));
  }, [store]);

  const setDebts = useCallback((updater: (debts: Debt[]) => Debt[]) => {
    setStore((current) => ({ ...current, debts: updater(current.debts) }));
  }, []);

  const patchSettings = useCallback((patch: Partial<Settings>) => {
    setStore((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
  }, []);

  return { store, setStore, setDebts, patchSettings, persistError };
}
