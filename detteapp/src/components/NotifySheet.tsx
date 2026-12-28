import { useEffect, useState } from 'react';
import { Phone } from 'lucide-react';
import { isIosDevice, phoneDigits, smsHref, TONES, whatsappHref } from '../logic.ts';
import { messageFor } from '../messages.ts';
import type { Debt, Templates, Tone } from '../types.ts';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';

export function NotifySheet({
  debt,
  tone,
  structure,
  templates,
  onTone,
  onCancel,
  onSent,
}: {
  debt: Debt;
  tone: Tone;
  structure: string;
  templates: Templates;
  onTone: (tone: Tone) => void;
  onCancel: () => void;
  onSent: (channel: 'SMS' | 'WhatsApp') => void;
}) {
  const [message, setMessage] = useState(() => messageFor(tone, debt, structure, templates));

  useEffect(() => {
    setMessage(messageFor(tone, debt, structure, templates));
  }, [tone, debt, structure, templates]);

  const ready = phoneDigits(debt.phone).length >= 8 && message.trim().length > 0;
  const sms = smsHref(debt.phone, message, isIosDevice());
  const whatsapp = whatsappHref(debt.phone, message);

  return (
    <>
      <div className="sheet-heading">
        <p className="eyebrow">RELANCE CLIENT</p>
        <h2 id="modal-title">
          Notifier {debt.first} {debt.last}
        </h2>
        <p className="phone-line">
          <Phone size={14} />
          {debt.phone}
        </p>
      </div>
      <div className="tone-tabs" role="tablist" aria-label="Ton du message">
        {TONES.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tone === item}
            className={tone === item ? 'active' : ''}
            onClick={() => onTone(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor="notify-message">
        Message de relance modifiable
      </label>
      <textarea
        id="notify-message"
        className="message-input"
        value={message}
        maxLength={500}
        onChange={(event) => setMessage(event.target.value)}
      />
      <div className="message-count">{message.length}/500 caractères</div>
      {ready ? (
        <div className="notify-actions">
          <a className="sms-button" href={sms} onClick={() => onSent('SMS')}>
            SMS
          </a>
          <a
            className="whatsapp-send"
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onSent('WhatsApp')}
          >
            <WhatsAppIcon size={16} />
            WhatsApp
          </a>
        </div>
      ) : (
        <p className="field-help">Indiquez un numéro de téléphone à 8 chiffres ou plus pour envoyer la relance.</p>
      )}
      <button type="button" className="cancel-link" onClick={onCancel}>
        Annuler
      </button>
    </>
  );
}
