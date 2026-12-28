import { useRef } from 'react';
import { ChevronRight, Download, Trash2, Upload } from 'lucide-react';
import type { useInstallPrompt } from '../hooks/useInstallPrompt.ts';
import type { Settings, Templates } from '../types.ts';

type InstallState = ReturnType<typeof useInstallPrompt>;

export function SettingsScreen({
  settings,
  accountName,
  install,
  onChange,
  onTemplates,
  onExport,
  onImport,
  onReset,
  onRestore,
}: {
  settings: Settings;
  accountName: string | null;
  install: InstallState;
  onChange: (patch: Partial<Settings>) => void;
  onTemplates: (templates: Templates) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  onRestore: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [firstThreshold, secondThreshold] = settings.reminderDays;

  return (
    <section className="settings-screen">
      <div className="settings-group">
        <p className="eyebrow">GÉNÉRAL</p>
        {accountName ? (
          <div className="settings-row">
            <div>
              <strong>Compte connecté</strong>
              <span>{accountName}</span>
            </div>
          </div>
        ) : null}
        <label className="settings-label" htmlFor="owner">
          Votre prénom
        </label>
        <input
          id="owner"
          className="form-input"
          value={settings.ownerName}
          maxLength={40}
          onChange={(event) => onChange({ ownerName: event.target.value })}
        />
        {accountName ? (
          <p className="field-help">
            L’accueil affiche le nom du compte connecté. Ce prénom sert seulement hors connexion.
          </p>
        ) : null}
        <label className="settings-label" htmlFor="city">
          Ville
        </label>
        <input
          id="city"
          className="form-input"
          value={settings.city}
          maxLength={40}
          onChange={(event) => onChange({ city: event.target.value })}
        />
        <label className="settings-label" htmlFor="structure">
          Nom de la structure
        </label>
        <input
          id="structure"
          className="form-input"
          value={settings.structureName}
          maxLength={80}
          onChange={(event) => onChange({ structureName: event.target.value })}
        />
        <p className="field-help">Utilisé dans vos messages de relance.</p>
        <div className="settings-row">
          <div>
            <strong>Thème sombre</strong>
            <span>Confort de lecture en faible lumière</span>
          </div>
          <button
            type="button"
            className={settings.dark ? 'switch on' : 'switch'}
            role="switch"
            aria-checked={settings.dark}
            aria-label="Activer le thème sombre"
            onClick={() => onChange({ dark: !settings.dark })}
          >
            <span />
          </button>
        </div>
        <div className="settings-row">
          <div>
            <strong>Devise</strong>
            <span>Franc CFA</span>
          </div>
          <span className="settings-value">FCFA</span>
        </div>
      </div>

      <div className="settings-group">
        <p className="eyebrow">INSTALLATION</p>
        <a className="primary-button install-settings" href="/detteapp.apk" download="DetteApp.apk">
          <Download size={16} />
          Télécharger pour Android
        </a>
        <p className="field-help install-help">
          {install.ios
            ? 'Sur iPhone, Apple n’installe pas le fichier Android. Dans Safari : Partager, puis « Sur l’écran d’accueil ».'
            : 'Le bouton télécharge DetteApp.apk. Ouvrez le fichier pour l’installer. Sur iPhone : Safari, Partager, « Sur l’écran d’accueil ».'}
        </p>
        {install.canInstall ? (
          <button
            type="button"
            className="primary-button install-settings"
            onClick={() => {
              void install.install();
            }}
          >
            <Download size={16} />
            Installer l’application
          </button>
        ) : null}
        <p className="field-help">
          Une fois installée, DetteApp s’ouvre sans le navigateur et reste disponible hors ligne. Les données restent sur cet appareil.
        </p>
      </div>

      <div className="settings-group">
        <p className="eyebrow">NOTIFICATIONS</p>
        <div className="threshold-row">
          <label>
            Premier seuil (jours)
            <input
              className="form-input"
              type="number"
              min="1"
              max="365"
              value={firstThreshold}
              onChange={(event) => onChange({ reminderDays: [clampDay(event.target.value), secondThreshold] })}
            />
          </label>
          <label>
            Second seuil (jours)
            <input
              className="form-input"
              type="number"
              min="1"
              max="365"
              value={secondThreshold}
              onChange={(event) => onChange({ reminderDays: [firstThreshold, clampDay(event.target.value)] })}
            />
          </label>
        </div>
        <p className="field-help">La fiche d’un impayé en retard signale le seuil atteint, par exemple J+7 ou J+30.</p>
        <label className="settings-label" htmlFor="tpl-amiable">
          Message amiable
        </label>
        <textarea
          id="tpl-amiable"
          className="message-input"
          maxLength={500}
          value={settings.templates.amiable}
          onChange={(event) => onTemplates({ ...settings.templates, amiable: event.target.value })}
        />
        <label className="settings-label" htmlFor="tpl-ferme">
          Message ferme
        </label>
        <textarea
          id="tpl-ferme"
          className="message-input"
          maxLength={500}
          value={settings.templates.ferme}
          onChange={(event) => onTemplates({ ...settings.templates, ferme: event.target.value })}
        />
        <label className="settings-label" htmlFor="tpl-demeure">
          Mise en demeure
        </label>
        <textarea
          id="tpl-demeure"
          className="message-input"
          maxLength={500}
          value={settings.templates.miseEnDemeure}
          onChange={(event) => onTemplates({ ...settings.templates, miseEnDemeure: event.target.value })}
        />
        <p className="field-help">Variables : {'{prenom}'} {'{montant}'} {'{motif}'} {'{structure}'}</p>
      </div>

      <div className="settings-group">
        <p className="eyebrow">DONNÉES</p>
        <button type="button" className="settings-link" onClick={onExport}>
          <span>
            <Download size={18} />
            Exporter les données
          </span>
          <ChevronRight size={17} />
        </button>
        <button type="button" className="settings-link" onClick={() => fileRef.current?.click()}>
          <span>
            <Upload size={18} />
            Importer un fichier JSON
          </span>
          <ChevronRight size={17} />
        </button>
        <input
          ref={fileRef}
          className="sr-only"
          type="file"
          accept="application/json,.json"
          aria-label="Choisir un export DetteApp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) onImport(file);
          }}
        />
        <div className="settings-row">
          <div>
            <strong>Sauvegarde locale</strong>
            <span>Chaque changement est enregistré sur cet appareil.</span>
          </div>
          <span className="settings-value">Active</span>
        </div>
        <button type="button" className="settings-link" onClick={onRestore}>
          <span>
            <Download size={18} />
            Recharger l’exemple
          </span>
          <ChevronRight size={17} />
        </button>
        <button type="button" className="settings-link danger-link" onClick={onReset}>
          <span>
            <Trash2 size={18} />
            Réinitialiser l’application
          </span>
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="about-note">
        DetteApp <span>Version 1.0.0</span>
        <p>Vos données restent sur cet appareil.</p>
      </div>
    </section>
  );
}

function clampDay(value: string): number {
  const parsed = Math.round(Number(value));
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(365, Math.max(1, parsed));
}
