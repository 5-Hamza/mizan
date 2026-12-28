import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cx } from '../../utils/classNames.ts';

export function Table({
  children,
  caption,
  className,
}: {
  children: ReactNode;
  caption: string;
  className?: string;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)]">
      {/* contain-paint empêche le tableau large d'élargir le défilement de la page. */}
      <div className="contain-paint overflow-x-auto">
        <table className={cx('w-full border-collapse text-left', className ?? 'min-w-[52rem]')}>
          <caption className="sr-only">{caption}</caption>
          {children}
        </table>
      </div>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="border-b border-line text-sm text-ink-soft">{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function TFoot({ children }: { children: ReactNode }) {
  return <tfoot className="border-t border-line bg-sand/70 font-medium text-ink">{children}</tfoot>;
}

export function Tr({ children, className }: { children: ReactNode; className?: string }) {
  return <tr className={cx('border-b border-line last:border-b-0', className)}>{children}</tr>;
}

export function Th({
  children,
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th {...props} className={cx('px-3 py-3 font-medium', className)}>
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & HTMLAttributes<HTMLTableCellElement>) {
  return (
    <td {...props} className={cx('px-3 py-3 align-middle', className)}>
      {children}
    </td>
  );
}
