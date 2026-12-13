import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { getPost, getPosts } from '../src/lib/blog';
import { GET as feedResponse } from '../src/app/feed.json/route';
import { rss, jsonFeed } from '../src/lib/feed';
import { parseFeed } from '../integrations/profile/sync.mjs';

import { posts } from '../src/content/posts';
import { articleSchema, fromPrismic, toPrismicData } from '../src/lib/article';
import { toEditorDocument } from '../scripts/editor-document';

test('migração dos artigos preserva os dois idiomas e a simulação sem divulgar o acervo', () => {
  for (const post of posts) {
    const doc = toPrismicData(post);
    assert.deepEqual(fromPrismic(doc), post);
    const model = toEditorDocument(post);
    assert.equal(model.customTypeId, 'article');
    assert.equal(model.content.uid.value, post.slug);
    assert.ok(!('linkedin' in model.content));
    assert.equal(model.content.blocks.value.length, doc.data.blocks.length);
  }
});

test('artigo novo e legenda sobrevivem à leitura do Prismic', () => {
  const post = {
    ...posts[0],
    slug: 'mais-um',
    linkedin: 'Como conto duas caixas em oito ciclos?',
  };
  const doc = toPrismicData(post);
  assert.deepEqual(fromPrismic(doc), post);
  assert.equal(toEditorDocument(post).content.linkedin?.value, post.linkedin);
});

test('conteúdo sem tradução, URL inválida ou bloco desconhecido não entra no site', () => {
  const original = toPrismicData(posts[0]);
  for (const patch of [
    { title_en: '' },
    { blocks: [] },
    { blocks: [{ kind: 'html', pt: 'a', en: 'b' }] },
    { references: [{ label: 'Link', href: 'javascript:invalid' }] },
  ]) {
    assert.throws(() =>
      fromPrismic({ ...original, data: { ...original.data, ...patch } }),
    );
  }
  for (const patch of [
    { slug: '../outro' },
    { date: '2026-02-31' },
    { linkedin: 'a'.repeat(3001) },
    { image: '//example.com/a.png' },
  ]) {
    assert.equal(
      articleSchema.safeParse({ ...posts[0], ...patch }).success,
      false,
    );
  }
});

test('cliente Prismic lê somente a versão publicada, mesmo com release em andamento', async (t) => {
  const nextPost = {
    ...posts[0],
    slug: 'teste-cms',
    linkedin: 'Texto aprovado',
  };
  const calls: URL[] = [];
  const modes: (RequestCache | undefined)[] = [];
  t.mock.method(
    globalThis,
    'fetch',
    async (input: string, init: RequestInit) => {
      modes.push(init.cache);
      const url = new URL(input);
      calls.push(url);
      if (url.pathname === '/api/v2')
        return Response.json({
          refs: [
            { id: 'pending', ref: 'preview', isMasterRef: false },
            { id: 'master', ref: 'live', isMasterRef: true },
          ],
          types: { article: 'Artigo' },
          languages: [{ id: 'pt-br', name: 'Português' }],
        });
      return Response.json({
        page: 1,
        total_pages: 1,
        results_size: 1,
        results: [{ type: 'article', ...toPrismicData(nextPost) }],
      });
    },
  );
  const list = await getPosts();
  assert.equal(calls.length, 2);
  assert.equal(
    calls[0].hostname,
    (process.env.PRISMIC_REPOSITORY || '2e99855d') + '.cdn.prismic.io',
  );
  assert.deepEqual(list, [nextPost]);
  assert.equal(calls[1].searchParams.get('ref'), 'live');
  assert.match(calls[1].searchParams.get('q') ?? '', /document.type.*article/);
  const response = await feedResponse();
  const live = parseFeed(await response.json());
  assert.equal(live[0]._renan.linkedin, 'Texto aprovado');
  assert.deepEqual(modes.slice(-2), ['no-store', 'no-store']);
  assert.equal(calls.at(-1)?.searchParams.get('ref'), 'live');
  assert.match(response.headers.get('cache-control') ?? '', /s-maxage=30/);
  assert.ok(rss(list, 'en').includes('/en/blog/teste-cms'));
  assert.ok(!rss(list, 'pt').includes('Texto aprovado'));
});

test('prévia usa apenas o artigo solicitado e não entra no cache nem no feed', async (t) => {
  const draft = { ...posts[0], slug: 'somente-previa' };
  const requests: string[] = [];
  t.mock.method(
    globalThis,
    'fetch',
    async (input: string, init: RequestInit) => {
      const url = new URL(input);
      if (url.pathname === '/api/v2')
        return Response.json({
          refs: [{ id: 'master', ref: 'live', isMasterRef: true }],
          types: { article: 'Artigo' },
          languages: [{ id: 'pt-br', name: 'Português' }],
        });
      const ref = url.searchParams.get('ref');
      requests.push(ref ?? '');
      const preview = ref === 'draft';
      if (preview) {
        assert.equal(init.cache, 'no-store');
        assert.match(
          url.searchParams.getAll('q').join(' '),
          /my.article.uid.*somente-previa/,
        );
      }
      const results = preview
        ? [{ type: 'article', ...toPrismicData(draft) }]
        : [];
      return Response.json({
        page: 1,
        total_pages: 1,
        results_size: results.length,
        results,
      });
    },
  );
  assert.deepEqual(await getPost(draft.slug, 'draft'), draft);
  assert.equal(await getPost(draft.slug), undefined);
  assert.deepEqual(jsonFeed(await getPosts()).items, []);
  assert.deepEqual(requests, ['draft', 'live', 'live']);
});

test('feeds do site incluem uma só entrada por artigo, com URLs por idioma', () => {
  const root = '.next/server/app/';
  const links = (path: string) => {
    const xml = readFileSync(root + path, 'utf8');
    return [...xml.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map(
      (match) => match[1],
    );
  };
  const pt = links('feed.xml.body');
  const en = links('en/feed.xml.body');
  assert.equal(new Set(pt).size, pt.length);
  assert.ok(pt.length > 0);
  assert.deepEqual(
    en,
    pt.map((url) => url.replace('/blog/', '/en/blog/')),
  );
  assert.match(
    rss([{ ...posts[0], title: { pt: 'A < B & C', en: 'en' } }], 'pt'),
    /A &lt; B &amp; C/,
  );
});

test('o modelo no repositório cobre todos os campos que a IA envia ao editor', () => {
  const model = JSON.parse(
    readFileSync('customtypes/article/index.json', 'utf8'),
  );
  const fields = Object.assign({}, ...Object.values(model.json));
  const post = {
    ...posts[0],
    linkedin: 'Legenda',
    body: [
      ...posts[0].body,
      { type: 'code' as const, lang: 'typescript', code: 'const total = 1;' },
    ],
  };
  const request = toEditorDocument(post);
  assert.equal(request.customTypeId, model.id);
  for (const [key, widget] of Object.entries(request.content)) {
    const expected = fields[key];
    assert.ok(expected, key);
    if ('type' in widget) assert.equal(widget.type, expected.type);
    if ('value' in widget && Array.isArray(widget.value)) {
      assert.equal(expected.type, 'Group');
      for (const row of widget.value)
        for (const pair of row.value) {
          const [name, data] = pair;
          assert.equal(typeof name, 'string');
          if (typeof name === 'string' && typeof data !== 'string')
            assert.equal(expected.config.fields[name].type, data.type);
        }
    }
  }
  assert.deepEqual(fromPrismic(toPrismicData(post)), post);
});
