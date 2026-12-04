import { useState } from 'react';
import { X, Sparkles } from 'lucide-react';

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-charcoal text-warm-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="hidden sm:block w-6" aria-hidden="true" />
        <p className="flex items-center gap-2 text-center font-normal tracking-wide text-warm-white/90 mx-auto">
          <Sparkles className="h-3.5 w-3.5 text-sage-green shrink-0" />
          <span>
            <strong className="font-medium text-warm-white">PocketPrint</strong> — Print Small. Create Big.
            <span className="ml-2 rounded-full bg-warm-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-sage-green">
              Demo Storefront Preview
            </span>
          </span>
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="rounded-full p-1 text-warm-white/70 hover:bg-warm-white/10 hover:text-warm-white transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

