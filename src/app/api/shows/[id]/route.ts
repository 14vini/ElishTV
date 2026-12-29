import { getShowById } from '@/lib/server/shows';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const show = await getShowById(id);
  if (!show) {
    return Response.json({ error: 'Show não encontrado.' }, { status: 404 });
  }
  return Response.json({ show });
}
