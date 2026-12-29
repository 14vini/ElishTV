import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SectionHeader({
  title,
  href,
  hrefLabel = 'Ver tudo',
  subtitle,
  count,
  aside,
  className,
}: {
  title: string;
  href?: string;
  /** Rótulo do link opcional à direita (padrão: "Ver tudo"). */
  hrefLabel?: string;
  /** Linha de apoio opcional abaixo do título. */
  subtitle?: string;
  /** Contagem opcional ao lado do título. */
  count?: number | string;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-gutter-md gap-y-1', className)}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex min-w-0 items-baseline gap-2">
          <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
          {count !== undefined && count !== '' ? (
            <span className="font-label text-label-md text-on-surface-variant tabular-nums">
              {count}
            </span>
          ) : null}
        </div>
        {subtitle ? (
          <p className="font-body text-body-md text-pretty text-on-surface-variant">{subtitle}</p>
        ) : null}
      </div>

      {aside || href ? (
        <div className="flex shrink-0 items-center gap-gutter-md">
          {aside ? (
            <div className="font-label text-label-md text-on-surface-variant">{aside}</div>
          ) : null}
          {href ? (
            <Link
              href={href}
              className="group/all inline-flex items-center gap-0.5 rounded-sm font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {hrefLabel}
              <ChevronRight
                className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/all:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
