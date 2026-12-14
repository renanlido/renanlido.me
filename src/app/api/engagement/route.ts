import { getPreviewRef } from '@prismicio/next';
import { getPost } from '@/lib/blog';
import { eventSchema, recordEvent } from '@/lib/engagement';

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const url = new URL(request.url);
  if (
    !origin ||
    (origin !== url.origin &&
      origin !== url.protocol + '//' + request.headers.get('host'))
  )
    return new Response(null, { status: 403 });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
    return new Response(null, { status: 415 });
  if (!process.env.REDIS_URL || (await getPreviewRef()))
    return new Response(null, { status: 204 });
  const raw = await request.text();
  if (raw.length > 512) return new Response(null, { status: 413 });
  try {
    const input = eventSchema.safeParse(JSON.parse(raw));
    if (!input.success) return new Response(null, { status: 400 });
    const { article } = input.data;
    if (article && !(await getPost(article)))
      return new Response(null, { status: 404 });
    const result = await recordEvent(input.data);
    return Response.json(result, {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (error) {
    return new Response(null, {
      status: error instanceof SyntaxError ? 400 : 503,
    });
  }
}
