import { getPreviewRef } from '@prismicio/next';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import type { Metadata } from 'next';
import { useLocale, useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { Engagement } from '@/components/engagement';
import { SignalDemo } from '@/components/signal-demo';
import { cases } from '@/content/cases';
import { Link } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import type { Post } from '@/lib/article';
import { getPost, getPosts } from '@/lib/blog';
import { blogPostingJsonLd, JsonLd, pageMetadata } from '@/lib/seo';
import { editorialMedia } from '@/lib/editorial-media';
import { site } from '@/lib/site';
import { formatDate } from '@/lib/utils';

export async function generateStaticParams() {
  const posts = await getPosts();
  return routing.locales.flatMap((locale) =>
    posts.map((post) => ({ locale, slug: post.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const ref = await getPreviewRef();
  if (ref) return { robots: { index: false, follow: false } };
  const post = await getPost(slug);
  if (!post) return {};

  const typedLocale = locale as Locale;
  return pageMetadata({
    locale: typedLocale,
    path: '/blog/' + post.slug,
    title: post.title[typedLocale] + ' — ' + site.name,
    description: post.description[typedLocale],
    image: post.image,
    published: post.date,
  });
}

function PostBody({ post }: { post: Post }) {
  const locale = useLocale() as Locale;

  return (
    <div className="space-y-6">
      {post.body.map((block, index) => {
        if (block.type === 'signal') return <SignalDemo key={index} />;
        if (block.type === 'quote')
          return (
            <blockquote
              key={index}
              className="border-primary text-body border-l-2 pl-5"
            >
              {block.text[locale]}
            </blockquote>
          );

        if (block.type === 'h2') {
          return (
            <h2 key={index} className="text-heading text-ink pt-4 font-bold">
              {block.text[locale]}
            </h2>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={index} className="space-y-3">
              {block.items[locale].map((item) => (
                <li key={item} className="text-body text-ink flex gap-3">
                  <span
                    aria-hidden
                    className="bg-primary mt-2.5 size-1.5 shrink-0 rounded-full"
                  />
                  {item}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'code') {
          return (
            <pre
              key={index}
              className="border-line bg-surface text-small text-ink overflow-x-auto rounded-md border p-5"
            >
              <code>{block.code}</code>
            </pre>
          );
        }

        return (
          <p key={index} className="text-body text-ink">
            {block.text[locale]}
          </p>
        );
      })}
    </div>
  );
}

function PostView({
  post,
  preview = false,
}: {
  post: Post;
  preview?: boolean;
}) {
  const t = useTranslations('blog');
  const media = editorialMedia(post);
  const project = cases.find((item) => item.article === post.slug);
  const locale = useLocale() as Locale;

  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <Link
        href="/blog"
        className="group text-small text-muted hover:text-primary inline-flex items-center gap-2 font-semibold transition-colors"
      >
        <ArrowLeft
          className="size-4 transition-transform duration-200 group-hover:-translate-x-1"
          aria-hidden
        />
        {t('backToBlog')}
      </Link>

      <header className="mt-8">
        <p className="text-label text-muted">
          <Link href="/#arsenal" className="text-ink hover:text-primary">
            {site.name}
          </Link>{' '}
          · <time dateTime={post.date}>{formatDate(post.date, locale)}</time> ·{' '}
          {t('readingTime', { minutes: post.readingMinutes })}
        </p>
        <h1 className="text-title text-ink mt-3 font-semibold">
          {post.title[locale]}
        </h1>
        <p className="text-lede text-muted mt-4">{post.description[locale]}</p>
        <p className="mt-5 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="border-line text-label text-muted bg-surface rounded px-2 py-1"
            >
              {tag}
            </span>
          ))}
        </p>
        {!preview && process.env.REDIS_URL && (
          <div className="mt-5 min-h-11">
            <Engagement key={post.slug} article={post.slug} />
          </div>
        )}
      </header>

      {media ? (
        <figure className="border-line my-9 overflow-hidden rounded-xl border">
          {media.video ? (
            <video
              controls
              playsInline
              preload="none"
              poster={media.image}
              aria-label={post.title[locale]}
              className="w-full"
              src={media.video}
            />
          ) : (
            <Image
              unoptimized
              priority
              src={media.image}
              width={1200}
              height={675}
              className="h-auto w-full"
              alt={post.title[locale]}
            />
          )}
        </figure>
      ) : (
        <hr className="border-line my-10" />
      )}

      <PostBody post={post} />

      <footer className="border-line text-body [&_a]:text-primary mt-12 space-y-8 border-t pt-8 [&_a]:underline [&_a]:underline-offset-4">
        {(post.product || project) && (
          <p>
            <span className="text-muted mr-3">{t('project')}</span>
            {post.product && <a href={site.plcware + locale}>{post.product}</a>}
            {project && (
              <Link href={'/projetos/' + project.id}>{project.client}</Link>
            )}
          </p>
        )}
        {post.references && (
          <div>
            <h2 className="text-ink mb-3 font-semibold">{t('references')}</h2>
            <ul className="space-y-2">
              {post.references.map(({ label, href }) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </footer>
    </article>
  );
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const ref = await getPreviewRef();
  const post = await getPost(slug, ref);
  if (!post) notFound();
  if (ref) return <PostView post={post} preview />;

  return (
    <>
      <JsonLd data={blogPostingJsonLd(post, locale as Locale)} />
      <PostView post={post} />
    </>
  );
}
