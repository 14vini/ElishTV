import { getOfficialVideos } from '@/lib/server/youtube';

export const dynamic = 'force-dynamic';

export async function GET() {
  const result = await getOfficialVideos();
  return Response.json(result);
}
