import { Bell, Calendar, Check, Phone } from 'lucide-react';
import {
  daysOverdue,
  debtStatus,
  formatDue,
  formatMoney,
  formatPaymentDate,
  fullName,
  initials,
  avatarIndex,
  paidAmount,
  progressPercent,
  remaining,
  reminderMark,
  telHref,
} from '../logic.ts';
import type { Debt } from '../types.ts';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';

export function DetailScreen({
  debt,
  today,
  thresholds,
  onPay,
  onNotify,
  onEdit,
}: {
  debt: Debt;
  today: Date;
  thresholds: number[];
  onPay: () => void;
  onNotify: () => void;
  onEdit: () => void;
}) {
  const left = remaining(debt);
  const paid = paidAmount(debt);
  const status = debtStatus(debt, today);
  const percent = progressPercent(debt);
  const mark = reminderMark(debt, thresholds, today);
  const history = [...debt.payments].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="detail-screen">
      <div className="person-card">
        <span className={`avatar avatar-large avatar-${avatarIndex(debt.id)}`}>{initials(debt)}</span>
        <div className="person-info">
          <h2>{fullName(debt)}</h2>
          <a href={telHref(debt.phone)}>
            <Phone size={15} />
            {debt.phone}
          </a>
        </div>
        <button type="button" className="whatsapp-button" aria-label="Contacter sur WhatsApp" onClick={onNotify}>
          <WhatsAppIcon size={19} />
        </button>
      </div>
      <div className="balance-card">
        <div className="balance-line">
          <span>Total de la dette</span>
          <strong>{formatMoney(debt.total)}</strong>
        </div>
        <div className="balance-line paid-line">
          <span>Déjà payé</span>
          <strong>{formatMoney(paid)}</strong>
        </div>
        <div className="balance-line remaining-line">
          <span>Reste à payer</span>
          <strong>{formatMoney(left)}</strong>
        </div>
        <div className="progress-track">
          <span style={{ width: `${percent}%` }} />
        </div>
        <div className="progress-caption">
          <span>{percent}% remboursé</span>
          <span>{mark ? `${status} · ${mark}` : status}</span>
        </div>
      </div>
      <div className="detail-description">
        <div>
          <span className="eyebrow">MOTIF</span>
          <strong>{debt.label}</strong>
        </div>
        <div>
          <span className="eyebrow">ÉCHÉANCE</span>
          <strong>
            <Calendar size={15} />
            {formatDue(debt.due)}
          </strong>
        </div>
      </div>
      {status === 'En retard' ? (
        <p className="late-note">
          Retard de {daysOverdue(debt, today)} jour{daysOverdue(debt, today) > 1 ? 's' : ''}.
          {mark ? ` Seuil ${mark} atteint.` : ''}
        </p>
      ) : null}
      <div className="history-head">
        <div>
          <p className="eyebrow">SUIVI</p>
          <h3>Historique des paiements</h3>
        </div>
        <span className="history-count">
          {history.length} paiement{history.length > 1 ? 's' : ''}
        </span>
      </div>
      {history.length > 0 ? (
        <div className="history-list">
          {history.map((payment) => (
            <div key={payment.id} className="payment-history">
              <span className="history-dot">
                <Check size={14} />
              </span>
              <div>
                <strong>{formatMoney(payment.amount)}</strong>
                <span>
                  {formatPaymentDate(payment.date)} · {payment.method}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="history-empty">Aucun paiement enregistré pour le moment.</div>
      )}
      <div className="detail-actions">
        <button type="button" className="primary-button" onClick={onPay} disabled={left <= 0}>
          {left <= 0 ? 'Dette soldée' : 'Enregistrer un paiement'}
        </button>
        <button type="button" className="secondary-button" onClick={onNotify}>
          <Bell size={16} />
          Notifier le client
        </button>
        <button type="button" className="edit-link" onClick={onEdit}>
          Modifier la dette
        </button>
      </div>
    </section>
  );
}
