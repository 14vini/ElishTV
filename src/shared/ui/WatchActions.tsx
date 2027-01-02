'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, ExternalLink, Info, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type CopyState = 'idle' | 'copied' | 'error';

const pillBase =
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3.5 font-label text-label-lg whitespace-nowrap transition-[color,background-color,border-color,opacity,transform,box-shadow] duration-state-change ease-state-change motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background';
const pillPrimary =
  'bg-primary text-on-primary shadow-[0_14px_34px_-16px_rgba(10,132,255,0.85)] hover:opacity-90';
const pillSecondary =
  'border border-outline-variant/30 bg-surface-container/70 text-on-surface hover:border-outline-variant/60 hover:bg-surface-container-high';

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
  detailsHref?: string;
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
        <a href={openHref} target="_blank" rel="noopener noreferrer" className={cn(pillBase, pillPrimary)}>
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
        className={cn(
          pillBase,
          pillSecondary,
          copyState === 'copied' && 'border-primary/50 text-primary',
          copyState === 'error' && 'border-error/50 text-error',
        )}
      >
        {copyState === 'copied' ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <Share2 className="size-4" aria-hidden="true" />
        )}
        {shareLabel}
      </button>

      {detailsHref ? (
        <Link href={detailsHref} className={cn(pillBase, pillSecondary)}>
          <Info className="size-4" aria-hidden="true" />
          Ver detalhes
        </Link>
      ) : null}

      {nextHref && nextLabel ? (
        <Link
          href={nextHref}
          className="group/next inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-full border border-transparent px-3 font-label text-label-lg text-on-surface-variant transition-[color,background-color,border-color] duration-state-change ease-state-change hover:border-outline-variant/30 hover:bg-surface-container hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:ml-auto"
        >
          <span className="max-w-[200px] truncate sm:max-w-[240px]">Próximo: {nextLabel}</span>
          <ArrowRight
            className="size-4 shrink-0 transition-transform duration-state-change ease-state-change motion-safe:group-hover/next:translate-x-0.5"
            aria-hidden="true"
          />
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
