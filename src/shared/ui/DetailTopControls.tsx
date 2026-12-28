'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDownToLine, ChevronLeft, Share2 } from 'lucide-react';
import Toast from './Toast';

export default function DetailTopControls({ title }: { title: string }) {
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
      notify('Link copied to clipboard');
    } catch {
      notify('Unable to share');
    }
  }

  return (
    <>
      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between gap-gutter-md px-gutter-md pt-gutter-lg sm:px-page-margin">
        <Link
          href="/"
          aria-label="Back to Home"
          className="liquid-glass-dark inline-flex items-center gap-gutter-xs rounded-full border border-white/20 px-gutter-md py-2 font-label text-label-md text-on-media transition-colors duration-state-change ease-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Back
        </Link>

        <div className="liquid-glass-dark inline-flex items-center gap-1 rounded-full border border-white/20 p-1">
          <button
            type="button"
            aria-label="Download film"
            onClick={() => notify('Download started')}
            className="inline-flex size-9 items-center justify-center rounded-full text-on-media transition-colors duration-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowDownToLine className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Share film"
            onClick={share}
            className="inline-flex size-9 items-center justify-center rounded-full text-on-media transition-colors duration-state-change hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Share2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <Toast message={message} visible={message.length > 0} />
    </>
  );
}
