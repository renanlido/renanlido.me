import { Rss } from 'lucide-react';
import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { use } from 'react';

import { ArticleList } from '@/components/blog-section';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });

  return pageMetadata({
    locale: locale as Locale,
    path: '/blog',
    title: t('blogTitle') + ' — ' + site.name,
    description: t('blogDescription'),
  });
}

export default function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations('blog');
  return (
    <section className="wrap section-space">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-title font-semibold">{t('title')}</h1>
        <a
          className="text-small text-muted hover:text-primary inline-flex items-center gap-2"
          href={locale === 'pt' ? '/feed.xml' : '/en/feed.xml'}
        >
          <Rss aria-hidden size={16} /> RSS
        </a>
      </div>
      <p className="text-lede text-muted mt-6 max-w-2xl">{t('intro')}</p>
      <ArticleList />
    </section>
  );
}
