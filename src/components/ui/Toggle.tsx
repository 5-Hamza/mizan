import { useId } from 'react';
import { cx } from '../../utils/classNames.ts';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  tone?: 'default' | 'inverse';
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  tone = 'default',
}: ToggleProps) {
  const descriptionId = useId();
  const inverse = tone === 'inverse';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={description ? descriptionId : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        'flex w-full items-center justify-between gap-4 rounded-2xl text-left disabled:opacity-50',
        inverse ? 'text-cream' : 'text-ink',
      )}
    >
      <span>
        <span className="block text-base font-medium">{label}</span>
        {description ? (
          <span id={descriptionId} className={cx('mt-1 block text-sm', inverse ? 'text-cream/75' : 'text-ink-soft')}>
            {description}
          </span>
        ) : null}
        <span className={cx('mt-2 block text-sm font-medium', inverse ? 'text-gold' : 'text-copper')}>
          {checked ? 'Activé' : 'Désactivé'}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={cx(
          'relative h-7 w-12 shrink-0 rounded-full',
          checked ? (inverse ? 'bg-gold' : 'bg-copper') : inverse ? 'bg-cream/25' : 'bg-line',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 left-0.5 size-6 rounded-full transition-transform',
            inverse ? 'bg-moss' : 'bg-paper-2',
            checked && 'translate-x-5',
          )}
        />
      </span>
    </button>
  );
}
