import type { Metadata } from 'next';
import AppShell from '@/shared/ui/AppShell';
import { eras, getEra, getEraAccent, getFilmsByEra } from '@/lib/catalog';
import { eraCoverById } from '@/lib/era-covers';
import ErasExplorer from './ErasExplorer';

export const metadata: Metadata = {
  title: 'Eras — Eilish TV+',
  description:
    'Cada ciclo de álbum, turnê e capítulo visual de Billie Eilish, de 2017 a 2026, com capas oficiais e filmes de cada era.',
};

export default async function ErasPage({
  searchParams,
}: {
  searchParams: Promise<{ era?: string }>;
}) {
  const { era: eraParam } = await searchParams;
  const selected = getEra(eraParam ?? '') ?? eras[0];
  const accent = getEraAccent(selected.id);
  const filmsByEra = Object.fromEntries(eras.map((era) => [era.id, getFilmsByEra(era.id)]));

  return (
    <AppShell active="eras" accent={accent}>
      <ErasExplorer
        eras={eras}
        covers={eraCoverById}
        filmsByEra={filmsByEra}
        initialEraId={selected.id}
      />
    </AppShell>
  );
}
