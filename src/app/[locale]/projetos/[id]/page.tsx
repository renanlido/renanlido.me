import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { cases } from '@/content/cases';
import { getPost } from '@/lib/blog';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: Locale; id: string }> };

export function generateStaticParams() {
  return cases.map(({ id }) => ({ id }));
}

function findProject(id: string) {
  const project = cases.find((item) => item.id === id);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const project = findProject(id);
  const title = project.client + ' — ' + project.headline[locale];
  const path = '/projetos/' + id;
  return pageMetadata({
    locale,
    path,
    title,
    description: project.description[locale],
    image: path + '.webp',
  });
}

export default async function ProjectPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const project = findProject(id);
  const t = await getTranslations('cases');
  const nextProject = cases[(cases.indexOf(project) + 1) % cases.length];
  const article = project.article ? await getPost(project.article) : null;
  return (
    <article className="wrap pt-10 pb-16 md:py-16">
      <Link
        href="/#provas"
        className="text-muted hover:text-primary inline-flex items-center gap-2 font-medium"
      >
        <ArrowLeft aria-hidden size={18} />
        {t('back')}
      </Link>
      <header className="mt-10 mb-9 md:my-12">
        <p className="text-lede text-primary mb-3 font-semibold">
          {project.client}
        </p>
        <h1 className="text-title max-w-[25ch] font-semibold">
          {project.headline[locale]}
        </h1>
      </header>
      <div className="bg-surface relative aspect-[1.65] overflow-hidden rounded-2xl md:aspect-[2.65]">
        <Image
          src={'/projetos/' + project.id + '.webp'}
          alt=""
          fill
          preload
          sizes="(max-width:1440px) 90vw, 1232px"
          className="object-cover"
        />
      </div>
      <div className="my-12 grid gap-10 md:my-20 md:grid-cols-[1fr_2fr] md:gap-20">
        <dl className="space-y-6">
          <div>
            <dt className="text-small text-muted">{t('role')}</dt>
            <dd className="text-lede mt-1 font-medium">
              {project.role[locale]}
            </dd>
            {project.period && (
              <dd className="text-muted">{project.period[locale]}</dd>
            )}
          </div>
          <div>
            <dt className="text-small text-muted">{t('stack')}</dt>
            <dd className="mt-1 max-w-sm leading-relaxed">
              {project.stack.join(', ')}
            </dd>
          </div>
        </dl>
        <div className="max-w-[43rem]">
          <p className="text-lede">{project.context[locale]}</p>
          <h2 className="text-heading mt-10 mb-4 font-semibold">{t('work')}</h2>
          <ul className="text-body text-muted marker:text-primary list-disc space-y-3 pl-5">
            {project.bullets[locale].map((point) => (
              <li key={point} className="pl-2">
                {point}
              </li>
            ))}
          </ul>
          {article && (
            <Link
              href={'/blog/' + article.slug}
              className="text-primary mt-8 inline-flex items-start gap-3 font-medium hover:underline"
            >
              <ArrowUpRight className="mt-0.5 size-5 shrink-0" aria-hidden />
              {article.title[locale]}
            </Link>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-8 border-t pt-10">
        <Link href="/#contato" className="btn btn-accent">
          {t('contact')}
          <ArrowUpRight aria-hidden />
        </Link>
        <Link
          href={'/projetos/' + nextProject.id}
          className="hover:text-primary"
        >
          <span className="text-muted text-small">{t('next')}</span>
          <span className="text-heading mt-1 flex items-center gap-3 font-semibold">
            {nextProject.client} <ArrowRight size={22} aria-hidden />
          </span>
        </Link>
      </div>
    </article>
  );
}
