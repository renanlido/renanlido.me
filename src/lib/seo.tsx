import type { Metadata } from 'next';

import type { Post } from '@/lib/article';
import type { Locale } from '@/i18n/routing';

import { site } from './site';

export function pageUrls(path: string) {
  const pt = site.url + path;
  const en = site.url + '/en' + (path === '/' ? '' : path);
  return { pt, en, languages: { 'pt-BR': pt, en, 'x-default': pt } };
}

export function pageMetadata({
  locale,
  path,
  title,
  description,
  image = '/opengraph-image',
  published,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
  published?: string;
}): Metadata {
  const urls = pageUrls(path);
  const canonical = urls[locale];
  const images = [new URL(image, site.url).href];
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: urls.languages,
      types: { 'application/rss+xml': pageUrls('/feed.xml')[locale] },
    },
    openGraph: {
      ...(published
        ? { type: 'article' as const, publishedTime: published }
        : { type: 'website' as const }),
      url: canonical,
      title,
      description,
      siteName: 'renanlido.me',
      locale: locale === 'pt' ? 'pt_BR' : 'en_US',
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export function personJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${site.url}/#person`,
    name: site.name,
    image: `${site.url}/renan-oliveira.jpeg`,
    alternateName: [site.fullName, site.handle],
    url: site.url,
    jobTitle: site.jobTitle[locale],
    email: `mailto:${site.email}`,
    worksFor: {
      '@type': 'Organization',
      name: site.company,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Três Rios',
      addressRegion: 'RJ',
      addressCountry: 'BR',
    },
    sameAs: [site.github, site.linkedin],
    knowsAbout: [
      'Software architecture',
      'Industrial automation',
      'AI agents',
      'Model Context Protocol',
      'PLC programming',
      'Siemens TIA Portal',
      'TypeScript',
      'Node.js',
      'React',
      'Next.js',
      'Go',
      'Event-driven architecture',
      'Computer vision',
      'OCR/ALPR',
      'NVIDIA DeepStream',
      'RabbitMQ',
      'AWS Lambda',
      'Clean Architecture',
      'Domain-driven design',
      'Microservices',
    ],
  };
}

export function websiteJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    url: site.url,
    name: 'renanlido.me',
    inLanguage: locale === 'pt' ? 'pt-BR' : 'en',
    publisher: { '@id': `${site.url}/#person` },
  };
}

export function profilePageJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: pageUrls('/')[locale],
    inLanguage: locale === 'pt' ? 'pt-BR' : 'en',
    mainEntity: personJsonLd(locale),
    mentions: {
      '@type': 'SoftwareApplication',
      name: 'PLCWare',
      url: site.plcware + locale,
      author: { '@id': `${site.url}/#person` },
      operatingSystem: 'Windows',
      applicationCategory: 'DeveloperApplication',
    },
  };
}

export function blogPostingJsonLd(post: Post, locale: Locale) {
  const url = pageUrls('/blog/' + post.slug)[locale];

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title[locale],
    description: post.description[locale],
    datePublished: post.date,
    inLanguage: locale === 'pt' ? 'pt-BR' : 'en',
    url,
    mainEntityOfPage: url,
    image: new URL(post.image, site.url).href,
    keywords: post.tags.join(', '),
    author: {
      '@id': site.url + '/#person',
      '@type': 'Person',
      name: site.name,
      url: pageUrls('/')[locale],
    },
    publisher: { '@id': `${site.url}/#person` },
  };
}

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
