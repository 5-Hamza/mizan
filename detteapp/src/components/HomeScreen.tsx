import { ArrowDownLeft, ArrowRight, Check, Clock3, Sparkles, Wallet } from 'lucide-react';
import { formatMoney, remaining } from '../logic.ts';
import type { Debt } from '../types.ts';
import { DebtRow } from './DebtRow.tsx';
import { InstallBanner } from './InstallBanner.tsx';
import type { useInstallPrompt } from '../hooks/useInstallPrompt.ts';

type InstallState = ReturnType<typeof useInstallPrompt>;

export function HomeScreen({
  debts,
  stats,
  today,
  install,
  onOpenList,
  onOpenDebt,
  onNotify,
  onTip,
}: {
  debts: Debt[];
  stats: { remainingSum: number; collected: number; openCount: number; lateCount: number };
  today: Date;
  install: InstallState;
  onOpenList: (filter: 'Tous' | 'Soldé' | 'En retard') => void;
  onOpenDebt: (debt: Debt) => void;
  onNotify: (debt: Debt) => void;
  onTip: () => void;
}) {
  const recent = [...debts]
    .filter((debt) => remaining(debt) > 0)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);

  return (
    <>
      <InstallBanner install={install} />
      <section className="dashboard-stats" aria-label="Résumé financier">
        <button type="button" className="total-card" onClick={() => onOpenList('Tous')}>
          <div className="stat-top">
            <span>Total restant à payer</span>
            <span className="stat-icon">
              <Wallet size={19} />
            </span>
          </div>
          <strong>{formatMoney(stats.remainingSum)}</strong>
          <span className="total-foot">
            <span className="trend-icon">
              <ArrowDownLeft size={14} />
            </span>
            À récupérer auprès de vos clients
          </span>
        </button>
        <button type="button" className="mini-stat" onClick={() => onOpenList('Soldé')}>
          <span className="mini-icon paid-icon">
            <Check size={16} />
          </span>
          <span className="mini-label">Encaissé</span>
          <strong>{formatMoney(stats.collected)}</strong>
          <span className="mini-caption">Depuis le début</span>
        </button>
        <button type="button" className="mini-stat" onClick={() => onOpenList('En retard')}>
          <span className="mini-icon late-icon">
            <Clock3 size={16} />
          </span>
          <span className="mini-label">À relancer</span>
          <strong>
            {stats.openCount} <small>{stats.openCount === 1 ? 'client' : 'clients'}</small>
          </strong>
          <span className="mini-caption">{stats.lateCount} en retard</span>
        </button>
      </section>
      <section className="section-block recent-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">À NE PAS OUBLIER</p>
            <h2>Derniers impayés</h2>
          </div>
          <button type="button" className="text-link" onClick={() => onOpenList('Tous')}>
            Voir tout <ArrowRight size={15} />
          </button>
        </div>
        {recent.length > 0 ? (
          <div className="debt-list compact-list">
            {recent.map((debt) => (
              <DebtRow
                key={debt.id}
                debt={debt}
                compact
                today={today}
                onOpen={() => onOpenDebt(debt)}
                onNotify={() => onNotify(debt)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state compact-empty">
            <h3>Aucun impayé en cours</h3>
            <p>Ajoutez une dette avec le bouton +.</p>
          </div>
        )}
      </section>
      <div className="tip-card">
        <span className="tip-icon">
          <Sparkles size={17} />
        </span>
        <p>
          <strong>Un petit rappel fait la différence.</strong>
          <br />
          Relancez vos clients avec bienveillance.
        </p>
        <button type="button" aria-label="Voir les conseils" onClick={onTip}>
          <ArrowRight size={17} />
        </button>
      </div>
    </>
  );
}
