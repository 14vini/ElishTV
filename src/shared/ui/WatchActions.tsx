'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, ExternalLink, Info, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type CopyState = 'idle' | 'copied' | 'error';

const pillBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const pillSecondary =
  'border border-outline-variant/30 bg-surface-container text-on-surface hover:bg-surface-container-high';

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy path (insecure context / permission denied).
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export default function WatchActions({
  sharePath,
  shareTitle,
  openHref,
  openLabel,
  detailsHref,
  nextHref,
  nextLabel,
}: {
  sharePath: string;
  shareTitle: string;
  openHref?: string;
  openLabel?: string;
  detailsHref: string;
  nextHref?: string;
  nextLabel?: string;
}) {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function notifyCopy(state: CopyState) {
    setCopyState(state);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyState('idle'), 2400);
  }

  async function handleShare() {
    const url = new URL(sharePath, window.location.origin).toString();
    const ok = await copyToClipboard(url);
    notifyCopy(ok ? 'copied' : 'error');
  }

  const shareLabel =
    copyState === 'copied' ? 'Link copiado!' : copyState === 'error' ? 'Falha ao copiar' : 'Compartilhar';

  return (
    <div className="flex flex-wrap items-center gap-gutter-sm">
      {openHref && openLabel ? (
        <a
          href={openHref}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(pillBase, 'bg-primary text-on-primary hover:opacity-90')}
        >
          {openLabel}
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      ) : null}

      <button
        type="button"
        onClick={() => void handleShare()}
        aria-label={
          copyState === 'copied'
            ? 'Link copiado para a área de transferência'
            : copyState === 'error'
              ? 'Não foi possível copiar o link'
              : `Compartilhar ${shareTitle}`
        }
        className={cn(pillBase, pillSecondary, copyState === 'copied' && 'border-primary/50 text-primary')}
      >
        {copyState === 'copied' ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <Share2 className="size-4" aria-hidden="true" />
        )}
        {shareLabel}
      </button>

      <Link href={detailsHref} className={cn(pillBase, pillSecondary)}>
        <Info className="size-4" aria-hidden="true" />
        Ver detalhes
      </Link>

      {nextHref && nextLabel ? (
        <Link
          href={nextHref}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 font-label text-label-lg text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:ml-auto"
        >
          <span className="max-w-[240px] truncate">Próximo: {nextLabel}</span>
          <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
        </Link>
      ) : null}

      <span role="status" aria-live="polite" className="sr-only">
        {copyState === 'copied'
          ? 'Link copiado para a área de transferência.'
          : copyState === 'error'
            ? 'Não foi possível copiar o link. Copie pela barra de endereço.'
            : ''}
      </span>
    </div>
  );
}
