import { searchYouTubeVideos } from '@/lib/server/youtube';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('q') ?? '').trim();
  if (query.length < 3 || query.length > 160) {
    return Response.json(
      { error: 'Parâmetro q obrigatório, com 3 a 160 caracteres.' },
      { status: 400 },
    );
  }
  const rawMax = Number(searchParams.get('max') ?? 8);
  const maxResults = Number.isFinite(rawMax) ? Math.min(Math.max(Math.round(rawMax), 1), 12) : 8;
  const result = await searchYouTubeVideos(query, { maxResults });
  return Response.json(result);
}
