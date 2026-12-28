import type { ReactNode } from 'react';
import { isLowStock } from '../../utils/products.ts';
import type { Product } from '../../types/index.ts';
import { formatQuantity } from '../../utils/formatters.ts';
import type { Theme } from '../../hooks/useTheme.ts';
import { Button } from '../ui/Button.tsx';
import { MoonIcon, ScaleIcon, SunIcon } from '../ui/Icons.tsx';

export type AppView = 'inventory' | 'movements' | 'zakat' | 'more';

interface SidebarProps {
  view: AppView;
  theme: Theme;
  products: readonly Product[];
  onViewChange: (view: AppView) => void;
  onToggleTheme: () => void;
  onExportJson: () => void;
  onExportDb: () => void;
  onImport: () => void;
  onReset: () => void;
}

export function Sidebar({
  view,
  theme,
  products,
  onViewChange,
  onToggleTheme,
  onExportJson,
  onExportDb,
  onImport,
  onReset,
}: SidebarProps) {
  const alerts = products.filter(isLowStock).length;

  return (
    <aside className="hidden flex-col gap-6 bg-moss px-5 py-5 text-cream lg:sticky lg:top-0 lg:flex lg:h-svh">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-cream/10 text-gold">
          <ScaleIcon className="size-6" />
        </span>
        <div>
          <p className="font-display text-3xl leading-none italic">Mizan</p>
          <p className="mt-1 text-xs tracking-[0.16em] text-gold uppercase">Stock & zakat</p>
        </div>
      </div>
      <nav aria-label="Sections" className="flex gap-2 lg:flex-col">
        <NavButton current={view === 'inventory'} onClick={() => onViewChange('inventory')}>
          Inventaire
          {alerts > 0 ? (
            <span className="rounded-full bg-gold px-2 py-0.5 text-xs font-medium text-moss tabular-nums">
              {formatQuantity(alerts)}
            </span>
          ) : null}
        </NavButton>
        <NavButton current={view === 'movements'} onClick={() => onViewChange('movements')}>
          Mouvements
        </NavButton>
      </nav>
      <div className="mt-auto flex flex-col gap-3">
        <Button variant="inverse" className="w-full" onClick={onToggleTheme} aria-pressed={theme === 'dark'}>
          {theme === 'dark' ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
          {theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
        </Button>
        <details className="rounded-2xl bg-cream/10 px-3 py-2">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">
            Données locales
          </summary>
          <div className="flex flex-col gap-1 pb-2">
            <SidebarAction onClick={onExportJson}>Exporter JSON</SidebarAction>
            <SidebarAction onClick={onExportDb}>Exporter la base (.db)</SidebarAction>
            <SidebarAction onClick={onImport}>Importer</SidebarAction>
            <SidebarAction onClick={onReset}>Réinitialiser</SidebarAction>
          </div>
        </details>
      </div>
    </aside>
  );
}

function NavButton({
  current,
  onClick,
  children,
}: {
  current: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-current={current ? 'page' : undefined}
      onClick={onClick}
      className={`flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 text-left text-sm ${
        current ? 'bg-cream/15 text-cream' : 'text-cream/75 hover:bg-cream/10'
      }`}
    >
      {children}
    </button>
  );
}

function SidebarAction({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 rounded-xl px-2 text-left text-sm text-cream/85 hover:bg-cream/10"
    >
      {children}
    </button>
  );
}
