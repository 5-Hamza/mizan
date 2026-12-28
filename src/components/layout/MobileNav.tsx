import type { ReactNode } from 'react';
import type { AppView } from './Sidebar.tsx';
import { isLowStock } from '../../utils/products.ts';
import type { Product } from '../../types/index.ts';
import { formatQuantity } from '../../utils/formatters.ts';
import { ArrowsIcon, BoxesIcon, DotsIcon, ScaleIcon } from '../ui/Icons.tsx';

interface MobileNavProps {
  view: AppView;
  products: readonly Product[];
  onViewChange: (view: AppView) => void;
}

const items: Array<{ view: AppView; label: string; icon: ReactNode }> = [
  { view: 'inventory', label: 'Inventaire', icon: <BoxesIcon className="size-5" /> },
  { view: 'movements', label: 'Mouvements', icon: <ArrowsIcon className="size-5" /> },
  { view: 'zakat', label: 'Zakat', icon: <ScaleIcon className="size-5" /> },
  { view: 'more', label: 'Plus', icon: <DotsIcon className="size-5" /> },
];

export function MobileNav({ view, products, onViewChange }: MobileNavProps) {
  const alerts = products.filter(isLowStock).length;

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper-2/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const current = view === item.view;
          return (
            <li key={item.view}>
              <button
                type="button"
                aria-current={current ? 'page' : undefined}
                onClick={() => onViewChange(item.view)}
                className={`flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-xs ${
                  current ? 'text-copper' : 'text-ink-soft'
                }`}
              >
                <span className="relative">
                  {item.icon}
                  {item.view === 'inventory' && alerts > 0 ? (
                    <span className="absolute -top-1.5 -right-3 rounded-full bg-gold px-1.5 text-[10px] font-medium text-moss tabular-nums">
                      {formatQuantity(alerts)}
                    </span>
                  ) : null}
                </span>
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
