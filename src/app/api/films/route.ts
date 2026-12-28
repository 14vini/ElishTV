import { films, searchCatalog } from '@/lib/catalog';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? '';
  const era = searchParams.get('era') ?? undefined;
  const category = searchParams.get('category') ?? undefined;
  const type = searchParams.get('type');

  const results = searchCatalog(q, category).filter(
    (film) => (!era || film.eraId === era) && (!type || film.type === type),
  );

  return Response.json({ count: results.length, films: results });
}
