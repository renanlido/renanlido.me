import type { Locale } from '@/i18n/routing';
import type { Post } from './article';
import { getPosts } from './blog';
import { pageUrls } from './seo';
import { editorialMedia } from './editorial-media';
import { site } from './site';

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function rss(posts: Post[], locale: Locale) {
  const home = pageUrls('/blog')[locale];
  const items = posts.map((post) => {
    const url = pageUrls('/blog/' + post.slug)[locale];
    return [
      '<item>',
      '<title>' + escapeXml(post.title[locale]) + '</title>',
      '<link>' + url + '</link>',
      '<guid>' + url + '</guid>',
      '<pubDate>' +
        new Date(post.date + 'T12:00:00Z').toUTCString() +
        '</pubDate>',
      '<description>' + escapeXml(post.description[locale]) + '</description>',
      '</item>',
    ].join('');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0"><channel>',
    '<title>' + site.name + '</title>',
    '<link>' + home + '</link>',
    '<description>' +
      (locale === 'pt'
        ? 'Artigos de engenharia de software e automação industrial'
        : 'Software engineering and industrial automation articles') +
      '</description>',
    '<language>' + (locale === 'pt' ? 'pt-BR' : 'en') + '</language>',
    ...items,
    '</channel></rss>',
  ].join('\n');
}

export async function rssResponse(locale: Locale) {
  return new Response(rss(await getPosts(), locale), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}

export function jsonFeed(posts: Post[]) {
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: site.name,
    home_page_url: site.url + '/blog',
    feed_url: site.url + '/feed.json',
    language: 'pt-BR',
    items: posts.map((post) => {
      const urls = pageUrls('/blog/' + post.slug);
      const media = editorialMedia(post);
      return {
        id: urls.pt,
        image: media?.image,
        url: urls.pt,
        title: post.title.pt,
        content_text: post.description.pt,
        date_published: post.date + 'T12:00:00Z',
        tags: post.tags,
        _renan: {
          title_en: post.title.en,
          url_en: urls.en,
          linkedin: post.linkedin,
          video: media?.video,
        },
      };
    }),
  };
}
