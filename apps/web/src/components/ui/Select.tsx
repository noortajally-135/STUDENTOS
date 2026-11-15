import type { SelectHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  compact?: boolean;
};

export function Select({ className, compact, children, ...rest }: Props) {
  return (
    <span className={cn('select-wrap', compact && 'select-wrap-compact')}>
      <select className={cn('input select-input', compact && 'input-compact', className)} {...rest}>
        {children}
      </select>
      <span className="select-chevron" aria-hidden>
        ▾
      </span>
    </span>
  );
}
