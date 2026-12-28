import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../utils/classNames.ts';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'quiet-danger' | 'inverse';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-copper text-cream hover:bg-copper-deep',
  secondary: 'border border-line bg-sand text-ink hover:bg-line',
  ghost: 'bg-transparent text-ink hover:bg-sand',
  danger: 'bg-[#9f1239] text-[#fff8f8] hover:bg-[#881337]',
  'quiet-danger':
    'bg-transparent text-[#9f1239] hover:bg-[#fde8ee] dark:text-[#fb7185] dark:hover:bg-[#3f1622]',
  inverse: 'border border-cream/25 bg-cream/10 text-cream hover:bg-cream/20',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-3 text-sm',
  md: 'min-h-11 px-4 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
