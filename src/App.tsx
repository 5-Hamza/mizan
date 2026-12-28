import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AdjustStockForm } from './components/products/AdjustStockForm.tsx';
import { ProductForm } from './components/products/ProductForm.tsx';
import { ProductList } from './components/products/ProductList.tsx';
import { MoreScreen } from './components/layout/MoreScreen.tsx';
import { MobileNav } from './components/layout/MobileNav.tsx';
import { Sidebar, type AppView } from './components/layout/Sidebar.tsx';
import { InstallBanner } from './components/pwa/InstallBanner.tsx';
import { OfflineNotice } from './components/pwa/OfflineNotice.tsx';
import { MovementList } from './components/stock/MovementList.tsx';
import { StockAlerts } from './components/stock/StockAlerts.tsx';
import { StockSummary } from './components/stock/StockSummary.tsx';
import { Button } from './components/ui/Button.tsx';
import { PlusIcon } from './components/ui/Icons.tsx';
import { Modal } from './components/ui/Modal.tsx';
import { ZakatCalculator } from './components/zakat/ZakatCalculator.tsx';
import { isSqliteFile, serializeBackup } from './db/backup.ts';
import { toErrorMessage } from './db/errors.ts';
import { useInstallPrompt } from './hooks/useInstallPrompt.ts';
import { useProducts } from './hooks/useProducts.ts';
import { useStockTotal } from './hooks/useStockTotal.ts';
import { useTheme } from './hooks/useTheme.ts';
import { useZakat } from './hooks/useZakat.ts';
import type { Product, ProductInput } from './types/index.ts';
import { bytesToBlob, downloadBlob } from './utils/download.ts';
import { todayDateInput } from './utils/formatters.ts';
import { listCategories } from './utils/products.ts';

type Editor = { mode: 'create' } | { mode: 'edit'; product: Product };

