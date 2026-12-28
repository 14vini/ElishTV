import { browseCategories, eras } from '@/lib/catalog';

export async function GET() {
  return Response.json({ eras, categories: browseCategories });
}
