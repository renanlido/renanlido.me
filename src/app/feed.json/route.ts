import { getPosts } from '@/lib/blog';
import { jsonFeed } from '@/lib/feed';

export const dynamic = 'force-dynamic';
export async function GET() {
  return Response.json(jsonFeed(await getPosts('fresh')), {
    headers: {
      'Cache-Control': 'public, max-age=0, s-maxage=30',
      'Content-Type': 'application/feed+json; charset=utf-8',
    },
  });
}
