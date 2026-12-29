import Link from 'next/link';
import { CalendarDays, Disc3, Home, Newspaper, Sparkles, SquarePlay } from 'lucide-react';
import { cn } from '@/lib/utils';

const tabs = [
  { key: 'home', label: 'Início', href: '/', icon: Home },
  { key: 'videos', label: 'Vídeos', href: '/videos', icon: SquarePlay },
  { key: 'shows', label: 'Shows', href: '/shows', icon: CalendarDays },
  { key: 'music', label: 'Música', href: '/music', icon: Disc3 },
  { key: 'eras', label: 'Eras', href: '/eras', icon: Sparkles },
  { key: 'news', label: 'Notícias', href: '/news', icon: Newspaper },
];

export default function MobileTabBar({ active }: { active: string }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 grid grid-cols-6 items-center gap-0.5 rounded-full border border-outline-variant/25 bg-surface-container-high p-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)] md:hidden"
    >
      {tabs.map(({ key, label, href, icon: Icon }) => {
        const isActive = key === active || (active === 'tours' && key === 'shows');
        return (
          <Link
            key={key}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 font-label text-[10px] leading-none transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              isActive
                ? 'bg-surface-container-highest text-primary'
                : 'text-on-surface-variant hover:text-on-surface',
            )}
          >
            <Icon className="size-5 shrink-0" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
            <span className="whitespace-nowrap">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
