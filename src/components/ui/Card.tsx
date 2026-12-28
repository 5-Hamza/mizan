import type { ReactNode } from 'react';
import { cx } from '../../utils/classNames.ts';

interface CardProps {
  eyebrow?: string;
  title?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

export function Card({ eyebrow, title, children, className, action }: CardProps) {
  return (
    <section className={cx('panel p-5', className)}>
      {eyebrow || title || action ? (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {eyebrow ? (
              <p className="text-xs font-medium tracking-[0.14em] text-ink-soft uppercase">{eyebrow}</p>
            ) : null}
            {title ? <h2 className="font-display text-2xl text-ink">{title}</h2> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
