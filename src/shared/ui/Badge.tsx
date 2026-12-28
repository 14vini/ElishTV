import { cn } from '@/lib/utils';

const tones = {
  default: 'bg-surface-container-high/90 text-on-surface border-outline-variant/20',
  success: 'bg-primary-container/20 text-primary border-primary/40',
  warning: 'bg-surface-container-highest text-on-surface-variant border-outline-variant/30',
  danger: 'bg-error/15 text-error border-error/40',
} as const;

export default function Badge({
  children,
  tone = 'default',
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border px-gutter-sm py-gutter-xs font-label text-label-sm',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