export default function App() {
  const inventory = useProducts();
  const totals = useStockTotal(inventory.products);
  const zakat = useZakat(totals.totalValue);
  const { theme, toggleTheme } = useTheme();
  const install = useInstallPrompt();
  const [view, setView] = useState<AppView>('inventory');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [examplePending, setExamplePending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!status) return;
    const timeout = window.setTimeout(() => setStatus(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function saveProduct(input: ProductInput) {
    if (editor?.mode === 'edit') {
      await inventory.updateProduct(editor.product.id, input);
      setStatus('Produit mis à jour.');
    } else {
      await inventory.createProduct(input);
      setStatus('Produit ajouté.');
    }
    setEditor(null);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await inventory.removeProduct(deleteTarget.id);
      setDeleteTarget(null);
      setStatus('Produit supprimé.');
    } catch (error) {
      setDeleteError(toErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  async function saveMovement(direction: 'in' | 'out', quantity: number, note: string) {
    if (!adjustTarget) return;
    await inventory.adjustStock(adjustTarget.id, direction, quantity, note);
    setAdjustTarget(null);
    setStatus('Mouvement enregistré.');
  }

  async function loadExample() {
    setExamplePending(true);
    setPageError(null);
    try {
      await inventory.loadExampleInventory();
      setStatus('Inventaire d’exemple chargé.');
    } catch (error) {
      setPageError(toErrorMessage(error));
    } finally {
      setExamplePending(false);
    }
  }

  async function exportJson() {
    setPageError(null);
    try {
      const backup = await inventory.exportBackup();
      downloadBlob(
        new Blob([serializeBackup(backup)], { type: 'application/json' }),
        `mizan-stock-${todayDateInput()}.json`,
      );
      setStatus('Export JSON téléchargé.');
    } catch (error) {
      setPageError(toErrorMessage(error));
    }
  }

  async function exportDb() {
    setPageError(null);
    try {
      const bytes = await inventory.exportSqlite();
      downloadBlob(bytesToBlob(bytes, 'application/octet-stream'), `mizan-stock-${todayDateInput()}.db`);
      setStatus('Base SQLite téléchargée.');
    } catch (error) {
      setPageError(toErrorMessage(error));
    }
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImportError(null);
    setPendingFile(file);
  }

  async function confirmImport() {
    if (!pendingFile) return;
    setImporting(true);
    setImportError(null);
    try {
      const bytes = new Uint8Array(await pendingFile.arrayBuffer());
      const start = new TextDecoder()
        .decode(bytes.subarray(0, 64))
        .trim()
        .replace(/^\uFEFF/, '');
      if (pendingFile.name.toLowerCase().endsWith('.json') || start.startsWith('{')) {
        await inventory.importBackupText(new TextDecoder().decode(bytes));
      } else if (isSqliteFile(bytes)) {
        await inventory.importSqliteBytes(bytes);
      } else {
        setImportError('Fichier non reconnu. Utilisez un export JSON ou une base SQLite (.db).');
        return;
      }
      setPendingFile(null);
      setStatus('Import terminé.');
    } catch (error) {
      setImportError(toErrorMessage(error));
    } finally {
      setImporting(false);
    }
  }

  async function confirmReset() {
    setResetting(true);
    setResetError(null);
    try {
      await inventory.resetDatabase();
      setResetOpen(false);
      setEditor(null);
      setAdjustTarget(null);
      setDeleteTarget(null);
      setStatus('Base locale réinitialisée.');
    } catch (error) {
      setResetError(toErrorMessage(error));
    } finally {
      setResetting(false);
    }
  }

  if (!inventory.ready || !zakat.ready) {
    return (
      <div className="grid min-h-svh place-items-center px-4">
        <div className="panel w-full max-w-md p-8 text-center">
          <p className="font-display text-4xl text-ink italic">Mizan</p>
          <p role="status" className="mt-3 text-ink-soft">
            Ouverture de la base locale…
          </p>
        </div>
      </div>
    );
  }

  if (!inventory.available) {
    return (
      <div className="grid min-h-svh place-items-center px-4">
        <div className="panel w-full max-w-lg p-8">
          <h1 className="font-display text-4xl text-ink">Base locale indisponible</h1>
          <p role="alert" className="mt-3 text-sm text-danger">
            {resetError ?? inventory.error ?? 'Impossible d’ouvrir la base.'}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={inventory.retry} disabled={resetting}>
              Réessayer
            </Button>
            <Button
              variant="danger"
              disabled={resetting}
              onClick={() => {
                void confirmReset();
              }}
            >
              {resetting ? 'Effacement…' : 'Effacer et recommencer'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const categories = listCategories(inventory.products);
  const titles: Record<AppView, string> = {
    inventory: 'Inventaire',
    movements: 'Mouvements',
    zakat: 'Zakat',
    more: 'Réglages',
  };
  const descriptions: Record<AppView, string> = {
    inventory: 'Quantités, prix et alertes. La valeur du stock suit chaque saisie.',
    movements: 'Entrées, sorties et suppressions, conservées dans la base locale.',
    zakat: 'Taux et nisab appliqués à la valeur de tout le stock.',
    more: 'Installation, thème et copie de la base locale.',
  };

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-paper-2 focus:px-3 focus:py-2"
      >
        Aller au contenu
      </a>
      <Sidebar
        view={view}
        theme={theme}
        products={inventory.products}
        onViewChange={setView}
        onToggleTheme={toggleTheme}
        onExportJson={() => {
          void exportJson();
        }}
        onExportDb={() => {
          void exportDb();
        }}
        onImport={() => fileRef.current?.click()}
        onReset={() => {
          setResetError(null);
          setResetOpen(true);
        }}
      />
      <header className="sticky top-0 z-30 bg-moss px-4 pt-[env(safe-area-inset-top)] text-cream lg:hidden">
        <div className="flex h-14 items-center justify-between">
          <p className="font-display text-2xl italic">Mizan</p>
          <p className="text-sm text-gold">{titles[view]}</p>
        </div>
      </header>
      <main
        id="contenu"
        className="min-w-0 px-4 py-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:py-8 lg:pb-8"
      >
        <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] text-ink-soft uppercase">Mizan</p>
              <h1 className="font-display text-4xl text-ink italic sm:text-5xl">{titles[view]}</h1>
              <p className="mt-2 max-w-xl text-sm text-ink-soft">{descriptions[view]}</p>
            </div>
            <div className={view === 'inventory' ? undefined : 'hidden lg:block'}>
              <Button onClick={() => setEditor({ mode: 'create' })}>
                <PlusIcon className="size-4" />
                Nouveau produit
              </Button>
            </div>
          </header>

          <OfflineNotice />
          <InstallBanner install={install} />

          {inventory.persistenceWarning ? (
            <p role="status" className="rounded-2xl border border-warning bg-warning-bg px-4 py-3 text-sm text-warning">
              {inventory.persistenceWarning}
            </p>
          ) : null}
          {pageError ? (
            <p role="alert" className="rounded-2xl bg-[#fde8ee] px-4 py-3 text-sm text-[#9f1239]">
              {pageError}
            </p>
          ) : null}
          {status ? (
            <p role="status" className="rounded-2xl bg-sand px-4 py-3 text-sm text-ink">
              {status}
            </p>
          ) : null}

          {view === 'inventory' || view === 'movements' ? (
            <div className={view === 'movements' ? 'hidden gap-6 lg:contents' : 'contents'}>
              <StockSummary totals={totals} />
              <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <StockAlerts products={inventory.products} onEdit={(product) => setEditor({ mode: 'edit', product })} />
                <div className="hidden lg:block">
                  <ZakatCalculator
                    result={zakat.result}
                    settings={zakat.settings}
                    error={zakat.error}
                    onChange={zakat.updateSettings}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {view === 'inventory' ? (
            <ProductList
              products={inventory.products}
              onEdit={(product) => setEditor({ mode: 'edit', product })}
              onDelete={(product) => {
                setDeleteError(null);
                setDeleteTarget(product);
              }}
              onAdjust={setAdjustTarget}
              onLoadExample={() => {
                void loadExample();
              }}
              examplePending={examplePending}
            />
          ) : null}
          {view === 'movements' ? (
            <MovementList movements={inventory.movements} products={inventory.products} />
          ) : null}
          {view === 'zakat' ? (
            <div className="mx-auto w-full max-w-lg">
              <ZakatCalculator
                result={zakat.result}
                settings={zakat.settings}
                error={zakat.error}
                onChange={zakat.updateSettings}
              />
            </div>
          ) : null}
          {view === 'more' ? (
            <MoreScreen
              theme={theme}
              install={install}
              onToggleTheme={toggleTheme}
              onExportJson={() => {
                void exportJson();
              }}
              onExportDb={() => {
                void exportDb();
              }}
              onImport={() => fileRef.current?.click()}
              onReset={() => {
                setResetError(null);
                setResetOpen(true);
              }}
            />
          ) : null}

          <p className="text-sm text-ink-soft">
            Données enregistrées dans ce navigateur, dans une base SQLite locale.
          </p>
        </div>
      </main>
      <MobileNav view={view} products={inventory.products} onViewChange={setView} />

      <input
        ref={fileRef}
        type="file"
        accept=".json,.db,.sqlite,application/json,application/octet-stream"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={onFile}
      />

      <Modal
        open={editor !== null}
        title={editor?.mode === 'edit' ? 'Modifier le produit' : 'Nouveau produit'}
        onClose={() => setEditor(null)}
      >
        {editor ? (
          <ProductForm
            product={editor.mode === 'edit' ? editor.product : null}
            categories={categories}
            submitLabel={editor.mode === 'edit' ? 'Enregistrer' : 'Ajouter le produit'}
            onSubmit={saveProduct}
            onCancel={() => setEditor(null)}
          />
        ) : null}
      </Modal>

      <Modal
        open={adjustTarget !== null}
        title="Mouvement de stock"
        onClose={() => setAdjustTarget(null)}
      >
        {adjustTarget ? (
          <AdjustStockForm
            product={adjustTarget}
            onSubmit={saveMovement}
            onCancel={() => setAdjustTarget(null)}
          />
        ) : null}
      </Modal>

      <Modal
        open={deleteTarget !== null}
        title="Supprimer ce produit ?"
        description={
          deleteTarget
            ? `« ${deleteTarget.name} » sera retiré de l’inventaire. Cette action est définitive. L’historique des mouvements est conservé.`
            : undefined
        }
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        footer={
          <>
            <Button variant="secondary" data-autofocus="true" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Annuler
            </Button>
            <Button
              variant="danger"
              disabled={deleting}
              onClick={() => {
                void confirmDelete();
              }}
            >
              {deleting ? 'Suppression…' : 'Supprimer'}
            </Button>
          </>
        }
      >
        {deleteError ? (
          <p role="alert" className="text-sm text-danger">
            {deleteError}
          </p>
        ) : null}
      </Modal>

      <Modal
        open={pendingFile !== null}
        title="Importer ce fichier ?"
        description={
          pendingFile
            ? `« ${pendingFile.name} » remplacera tout l’inventaire enregistré dans ce navigateur.`
            : undefined
        }
        onClose={() => {
          if (!importing) setPendingFile(null);
        }}
        footer={
          <>
            <Button variant="secondary" data-autofocus="true" disabled={importing} onClick={() => setPendingFile(null)}>
              Annuler
            </Button>
            <Button
              disabled={importing}
              onClick={() => {
                void confirmImport();
              }}
            >
              {importing ? 'Import…' : 'Remplacer l’inventaire'}
            </Button>
          </>
        }
      >
        {importError ? (
          <p role="alert" className="text-sm text-danger">
            {importError}
          </p>
        ) : null}
      </Modal>

      <Modal
        open={resetOpen}
        title="Réinitialiser la base locale ?"
        description="Tous les produits, les mouvements et les réglages de zakat de ce navigateur seront effacés."
        onClose={() => {
          if (!resetting) setResetOpen(false);
        }}
        footer={
          <>
            <Button variant="secondary" data-autofocus="true" disabled={resetting} onClick={() => setResetOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="danger"
              disabled={resetting}
              onClick={() => {
                void confirmReset();
              }}
            >
              {resetting ? 'Réinitialisation…' : 'Tout effacer'}
            </Button>
          </>
        }
      >
        {resetError ? (
          <p role="alert" className="text-sm text-danger">
            {resetError}
          </p>
        ) : null}
      </Modal>
    </div>
  );
}
