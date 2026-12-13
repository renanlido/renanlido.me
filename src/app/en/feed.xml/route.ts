import { rssResponse } from '@/lib/feed';

export const revalidate = 60;
export function GET() {
  return rssResponse('en');
}
