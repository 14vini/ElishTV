'use client';

import { useRouter } from 'next/navigation';
import { Shuffle } from 'lucide-react';
import { films } from '@/lib/catalog';

export default function SurpriseMeButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        const pick = films[Math.floor(Math.random() * films.length)];
        router.push(`/films/${pick.slug}`);
      }}
      aria-label="Surprise Me"
      className="liquid-glass inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant/25 px-gutter-md py-2 font-label text-label-md text-on-surface transition-colors duration-state-change ease-state-change hover:bg-on-surface/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Shuffle className="size-4 text-accent" strokeWidth={2} aria-hidden="true" />
      <span className="hidden sm:inline">Surprise Me</span>
    </button>
  );
}
