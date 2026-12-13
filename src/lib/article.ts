import { z } from 'zod';

const text = z.string().trim().min(1);
const translated = z.object({ pt: text, en: text });
const reference = z.object({
  label: text,
  href: z.url({ protocol: /^https$/ }),
});
const image = z.union([
  z
    .string()
    .regex(/^\/(?:opengraph-image|ia-clp\.png|projetos\/[a-z0-9-]+\.webp)$/),
  z.url({ protocol: /^https$/, hostname: /^images\.prismic\.io$/ }),
]);
const block = z.discriminatedUnion('type', [
  z.object({ type: z.literal('signal') }),
  z.object({ type: z.literal('quote'), text: translated }),
  z.object({ type: z.literal('p'), text: translated }),
  z.object({ type: z.literal('h2'), text: translated }),
  z.object({
    type: z.literal('ul'),
    items: z
      .object({ pt: z.array(text).min(1), en: z.array(text).min(1) })
      .refine((items) => items.pt.length === items.en.length),
  }),
  z.object({ type: z.literal('code'), lang: text, code: text }),
]);
export const articleSchema = z.strictObject({
  slug: z
    .string()
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: translated,
  description: translated,
  date: z.iso.date(),
  image: image.default('/opengraph-image'),
  tags: z.array(text).max(20),
  readingMinutes: z.number().int().positive(),
  body: z.array(block).min(1),
  references: z.array(reference).optional(),
  product: z.literal('PLCWare').optional(),
  linkedin: text.max(2750).optional(),
});
export type Post = z.infer<typeof articleSchema>;
export type PostBlock = Post['body'][number];

const row = z.object({
  kind: z.enum(['p', 'quote', 'h2', 'bullet', 'signal', 'code']),
  pt: z.string().nullish(),
  en: z.string().nullish(),
  code: z.string().nullish(),
  lang: z.string().nullish(),
});
const documentSchema = z.object({
  uid: text,
  tags: z.array(text),
  data: z.object({
    title_pt: text,
    title_en: text,
    description_pt: text,
    description_en: text,
    date: z.iso.date(),
    minutes: z.number(),
    blocks: z.array(row).min(1),
    references: z.array(reference).nullish(),
    product: z.string().nullish(),
    image: z.string().nullish(),
    linkedin: z.string().nullish(),
  }),
});

type Row = z.infer<typeof row>;

export function toPrismicData(article: Post) {
  const post = articleSchema.parse(article);
  const blocks = post.body.flatMap<Row>((block) => {
    switch (block.type) {
      case 'signal':
        return [{ kind: 'signal' }];
      case 'code':
        return [{ kind: 'code', code: block.code, lang: block.lang }];
      case 'ul':
        return block.items.pt.map((pt, i) => ({
          kind: 'bullet' as const,
          pt,
          en: block.items.en[i],
        }));
      default:
        return [{ kind: block.type, ...block.text }];
    }
  });
  return {
    uid: post.slug,
    tags: post.tags,
    data: {
      title_pt: post.title.pt,
      title_en: post.title.en,
      description_pt: post.description.pt,
      description_en: post.description.en,
      date: post.date,
      minutes: post.readingMinutes,
      blocks,
      references: post.references ?? [],
      product: post.product,
      image: post.image,
      linkedin: post.linkedin,
    },
  };
}

export function fromPrismic(document: unknown): Post {
  const { uid, tags, data } = documentSchema.parse(document);
  const body: PostBlock[] = [];
  for (const { kind, pt, en, code, lang } of data.blocks) {
    if (kind === 'signal') {
      body.push({ type: 'signal' });
      continue;
    }
    if (kind === 'code') {
      body.push({
        type: 'code',
        code: text.parse(code),
        lang: text.parse(lang),
      });
      continue;
    }
    const value = translated.parse({ pt, en });
    if (kind === 'bullet') {
      const last = body.at(-1);
      if (last?.type === 'ul') {
        last.items.pt.push(value.pt);
        last.items.en.push(value.en);
      } else
        body.push({ type: 'ul', items: { pt: [value.pt], en: [value.en] } });
    } else body.push({ type: kind, text: value });
  }
  return articleSchema.parse({
    slug: uid,
    tags,
    title: { pt: data.title_pt, en: data.title_en },
    description: { pt: data.description_pt, en: data.description_en },
    date: data.date,
    readingMinutes: data.minutes,
    body,
    image: data.image || '/opengraph-image',
    ...(data.references?.length && { references: data.references }),
    ...(data.product && { product: data.product }),
    ...(data.linkedin?.trim() && { linkedin: data.linkedin }),
  });
}
