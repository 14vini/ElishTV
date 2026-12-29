import { getNews } from '@/lib/server/news';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const result = await getNews(searchParams.get('lang'));
  return Response.json(result);
}
