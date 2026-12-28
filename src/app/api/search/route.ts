import { searchCatalog } from '@/lib/catalog';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? undefined;
  const results = searchCatalog(q, category);

  return Response.json({ query: q, category: category ?? null, count: results.length, results });
}
