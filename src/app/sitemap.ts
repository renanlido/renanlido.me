import type { MetadataRoute } from 'next';

import { cases } from '@/content/cases';
import { getPosts } from '@/lib/blog';
import { routing } from '@/i18n/routing';
import { pageUrls } from '@/lib/seo';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  const paths = [
    '/',
    '/blog',
    ...cases.map(({ id }) => '/projetos/' + id),
    ...posts.map(({ slug }) => '/blog/' + slug),
  ];
  return paths.flatMap((path) => {
    const urls = pageUrls(path);
    return routing.locales.map((locale) => ({
      url: urls[locale],
      alternates: { languages: urls.languages },
    }));
  });
}
