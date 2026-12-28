import Link from 'next/link';
import { cn } from '@/lib/utils';

type Variant = 'inverse' | 'surface' | 'accent';

const variants: Record<Variant, string> = {
  inverse: 'bg-inverse-surface text-inverse-on-surface hover:opacity-90',
  surface:
    'bg-surface-container-high/85 text-on-surface border border-outline-variant/25 backdrop-blur-md hover:bg-surface-container-highest',
  accent: 'bg-accent text-white hover:opacity-90',
};

const base =
  'inline-flex items-center justify-center gap-gutter-sm rounded-full px-gutter-lg py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

export default function Button({
  children,
  variant = 'inverse',
  href,
  className,
  ...props
}: {
  children: React.ReactNode;
  variant?: Variant;
  href?: string;
  className?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'>) {
  if (href) {
    return (
      <Link href={href} className={cn(base, variants[variant], className)}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cn(base, variants[variant], className)} {...props}>
      {children}
    </button>
  );
}
