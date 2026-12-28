import { getFilm } from '@/lib/catalog';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) return Response.json({ error: 'Film not found' }, { status: 404 });
  return Response.json(film);
}
