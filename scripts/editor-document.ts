import { randomUUID } from 'node:crypto';

import { toPrismicData, type Post } from '../src/lib/article';

const field = (value: string, type = 'Text') => ({
  __TYPE__: 'FieldContent',
  type,
  value,
});
function group(rows: Record<string, string | null | undefined>[]) {
  return {
    __TYPE__: 'GroupContentType',
    value: rows.map((row) => ({
      __TYPE__: 'GroupItemContent',
      key: randomUUID(),
      value: Object.entries(row).flatMap(([key, value]) =>
        value ? [[key, field(value, key === 'kind' ? 'Select' : 'Text')]] : [],
      ),
    })),
  };
}

export function toEditorDocument(post: Post) {
  const { uid, tags, data } = toPrismicData(post);
  const content = {
    uid: { __TYPE__: 'UIDContent', value: uid },
    title_pt: field(data.title_pt),
    title_en: field(data.title_en),
    description_pt: field(data.description_pt),
    description_en: field(data.description_en),
    date: field(data.date, 'Date'),
    minutes: field(String(data.minutes), 'Number'),
    image: field(data.image),
    blocks: group(data.blocks),
    references: group(data.references),
    ...(data.product && { product: field(data.product) }),
    ...(data.linkedin && { linkedin: field(data.linkedin) }),
  };
  return { customTypeId: 'article', title: data.title_pt, tags, content };
}
