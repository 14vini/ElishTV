import { getSocialFeed } from '@/lib/server/social';

export const dynamic = 'force-dynamic';

export async function GET() {
  const result = await getSocialFeed();
  return Response.json(result);
}
