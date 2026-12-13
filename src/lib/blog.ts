import {
  NotFoundError,
  RefExpiredError,
  RefNotFoundError,
} from '@prismicio/client';
import { cache } from 'react';
import { z } from 'zod';

import { createClient } from '@/prismicio';

import { fromPrismic } from './article';

export const getPosts = cache(async (mode: 'cached' | 'fresh' = 'cached') => {
  const client =
    mode === 'fresh'
      ? createClient()
      : createClient({
          fetchOptions: {
            next: { revalidate: 60 },
            signal: AbortSignal.timeout(12000),
          },
        });
  client.disableAutoPreviews();
  const docs = await client.getAllByType('article');
  const articles = docs.map((doc) => {
    try {
      return fromPrismic(doc);
    } catch (error) {
      if (error instanceof z.ZodError)
        throw new Error(
          'Artigo inválido no Prismic (' +
            doc.uid +
            '). Confira os campos ' +
            error.issues.map((issue) => issue.path.join('.')).join(', '),
        );
      throw error;
    }
  });
  return articles.sort(
    (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
  );
});

export const getPost = cache(async (slug: string, ref?: string) => {
  if (!ref) return (await getPosts()).find((post) => post.slug === slug);
  try {
    const doc = await createClient().getByUID('article', slug, { ref });
    return fromPrismic(doc);
  } catch (error) {
    if (
      error instanceof NotFoundError ||
      error instanceof RefExpiredError ||
      error instanceof RefNotFoundError
    )
      return undefined;
    throw error;
  }
});
