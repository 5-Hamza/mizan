import type { useInstallPrompt } from '../../hooks/useInstallPrompt.ts';
import type { Theme } from '../../hooks/useTheme.ts';
import { Button } from '../ui/Button.tsx';
import { MoonIcon, SunIcon } from '../ui/Icons.tsx';

type InstallState = ReturnType<typeof useInstallPrompt>;

interface MoreScreenProps {
  theme: Theme;
  install: InstallState;
  onToggleTheme: () => void;
  onExportJson: () => void;
  onExportDb: () => void;
  onImport: () => void;
  onReset: () => void;
}

export function MoreScreen({
  theme,
  install,
  onToggleTheme,
  onExportJson,
  onExportDb,
  onImport,
  onReset,
}: MoreScreenProps) {
  return (
    <div className="flex flex-col gap-4">
      <section className="panel p-5">
        <h2 className="font-display text-2xl text-ink">Sur l’écran d’accueil</h2>
        {install.installed ? (
          <p className="mt-2 text-sm text-ink-soft">Mizan est ouverte comme application sur cet appareil.</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-ink-soft">
              {install.ios
                ? 'Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».'
                : 'Ouvrez le menu du navigateur et choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».'}
            </p>
            {install.canInstall ? (
              <Button
                className="mt-4"
                onClick={() => {
                  void install.install();
                }}
              >
                Installer Mizan
              </Button>
            ) : null}
          </>
        )}
        <p className="mt-3 text-sm text-ink-soft">
          Une fois installée, Mizan s’ouvre sans la barre du navigateur et l’inventaire reste lisible hors ligne.
        </p>
      </section>

      <section className="panel p-5">
        <h2 className="font-display text-2xl text-ink">Apparence</h2>
        <Button variant="secondary" className="mt-4 w-full" onClick={onToggleTheme} aria-pressed={theme === 'dark'}>
          {theme === 'dark' ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
          {theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
        </Button>
      </section>

      <section className="panel p-5">
        <h2 className="font-display text-2xl text-ink">Données locales</h2>
        <p className="mt-2 text-sm text-ink-soft">
          L’inventaire est enregistré dans ce navigateur. L’export permet de le copier ailleurs.
        </p>
        <div className="mt-4 grid gap-2">
          <Button variant="secondary" onClick={onExportJson}>
            Exporter JSON
          </Button>
          <Button variant="secondary" onClick={onExportDb}>
            Exporter la base (.db)
          </Button>
          <Button variant="secondary" onClick={onImport}>
            Importer
          </Button>
          <Button variant="quiet-danger" onClick={onReset}>
            Réinitialiser
          </Button>
        </div>
      </section>
    </div>
  );
}
