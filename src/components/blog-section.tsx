import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';

import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getPosts } from '@/lib/blog';
import { formatDate } from '@/lib/utils';

export async function ArticleList({ limit }: { limit?: number }) {
  const Title = limit ? 'h3' : 'h2';
  const [t, lang, ordered] = await Promise.all([
    getTranslations('blog'),
    getLocale(),
    getPosts(),
  ]);
  const locale = lang as Locale;
  return (
    <div className="mt-10 divide-y border-y">
      {ordered.slice(0, limit).map((post) => (
        <article key={post.slug}>
          <Link
            href={'/blog/' + post.slug}
            className="group grid gap-4 py-8 md:grid-cols-[10rem_minmax(0,1fr)_auto] md:gap-8 md:py-10"
          >
            <div className="text-small text-muted flex gap-4 md:mt-1 md:flex-col md:gap-1">
              <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
              <p>{t('readingTime', { minutes: post.readingMinutes })}</p>
            </div>
            <div>
              <Title className="text-heading group-hover:text-primary max-w-[44ch] font-medium transition-colors">
                {post.title[locale]}
              </Title>
              <p className="text-body text-muted mt-3 max-w-[68ch]">
                {post.description[locale]}
              </p>
            </div>
            <ArrowUpRight
              className="group-hover:text-primary mt-1 hidden size-6 md:block"
              aria-hidden
            />
          </Link>
        </article>
      ))}
    </div>
  );
}

export function BlogSection() {
  const t = useTranslations('blog');
  return (
    <section id="blog" className="wrap section-space">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-title font-semibold">{t('title')}</h2>
        <Link
          href="/blog"
          className="hover:text-primary text-small inline-flex items-center gap-2 font-medium"
        >
          {t('allPosts')}
          <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
      <ArticleList limit={3} />
    </section>
  );
}
