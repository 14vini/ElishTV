import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PlayerStage from '@/shared/ui/PlayerStage';
import { getEraAccent, getFilm } from '@/lib/catalog';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilm(slug);
  return { title: film ? `${film.title} — Player — Eilish TV+` : 'Eilish TV+' };
}

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) notFound();

  return (
    <PlayerStage
      title={film.title}
      image={film.image}
      imageAlt={film.imageAlt}
      backHref={`/films/${film.slug}`}
      accent={getEraAccent(film.eraId)}
      venue={film.venue}
      totalDuration={film.duration}
      chapters={(film.chapters ?? []).map((chapter) => ({
        number: chapter.number,
        time: chapter.time,
        title: chapter.title,
        description: chapter.description,
        stage: chapter.stage,
        duration: chapter.duration,
      }))}
    />
  );
}
