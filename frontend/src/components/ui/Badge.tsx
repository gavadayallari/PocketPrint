import type { ReactNode } from 'react';

type BadgeVariant = 'charcoal' | 'sage' | 'beige' | 'outline';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  charcoal: 'bg-charcoal text-warm-white',
  sage: 'bg-sage-green/55 text-charcoal',
  beige: 'bg-soft-beige text-charcoal',
  outline: 'border border-border-subtle bg-warm-white/80 text-charcoal-muted',
};

export function Badge({ children, variant = 'beige', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide ${VARIANT_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

