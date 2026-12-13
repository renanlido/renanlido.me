import { redirectToPreviewURL } from '@prismicio/next';
import type { NextRequest } from 'next/server';

import { createClient } from '@/prismicio';

export async function GET(request: NextRequest) {
  return redirectToPreviewURL({
    client: createClient(),
    request,
    defaultURL: '/blog',
  });
}
