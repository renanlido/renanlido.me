import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { articleSchema, type Post } from '../src/lib/article';
import { editorialMedia } from '../src/lib/editorial-media';
import { site } from '../src/lib/site';

export const delivery = z.enum(['web', 'email']);
export const slugSchema = articleSchema.shape.slug;
const approval = z.object({
  mode: delivery,
  digest: z.string().regex(/^[a-f0-9]{64}$/),
});
const publicPost = /^https:\/\/renanlido\.substack\.com\/p\/[a-z0-9-]+$/;
const escape = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const link = (href: string, label: string) => {
  const url = new URL(href);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    /\/api\/preview|\/previews\/|[?&](token|session|access_token|api_key|secret|signature|key)=/i.test(
      href,
    )
  )
    throw new Error('Use apenas links públicos na edição.');
  return '<a href="' + escape(href) + '">' + escape(label) + '</a>';
};

export function edition(input: Post, mode: z.infer<typeof delivery>) {
  const post = articleSchema.parse(input);
  if (
    /\/api\/preview\b|\.prismic\.io\/previews\/|[?&](?:token|access_token|api_key|secret|signature)=/i.test(
      JSON.stringify(post),
    )
  )
    throw new Error('Remova links privados antes de preparar a edição.');
  const path = '/blog/' + post.slug;
  const original = site.url + path;
  const body = post.body.map((block) => {
    switch (block.type) {
      case 'signal':
        return (
          '<p>' +
          link(original, 'Experimente a simulação no artigo original') +
          '</p>'
        );
      case 'quote':
        return '<blockquote><p>' + escape(block.text.pt) + '</p></blockquote>';
      case 'ul':
        return (
          '<ul>' +
          block.items.pt
            .map((item) => '<li>' + escape(item) + '</li>')
            .join('') +
          '</ul>'
        );
      case 'code':
        return '<pre><code>' + escape(block.code) + '</code></pre>';
      default:
        return (
          '<' +
          block.type +
          '>' +
          escape(block.text.pt) +
          '</' +
          block.type +
          '>'
        );
    }
  });
  const media = editorialMedia(post);
  if (media) {
    const picture =
      '<img src="' +
      escape(media.image) +
      '" alt="' +
      escape(post.title.pt) +
      '" />';
    body.unshift(
      '<figure>' +
        (media.video
          ? '<a href="' +
            escape(media.video) +
            '">' +
            picture +
            '</a><figcaption>Assista à demonstração</figcaption>'
          : picture) +
        '</figure>',
    );
  }
  if (post.product)
    body.push(
      '<p>' + link(site.plcware + 'pt', 'Experimente o PLCWare') + '</p>',
    );
  for (const ref of post.references ?? [])
    body.push('<p>' + link(ref.href, ref.label) + '</p>');
  body.push(
    '<hr><p>' +
      link(original, 'Artigo original') +
      ' · ' +
      link(site.url + '/en' + path, 'Read in English') +
      '</p>',
  );
  const payload = {
    title: post.title.pt,
    subtitle: post.description.pt,
    html: body.join(''),
    mode: delivery.parse(mode),
  };
  const digest = createHash('sha256')
    .update(JSON.stringify([post, payload]))
    .digest('hex');
  return { ...payload, digest };
}

const record = (file: string, data: unknown) =>
  writeFileSync(file, JSON.stringify(data) + '\n', { flag: 'wx', mode: 0o600 });

export class SubstackQueue {
  constructor(readonly root: string) {}
  private folder(slug: string) {
    return join(this.root, slugSchema.parse(slug));
  }
  pending() {
    if (!existsSync(this.root)) return [];
    return readdirSync(this.root, { withFileTypes: true })
      .filter((d) => d.isDirectory() && slugSchema.safeParse(d.name).success)
      .map((d) => d.name)
      .filter((slug) => {
        const dir = this.folder(slug);
        return (
          existsSync(join(dir, 'approval.json')) &&
          !existsSync(join(dir, 'claimed.json')) &&
          !existsSync(join(dir, 'sent.json'))
        );
      })
      .sort();
  }
  approve(
    post: Post,
    mode: z.infer<typeof delivery>,
    digest: string,
    live: Post[],
  ) {
    if (live.some((item) => item.slug === post.slug))
      throw new Error('Artigo já publicado. Sem envio retroativo.');
    if (edition(post, mode).digest !== digest)
      throw new Error('A edição mudou. Revise novamente.');
    this.receive(post.slug, { mode, digest });
  }
  receive(slug: string, approved: z.infer<typeof approval>) {
    const dir = this.folder(slug);
    mkdirSync(this.root, { recursive: true, mode: 0o700 });
    mkdirSync(dir, { mode: 0o700 });
    record(join(dir, 'approval.json'), approval.parse(approved));
  }
  claim(live: Post) {
    const dir = this.folder(live.slug);
    const approved = approval.parse(
      JSON.parse(readFileSync(join(dir, 'approval.json'), 'utf8')),
    );
    const item = edition(live, approved.mode);
    if (item.digest !== approved.digest)
      throw new Error('Versão publicada diferente da aprovação.');
    if (existsSync(join(dir, 'sent.json')))
      throw new Error('Já publicado no Substack.');
    record(join(dir, 'claimed.json'), approved);
    return item;
  }
  complete(slug: string, url: string) {
    const dir = this.folder(slug);
    if (!existsSync(join(dir, 'claimed.json')) || !publicPost.test(url))
      throw new Error('Confira a reserva e a URL pública do Substack.');
    record(join(dir, 'sent.json'), { url });
  }
}
