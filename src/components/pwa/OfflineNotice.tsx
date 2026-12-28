import { useEffect, useState } from 'react';

export function OfflineNotice() {
  const [offline, setOffline] = useState(() => !navigator.onLine);

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <p role="status" className="rounded-2xl border border-warning bg-warning-bg px-4 py-3 text-sm text-warning">
      Hors ligne. L’inventaire de cet appareil reste disponible.
    </p>
  );
}
