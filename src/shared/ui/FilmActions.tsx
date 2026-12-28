'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, Play } from 'lucide-react';
import Button from './Button';
import Toast from './Toast';

export default function FilmActions({ title }: { title: string }) {
  const [message, setMessage] = useState('');
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function notify(text: string) {
    setMessage(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), 2500);
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
        <Button onClick={() => notify(`Playing ${title}`)}>
          <Play className="size-5" fill="currentColor" aria-hidden="true" />
          Play Film
        </Button>
        <Button variant="surface" onClick={() => notify(`Trailer: ${title}`)}>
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
          className="inline-flex size-11 items-center justify-center rounded-full border border-outline-variant/25 bg-surface-container-high/85 text-on-surface backdrop-blur-md transition-colors duration-state-change ease-state-change hover:bg-surface-container-highest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Plus className={`size-5 transition-transform duration-state-change ${added ? 'rotate-45' : ''}`} />
        </button>
      </div>
      <Toast message={message} visible={message.length > 0} />
    </>
  );
}
