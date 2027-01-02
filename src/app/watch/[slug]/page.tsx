import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getFilm } from '@/lib/catalog';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilm(slug);
  return { title: film ? `${film.title} — Eilish TV+` : 'Eilish TV+' };
}

/**
 * O player agora vive junto com a página de detalhes (`/films/[slug]#player`).
 * Esta rota mantém links antigos funcionando, redirecionando para a tela unificada.
 */
export default async function WatchRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) notFound();
  redirect(`/films/${film.slug}#player`);
}
