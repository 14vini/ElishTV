'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, Play } from 'lucide-react';
import Button from './Button';
import Toast from './Toast';

export default function FilmActions({ title, slug }: { title: string; slug: string }) {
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
        <Button href={`/films/${slug}/player`} className="px-gutter-xl">
          <Play className="size-5" fill="currentColor" aria-hidden="true" />
          Play Film
        </Button>
        <Button variant="glassDark" onClick={() => notify(`Trailer: ${title}`)}>
          Watch Trailer
        </Button>
        <button
          type="button"
          aria-label={added ? 'In My List' : 'Add to My List'}
          aria-pressed={added}
          onClick={() => {
            setAdded((value) => !value);
            notify(added ? 'Removed from My List' : 'Added to My List');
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
