'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Toast({
  message,
  visible,
}: {
  message: string;
  visible: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'fixed bottom-gutter-lg right-gutter-lg z-50 flex items-center gap-gutter-sm rounded-md border border-outline-variant/30 bg-surface-container-highest px-gutter-md py-gutter-sm font-label text-label-md text-on-surface shadow-lg transition-opacity duration-surface-enter ease-surface-enter',
        visible ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <Check className="size-4 text-primary" aria-hidden="true" />
      {message}
    </div>
  );
}
