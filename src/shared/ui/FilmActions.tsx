'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { Plus, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import Toast from './Toast';

export default function FilmActions({
  slug,
  trailerYoutubeId,
}: {
  slug: string;
  trailerYoutubeId?: string;
}) {
  const [message, setMessage] = useState('');
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function notify(text: string) {
    setMessage(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), 2500);
  }

  /**
   * "Assistir" rola até o player embutido na própria página e já dispara o play
   * (um clique só, sem passar por outra tela). Se o player não puder tocar aqui
   * (link externo/busca), só rola até a seção do player.
   */
  function handlePlay(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    const section = document.getElementById('player');
    if (!section) return;
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    section.querySelector<HTMLButtonElement>('button[aria-label^="Reproduzir "]')?.click();
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#player`);
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-gutter-sm pt-1">
        <Link
          href="#player"
          onClick={handlePlay}
          className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-inverse-surface px-gutter-lg py-2.5 font-label text-label-lg text-inverse-on-surface shadow-[0_8px_24px_-6px_rgba(255,255,255,0.28)] transition-all duration-state-change ease-state-change hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Play className="size-4" fill="currentColor" aria-hidden="true" />
          Assistir
        </Link>
        {trailerYoutubeId ? (
          <a
            href="#trailer"
            className="liquid-glass-dark inline-flex items-center justify-center gap-gutter-sm rounded-full border border-white/20 px-gutter-lg py-2.5 font-label text-label-lg text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Assistir trailer
          </a>
        ) : null}
        <button
          type="button"
          aria-label={added ? 'Na Minha lista' : 'Adicionar à Minha lista'}
          aria-pressed={added}
          onClick={() => {
            setAdded((value) => !value);
            notify(added ? 'Removido da Minha lista' : 'Adicionado à Minha lista');
          }}
          className="liquid-glass-dark inline-flex size-10 items-center justify-center rounded-full border border-white/20 text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Plus
            className={cn(
              'size-4 transition-transform duration-state-change',
              added && 'rotate-45',
            )}
            aria-hidden="true"
          />
        </button>
      </div>
      <Toast message={message} visible={message.length > 0} />
    </>
  );
}
