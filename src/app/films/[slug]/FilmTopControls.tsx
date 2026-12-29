'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Share2 } from 'lucide-react';
import Toast from '@/shared/ui/Toast';

export default function FilmTopControls({ title }: { title: string }) {
  const [message, setMessage] = useState('');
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

  async function share() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Link copiado para a área de transferência');
    } catch {
      notify('Não foi possível compartilhar');
    }
  }

  return (
    <>
      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between gap-gutter-md px-gutter-md pt-gutter-md sm:px-page-margin">
        <Link
          href="/"
          className="liquid-glass-dark inline-flex min-h-10 items-center gap-1 rounded-full border border-white/20 px-gutter-md py-1.5 font-label text-label-md text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Início
        </Link>

        <button
          type="button"
          aria-label="Compartilhar filme"
          onClick={share}
          className="liquid-glass-dark inline-flex size-10 items-center justify-center rounded-full border border-white/20 text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Share2 className="size-4" aria-hidden="true" />
        </button>
      </div>
      <Toast message={message} visible={message.length > 0} />
    </>
  );
}
