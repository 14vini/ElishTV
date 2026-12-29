import { getShows } from '@/lib/server/shows';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const result = await getShows();
  const year = searchParams.get('year')?.trim();
  const country = searchParams.get('country')?.trim().toLowerCase();
  const query = searchParams.get('q')?.trim().toLowerCase();

  const shows = result.shows.filter((show) => {
    if (year && String(show.year) !== year) return false;
    if (country && !show.country.toLowerCase().includes(country)) return false;
    if (query) {
      const haystack = `${show.city} ${show.country} ${show.venue} ${show.tour}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  return Response.json({ ...result, shows, count: shows.length, total: result.shows.length });
}
