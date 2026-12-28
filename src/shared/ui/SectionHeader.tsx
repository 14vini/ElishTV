import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SectionHeader({
  title,
  href,
  aside,
  className,
}: {
  title: string;
  href?: string;
  aside?: React.ReactNode;
  className?: string;
}) {
  const heading = (
    <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
  );

  return (
    <div className={cn('flex items-baseline justify-between gap-gutter-md', className)}>
      {href ? (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-on-surface transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {heading}
          <ChevronRight className="size-5 text-on-surface-variant" aria-hidden="true" />
        </Link>
      ) : (
        heading
      )}
      {aside ? (
        <div className="font-label text-label-md text-on-surface-variant">{aside}</div>
      ) : null}
    </div>
  );
}
