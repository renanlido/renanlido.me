import type { Post } from './article';

const cover =
  /^https:\/\/images\.prismic\.io\/2e99855d\/[\w.-]+\.(?:jpe?g|png|webp)$/i;
const clip = /^https:\/\/2e99855d\.cdn\.prismic\.io\/[\w./-]+\.mp4$/i;

export function editorialMedia(post: Post) {
  if (!cover.test(post.image)) return undefined;
  const video = post.references?.find(({ href }) => clip.test(href))?.href;
  return { image: post.image, video };
}

export function requireMedia(post: Post) {
  const media = editorialMedia(post);
  if (!media)
    throw new Error(
      'Inclua uma capa própria em JPG, PNG ou WebP do Prismic, com a URL original sem parâmetros.',
    );
  return media;
}

export async function verifyMedia(post: Post, request = fetch) {
  const { image, video } = requireMedia(post);
  for (const url of video ? [image, video] : [image]) {
    const result = await request(url, {
      method: 'HEAD',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    const mime = result.headers.get('content-type')?.split(';')[0];
    const length = Number(result.headers.get('content-length'));
    const format = url.split('.').at(-1)?.toLowerCase();
    const expected =
      url === video
        ? 'video/mp4'
        : 'image/' + (format === 'jpg' ? 'jpeg' : format);
    if (
      !result.ok ||
      mime !== expected ||
      length > (url === video ? 95_000_000 : 10_000_000) ||
      result.headers.get('content-length') === '0'
    )
      throw new Error('Mídia indisponível ou incompatível com a publicação.');
  }
}
