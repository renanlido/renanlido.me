import assert from 'node:assert/strict';
import test from 'node:test';
import {
  tabnewsEdition,
  verifiedTabnews,
  confirmTabnews,
} from '../scripts/tabnews';
import { posts } from '../src/content/posts';
import { fromPrismic, toPrismicData, type Post } from '../src/lib/article';
import { site } from '../src/lib/site';

const post: Post = {
  ...posts[0],
  image: 'https://images.prismic.io/2e99855d/test.png',
  body: [
    { type: 'h2', text: { pt: 'Exemplo', en: 'Example' } },
    { type: 'code', lang: 'scl', code: '#Value := 1;' },
    { type: 'ul', items: { pt: ['Item'], en: ['Other'] } },
  ],
};
const edition = tabnewsEdition(post);

test('gera Markdown em português com código, capa, fonte e versão reproduzível', () => {
  assert.ok(edition.body.includes('## Exemplo'));
  assert.ok(edition.body.includes('- Item'));
  assert.ok(edition.body.includes(post.image));
  assert.ok(edition.body.includes('```scl\n#Value := 1;\n```'));
  assert.equal(edition.source_url, site.url + '/blog/' + post.slug);
  assert.deepEqual(
    verifiedTabnews(
      fromPrismic(toPrismicData(post)),
      edition.body + '\n',
      edition.digest,
    ),
    edition,
  );
});

test('a aprovação vincula a adaptação e o original, em ambos os idiomas', () => {
  const custom = tabnewsEdition(post, 'Edição técnica\n\n' + edition.body);
  assert.ok(custom.body.startsWith('Edição técnica'));
  assert.throws(() => tabnewsEdition(post, 'Sem a imagem'));
  assert.throws(() =>
    tabnewsEdition(
      post,
      edition.body + '\n![Extra](https://example.org/image.png)',
    ),
  );
  assert.throws(() =>
    tabnewsEdition(
      post,
      edition.body + '\nhttps://example.org/?utm_source=social',
    ),
  );
  assert.throws(() => verifiedTabnews(post, custom.body, edition.digest));
  assert.throws(() =>
    verifiedTabnews(
      { ...post, title: { ...post.title, en: 'Changed' } },
      custom.body,
      custom.digest,
    ),
  );
  assert.throws(() =>
    verifiedTabnews(
      { ...post, image: 'https://images.prismic.io/2e99855d/new.png' },
      custom.body,
      custom.digest,
    ),
  );
  for (const body of [
    '  ',
    'x'.repeat(20001),
    'https://example.org/api/preview',
    'https://example.org/?token=x',
    '<img src="image.png">',
    'https://reader@example.org/',
  ])
    assert.throws(() => tabnewsEdition(post, body));
});

test('confirma a publicação somente com autor, fonte e conteúdo públicos corretos', async () => {
  const url = 'https://www.tabnews.com.br/' + site.handle + '/teste';
  const read =
    (fields: object = {}) =>
    async (input: Parameters<typeof fetch>[0]) => {
      assert.equal(
        input,
        'https://www.tabnews.com.br/api/v1/contents/' + site.handle + '/teste',
      );
      return Response.json({
        ...edition,
        status: 'published',
        owner_username: site.handle,
        ...fields,
      });
    };
  assert.equal(
    (await confirmTabnews(edition, url, read())).status,
    'published',
  );
  for (const suffix of ['?key=private', '/more', '#any'])
    await assert.rejects(
      confirmTabnews(edition, url + suffix, read()),
      /endereço/,
    );
  for (const patch of [
    { status: 'draft' },
    { title: 'Outro' },
    { body: 'Outro' },
    { owner_username: 'outro' },
    { source_url: null },
  ])
    await assert.rejects(
      confirmTabnews(edition, url, read(patch)),
      /divergente/,
    );
});
