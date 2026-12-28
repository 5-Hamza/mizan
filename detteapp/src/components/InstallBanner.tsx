import type { useInstallPrompt } from '../hooks/useInstallPrompt.ts';
import { Download, X } from 'lucide-react';

type InstallState = ReturnType<typeof useInstallPrompt>;

export function InstallBanner({ install }: { install: InstallState }) {
  if (install.installed || install.dismissed) return null;

  const copy = install.ios
    ? 'Dans Safari : Partager, puis « Sur l’écran d’accueil ».'
    : install.canInstall
      ? 'Installez DetteApp sur l’écran d’accueil. Elle s’ouvre seule et reste utilisable hors ligne.'
      : 'Android : menu Chrome, puis « Installer l’application ». iPhone : Safari, Partager, « Sur l’écran d’accueil ».';

  return (
    <div className="install-card">
      <span className="tip-icon">
        <Download size={16} />
      </span>
      <p>
        <strong>Installer DetteApp</strong>
        <br />
        {copy}
      </p>
      <div className="install-actions">
        {install.ios ? null : (
          <a className="install-go" href="/detteapp.apk" download="DetteApp.apk">
            Télécharger
          </a>
        )}
        {install.canInstall ? (
          <button
            type="button"
            className="install-go"
            onClick={() => {
              void install.install();
            }}
          >
            Installer
          </button>
        ) : null}
        <button type="button" className="install-later" aria-label="Plus tard" onClick={install.dismiss}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
