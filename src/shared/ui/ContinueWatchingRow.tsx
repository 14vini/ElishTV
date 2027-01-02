'use client';

import { useEffect, useState } from 'react';
import {
  WATCH_PROGRESS_EVENT,
  WATCH_PROGRESS_KEY,
  readWatchProgress,
  type ContinueEntry,
} from '@/lib/watch-progress';
import ContentRow from './ContentRow';
import ContinueWatchingThumb from './ContinueWatchingThumb';

const COMPLETED_PROGRESS = 0.97;
const MAX_VISIBLE = 10;

function mergeEntries(initial: ContinueEntry[], saved: ContinueEntry[]): ContinueEntry[] {
  const completed = new Set(
    saved.filter((entry) => entry.progress >= COMPLETED_PROGRESS).map((entry) => entry.slug),
  );
  const active = saved.filter(
    (entry) => entry.progress > 0.01 && entry.progress < COMPLETED_PROGRESS,
  );
  const seen = new Set(active.map((entry) => entry.slug));
  const merged = [...active];
  for (const entry of initial) {
    if (completed.has(entry.slug) || seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    merged.push(entry);
  }
  return merged.slice(0, MAX_VISIBLE);
}

/**
 * "Continuar assistindo" com progresso real persistido no navegador.
 * No SSR mostra os títulos do catálogo; ao hidratar, mescla o progresso salvo localmente
 * (filmes assistidos recentemente entram na frente e concluídos saem da lista).
 */
export default function ContinueWatchingRow({ initial }: { initial: ContinueEntry[] }) {
  // `null` = ainda não leu o localStorage (mantém o HTML do servidor igual ao primeiro render).
  const [saved, setSaved] = useState<ContinueEntry[] | null>(null);

  useEffect(() => {
    const sync = () => setSaved(readWatchProgress());
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === WATCH_PROGRESS_KEY) sync();
    };
    window.addEventListener(WATCH_PROGRESS_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(WATCH_PROGRESS_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const entries = saved === null ? initial : mergeEntries(initial, saved);
  if (entries.length === 0) return null;

  return (
    <ContentRow
      title="Continuar assistindo"
      itemClassName="w-[72vw] shrink-0 snap-start sm:w-[360px] lg:w-[420px]"
    >
      {entries.map((entry) => (
        <ContinueWatchingThumb key={entry.slug} entry={entry} />
      ))}
    </ContentRow>
  );
}
