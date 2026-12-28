import { cn } from '@/lib/utils';

export default function Panel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-lg border border-outline-variant/25 bg-surface-container-low p-gutter-md',
        className,
      )}
    >
      {children}
    </div>
  );
}
