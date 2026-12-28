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
      className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant/25 bg-surface-container-high px-gutter-md py-2 font-label text-label-md text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Shuffle className="size-4" strokeWidth={2} aria-hidden="true" />
      <span className="hidden sm:inline">Surprise Me</span>
    </button>
  );
}
