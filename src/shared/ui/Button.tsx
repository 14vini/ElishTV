import Link from 'next/link';
import { cn } from '@/lib/utils';

type Variant = 'inverse' | 'surface' | 'glassDark' | 'accent';

const variants: Record<Variant, string> = {
  inverse:
    'bg-inverse-surface text-inverse-on-surface shadow-[0_8px_24px_-6px_rgba(255,255,255,0.28)] hover:scale-[1.02] active:scale-[0.98]',
  surface:
    'liquid-glass border border-outline-variant/25 text-on-surface hover:bg-on-surface/10',
  glassDark:
    'liquid-glass-dark border border-white/20 text-on-media hover:bg-white/15',
  accent: 'bg-accent text-white hover:opacity-90',
};

const base =
  'inline-flex items-center justify-center gap-gutter-sm rounded-full px-gutter-lg py-3 font-label text-label-lg transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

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
