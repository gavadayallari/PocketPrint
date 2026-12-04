import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  align?: 'left' | 'center';
  rightSlot?: ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  align = 'left',
  rightSlot,
}: SectionHeadingProps) {
  const isCentered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-4 ${
        isCentered
          ? 'items-center text-center max-w-2xl mx-auto'
          : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={isCentered ? 'space-y-3' : 'max-w-xl space-y-2.5'}>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
            {eyebrow}
          </p>
        )}
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal leading-[1.12]">
          {title}
        </h2>
        {description && (
          <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}

      {actionLabel && actionTo && !rightSlot && (
        <Link
          to={actionTo}
          className="group inline-flex items-center gap-2 text-sm font-medium text-charcoal hover:text-charcoal-muted transition-colors shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

