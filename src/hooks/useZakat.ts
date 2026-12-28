import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { getDatabase, getStoreVersion, subscribe } from '../db/database.ts';
import { toErrorMessage } from '../db/errors.ts';
import { saveZakatSettings } from '../db/inventory.ts';
import {
  DEFAULT_ZAKAT_SETTINGS,
  readZakatSettings,
} from '../db/repositories/settingsRepository.ts';
import type { ZakatResult, ZakatSettings } from '../types/index.ts';
import { calculateZakat } from '../utils/calculations.ts';

export function useZakat(stockValue: number): {
  settings: ZakatSettings;
  result: ZakatResult;
  ready: boolean;
  error: string | null;
  updateSettings: (patch: Partial<ZakatSettings>) => Promise<void>;
} {
  const version = useSyncExternalStore(subscribe, getStoreVersion, getStoreVersion);
  const [settings, setSettings] = useState<ZakatSettings>(DEFAULT_ZAKAT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getDatabase()
      .then((db) => {
        if (cancelled) return;
        setSettings(readZakatSettings(db));
        setError(null);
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
  }, [version]);

  const result = useMemo(
    () =>
      calculateZakat({
        enabled: settings.enabled,
        stockValue,
        ratePercent: settings.ratePercent,
        nisab: settings.nisab,
      }),
    [settings, stockValue],
  );

  return { settings, result, ready, error, updateSettings: saveZakatSettings };
}
