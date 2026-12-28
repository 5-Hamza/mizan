import type { useInstallPrompt } from '../../hooks/useInstallPrompt.ts';
import { Button } from '../ui/Button.tsx';

type InstallState = ReturnType<typeof useInstallPrompt>;

export function InstallBanner({ install }: { install: InstallState }) {
  if (install.installed || install.dismissed) return null;
  if (!install.canInstall && !install.ios) return null;

  return (
    <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium text-ink">Installer Mizan</p>
        <p className="mt-1 text-sm text-ink-soft">
          {install.ios
            ? 'Dans Safari : Partager, puis « Sur l’écran d’accueil ».'
            : 'Ajoutez l’application sur l’écran d’accueil. Elle s’ouvre seule et reste utilisable hors ligne.'}
        </p>
      </div>
      <div className="flex gap-2">
        {install.canInstall ? (
          <Button
            onClick={() => {
              void install.install();
            }}
          >
            Installer
          </Button>
        ) : null}
        <Button variant="secondary" onClick={install.dismiss}>
          Plus tard
        </Button>
      </div>
    </div>
  );
}
