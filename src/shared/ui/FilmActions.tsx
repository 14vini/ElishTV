'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, Play } from 'lucide-react';
import Button from './Button';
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

  return (
    <>
      <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
        <Button href={`/watch/${slug}`} className="px-gutter-xl">
          <Play className="size-5" fill="currentColor" aria-hidden="true" />
          Assistir
        </Button>
        {trailerYoutubeId ? (
          <Button variant="glassDark" href={`/watch/${slug}#trailer`}>
            Assistir trailer
          </Button>
        ) : null}
        <button
          type="button"
          aria-label={added ? 'Na Minha lista' : 'Adicionar à Minha lista'}
          aria-pressed={added}
          onClick={() => {
            setAdded((value) => !value);
            notify(added ? 'Removido da Minha lista' : 'Adicionado à Minha lista');
          }}
          className="liquid-glass-dark inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Plus
            className={`size-5 transition-transform duration-state-change ${added ? 'rotate-45' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>
      <Toast message={message} visible={message.length > 0} />
    </>
  );
}
