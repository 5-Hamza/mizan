import { Bell } from 'lucide-react';
import {
  avatarIndex,
  debtStatus,
  formatMoney,
  fullName,
  initials,
  paidAmount,
  remaining,
} from '../logic.ts';
import type { Debt } from '../types.ts';

export function DebtRow({
  debt,
  compact = false,
  today,
  onOpen,
  onNotify,
}: {
  debt: Debt;
  compact?: boolean;
  today: Date;
  onOpen: () => void;
  onNotify: () => void;
}) {
  const left = remaining(debt);
  const status = debtStatus(debt, today);
  const badgeClass =
    status === 'En retard' ? 'status-late' : status === 'Soldé' ? 'status-paid' : 'status-open';

  return (
    <article className={compact ? 'debt-row compact' : 'debt-row'}>
      <button
        type="button"
        className="debt-main"
        onClick={onOpen}
        aria-label={`Ouvrir la dette de ${fullName(debt)}, reste ${formatMoney(left)}`}
      >
        <span className={`avatar avatar-${avatarIndex(debt.id)}`}>{initials(debt)}</span>
        <span className="debt-info">
          <span className="debt-name">
            {debt.first} {debt.last}
          </span>
          <span className="debt-desc">{compact ? debt.label : debt.phone}</span>
        </span>
        <span className="debt-amount">
          <strong className={left > 0 ? 'amount-danger' : 'amount-success'}>{formatMoney(left)}</strong>
          <span className={`status-badge ${badgeClass}`}>
            <span />
            {status}
          </span>
        </span>
      </button>
      {compact ? null : (
        <div className="debt-meta">
          <span>{debt.label}</span>
          <span>
            Total {formatMoney(debt.total)} <i>·</i> Payé <b>{formatMoney(paidAmount(debt))}</b>
          </span>
        </div>
      )}
      <button
        type="button"
        className="notify-icon"
        aria-label={`Notifier ${fullName(debt)}`}
        onClick={onNotify}
      >
        <Bell size={17} />
      </button>
    </article>
  );
}
