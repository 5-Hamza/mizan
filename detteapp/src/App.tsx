import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, House, List, Plus, Settings, Trash2 } from 'lucide-react';
import { DebtForm, type DebtDraft } from './components/DebtForm.tsx';
import { DetailScreen } from './components/DetailScreen.tsx';
import { HomeScreen } from './components/HomeScreen.tsx';
import { ListScreen } from './components/ListScreen.tsx';
import { NotifySheet } from './components/NotifySheet.tsx';
import { PaymentSheet } from './components/PaymentSheet.tsx';
import { SettingsScreen } from './components/SettingsScreen.tsx';
import { Sheet } from './components/Sheet.tsx';
import { accountNameFromPayload } from './account.ts';
import { useInstallPrompt } from './hooks/useInstallPrompt.ts';
import { useStore } from './hooks/useStore.ts';
import {
  createId,
  formatLongDate,
  formatMoney,
  fullName,
  remaining,
  summarize,
  visibleDebts,
} from './logic.ts';
import { seedDebts } from './seed.ts';
import { storeFromJson } from './storage.ts';
import type { Debt, PaymentMethod, Screen, SheetKind, SortMode, StatusFilter, Tone } from './types.ts';

interface ConfirmState {
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
}

export default function App() {
  const { store, setStore, setDebts, patchSettings, persistError } = useStore();
  const install = useInstallPrompt();
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [filter, setFilter] = useState<StatusFilter>('Tous');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('due');
  const [tone, setTone] = useState<Tone>('Amiable');
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState('');
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [today] = useState(() => new Date());
  const [accountName, setAccountName] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef(0);

  const selected = store.debts.find((debt) => debt.id === selectedId) ?? null;
  const stats = summarize(store.debts, today);
  const listed = visibleDebts(store.debts, filter, query, sort, today);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', store.settings.dark);
  }, [store.settings.dark]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/viewer', {
      cache: 'no-store',
      credentials: 'include',
      headers: { accept: 'application/json' },
      signal: controller.signal,
    })
      .then(async (response) => (response.ok ? accountNameFromPayload(await response.json()) : null))
      .then((name) => {
        if (!controller.signal.aborted) setAccountName(name);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    contentRef.current?.scrollTo(0, 0);
  }, [screen, selectedId]);

  useEffect(() => {
    if (!sheet && !confirm) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setSheet(null);
      setConfirm(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [sheet, confirm]);

  function showToast(message: string) {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(''), 2800);
  }

  function openDebt(debt: Debt) {
    setSelectedId(debt.id);
    setScreen('detail');
  }

  function openNotify(debt: Debt) {
    setSelectedId(debt.id);
    setTone('Amiable');
    setSheet('notify');
  }

  function goBack() {
    if (screen === 'detail') setScreen('list');
    else if (screen === 'form') setScreen(editing && selected ? 'detail' : 'list');
    else setScreen('home');
  }

  function saveDebt(draft: DebtDraft) {
    if (editing && selected) {
      const next: Debt = { ...selected, ...draft };
      setDebts((debts) => debts.map((debt) => (debt.id === selected.id ? next : debt)));
      setEditing(false);
      setScreen('detail');
      showToast('Modifications enregistrées');
      return;
    }
    const created: Debt = {
      ...draft,
      id: createId(),
      payments: [],
      createdAt: new Date().toISOString(),
    };
    setDebts((debts) => [created, ...debts]);
    setSelectedId(created.id);
    setFilter('Tous');
    setScreen('list');
    showToast('Nouvel impayé ajouté');
  }

  function recordPayment(amount: number, method: PaymentMethod): boolean {
    if (!selected) return false;
    const left = remaining(selected);
    if (!Number.isFinite(amount) || amount < 1 || amount > left) {
      showToast(`Saisissez un montant entre 1 et ${formatMoney(left)}`);
      return false;
    }
    const next: Debt = {
      ...selected,
      payments: [...selected.payments, { id: createId(), amount, method, date: new Date().toISOString() }],
    };
    setDebts((debts) => debts.map((debt) => (debt.id === next.id ? next : debt)));
    setSheet(null);
    showToast(remaining(next) === 0 ? 'Dette soldée. Bien joué !' : 'Paiement enregistré');
    return true;
  }

  function removeSelected() {
    if (!selected) return;
    const name = fullName(selected);
    const id = selected.id;
    setConfirm({
      title: 'Supprimer cette dette',
      body: `Supprimer la dette de ${name} ? Les paiements associés seront effacés de cet appareil.`,
      confirmLabel: 'Supprimer',
      danger: true,
      onConfirm: () => {
        setDebts((debts) => debts.filter((debt) => debt.id !== id));
        setSelectedId(null);
        setScreen('list');
        showToast('Dette supprimée');
      },
    });
  }

  async function importFile(file: File) {
    const parsed = storeFromJson(await file.text());
    if (!parsed) {
      showToast('Fichier DetteApp illisible');
      return;
    }
    setConfirm({
      title: 'Importer les données',
      body: 'Remplacer les impayés et les réglages de cet appareil par le fichier choisi ?',
      confirmLabel: 'Remplacer',
      danger: true,
      onConfirm: () => {
        setStore(parsed);
        setScreen('home');
        showToast('Import terminé');
      },
    });
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'detteapp.json';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Export JSON téléchargé');
  }

  const headerTitle =
    screen === 'list'
      ? 'Mes impayés'
      : screen === 'settings'
        ? 'Paramètres'
        : screen === 'form'
          ? editing
            ? 'Modifier la dette'
            : 'Nouvel impayé'
          : 'Détail de la dette';

  const greetingName = accountName ?? store.settings.ownerName.trim();

  const headerSubtitle =
    screen === 'list'
      ? `${stats.openCount} dossier${stats.openCount === 1 ? '' : 's'} à suivre`
      : screen === 'detail'
        ? 'Informations et paiements'
        : screen === 'settings'
          ? 'Personnalisez votre espace'
          : 'Renseignez les informations';

  return (
    <main className={store.settings.dark ? 'debt-app is-dark' : 'debt-app'}>
      <div className="app-shell">
        <header className={screen === 'home' ? 'app-header header-home' : 'app-header'}>
          {screen === 'home' ? null : (
            <button type="button" className="icon-button" aria-label="Retour" onClick={goBack}>
              <ChevronLeft size={22} />
            </button>
          )}
          <div className="header-copy">
            {screen === 'home' ? (
              <>
                <p className="greeting">
                  Bonjour{greetingName ? `, ${greetingName}` : ''}
                </p>
                <p className="header-date">
                  {formatLongDate(today)} <span>·</span> {store.settings.city.trim() || 'votre ville'}
                </p>
              </>
            ) : (
              <>
                <p className="screen-title">{headerTitle}</p>
                <p className="screen-subtitle">{headerSubtitle}</p>
              </>
            )}
          </div>
          {screen === 'home' ? (
            <button
              type="button"
              className="icon-button"
              aria-label="Ouvrir les paramètres"
              onClick={() => setScreen('settings')}
            >
              <Settings size={20} />
            </button>
          ) : null}
          {screen === 'detail' && selected ? (
            <button type="button" className="icon-button" aria-label="Supprimer cette dette" onClick={removeSelected}>
              <Trash2 size={18} />
            </button>
          ) : null}
        </header>
        <div className={screen === 'home' || screen === 'list' ? 'app-content with-fab' : 'app-content'} ref={contentRef}>
          {persistError ? (
            <p className="persist-error" role="alert">
              Le navigateur bloque l’enregistrement. L’inventaire reste utilisable jusqu’au rechargement.
            </p>
          ) : null}
          {screen === 'home' ? (
            <HomeScreen
              debts={store.debts}
              stats={stats}
              today={today}
              install={install}
              onOpenList={(next) => {
                setFilter(next);
                setScreen('list');
              }}
              onOpenDebt={openDebt}
              onNotify={openNotify}
              onTip={() => {
                const first = store.debts.find((debt) => remaining(debt) > 0);
                if (!first) {
                  showToast('Aucun impayé à relancer');
                  return;
                }
                openNotify(first);
              }}
            />
          ) : null}
          {screen === 'list' ? (
            <ListScreen
              debts={listed}
              filter={filter}
              query={query}
              sort={sort}
              today={today}
              onFilter={setFilter}
              onQuery={setQuery}
              onToggleSort={() => {
                const next = sort === 'due' ? 'recent' : 'due';
                setSort(next);
                showToast(next === 'due' ? 'Tri par échéance la plus proche' : 'Tri par ajout le plus récent');
              }}
              onOpen={openDebt}
              onNotify={openNotify}
              onCreate={() => {
                setEditing(false);
                setScreen('form');
              }}
            />
          ) : null}
          {screen === 'detail' && selected ? (
            <DetailScreen
              debt={selected}
              today={today}
              thresholds={store.settings.reminderDays}
              onPay={() => setSheet('payment')}
              onNotify={() => openNotify(selected)}
              onEdit={() => {
                setEditing(true);
                setScreen('form');
              }}
            />
          ) : null}
          {screen === 'form' ? (
            <DebtForm
              key={editing && selected ? selected.id : 'new'}
              debt={editing ? selected : null}
              onCancel={goBack}
              onSubmit={saveDebt}
            />
          ) : null}
          {screen === 'settings' ? (
            <SettingsScreen
              settings={store.settings}
              accountName={accountName}
              install={install}
              onChange={patchSettings}
              onTemplates={(templates) => patchSettings({ templates })}
              onExport={exportData}
              onImport={(file) => {
                void importFile(file);
              }}
              onReset={() =>
                setConfirm({
                  title: 'Réinitialiser',
                  body: 'Effacer tous les impayés de cet appareil ? Cette action est définitive.',
                  confirmLabel: 'Tout effacer',
                  danger: true,
                  onConfirm: () => {
                    setDebts(() => []);
                    setScreen('home');
                    showToast('Impayés effacés');
                  },
                })
              }
              onRestore={() =>
                setConfirm({
                  title: 'Recharger l’exemple',
                  body: 'Remplacer la liste actuelle par l’exemple d’Aminata ? Vos réglages sont conservés.',
                  confirmLabel: 'Recharger',
                  onConfirm: () => {
                    setDebts(() => seedDebts());
                    setScreen('home');
                    showToast('Exemple rechargé');
                  },
                })
              }
            />
          ) : null}
        </div>
        {screen === 'form' ? null : (
          <nav className="bottom-nav" aria-label="Navigation principale">
            <button
              type="button"
              className={screen === 'home' || screen === 'detail' ? 'selected' : ''}
              onClick={() => setScreen('home')}
            >
              <House size={20} />
              <span>Accueil</span>
            </button>
            <button
              type="button"
              className={screen === 'list' ? 'selected' : ''}
              onClick={() => setScreen('list')}
            >
              <List size={20} />
              <span>Impayés</span>
            </button>
            <button
              type="button"
              className={screen === 'settings' ? 'selected' : ''}
              onClick={() => setScreen('settings')}
            >
              <Settings size={20} />
              <span>Paramètres</span>
            </button>
          </nav>
        )}
        {screen === 'home' || screen === 'list' ? (
          <button
            type="button"
            className="fab"
            aria-label="Ajouter un impayé"
            onClick={() => {
              setEditing(false);
              setScreen('form');
            }}
          >
            <Plus size={25} />
          </button>
        ) : null}
      </div>
      {toast ? (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      ) : null}
      {sheet && selected ? (
        <Sheet onClose={() => setSheet(null)}>
          {sheet === 'payment' ? (
            <PaymentSheet debt={selected} onSave={recordPayment} onCancel={() => setSheet(null)} />
          ) : (
            <NotifySheet
              debt={selected}
              tone={tone}
              structure={store.settings.structureName.trim() || 'votre structure'}
              templates={store.settings.templates}
              onTone={setTone}
              onCancel={() => setSheet(null)}
              onSent={(channel) => {
                setSheet(null);
                showToast(channel === 'SMS' ? 'Message prêt dans SMS' : 'WhatsApp ouvert');
              }}
            />
          )}
        </Sheet>
      ) : null}
      {confirm ? (
        <Sheet onClose={() => setConfirm(null)}>
          <div className="sheet-heading">
            <h2 id="modal-title">{confirm.title}</h2>
            <p>{confirm.body}</p>
          </div>
          <div className="confirm-actions">
            <button type="button" className="secondary-button" onClick={() => setConfirm(null)}>
              Annuler
            </button>
            <button
              type="button"
              className={confirm.danger ? 'primary-button danger-button' : 'primary-button'}
              onClick={() => {
                const action = confirm.onConfirm;
                setConfirm(null);
                action();
              }}
            >
              {confirm.confirmLabel}
            </button>
          </div>
        </Sheet>
      ) : null}
    </main>
  );
}
