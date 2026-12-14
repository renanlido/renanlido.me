import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { posts } from '../src/content/posts';
import { edition, SubstackQueue } from '../scripts/substack';

const post = { ...posts[0], slug: 'artigo-novo', linkedin: 'Legenda final' };
const review = edition(post, 'web');
function queue(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'blog-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return new SubstackQueue(root);
}

test('aprovação exige o mesmo texto, canal e modalidade da prévia e exclui o acervo', (t) => {
  const q = queue(t);
  assert.deepEqual(q.pending(), []);
  assert.throws(() => q.claim(post));
  assert.throws(() => q.approve(post, 'email', review.digest, []));
  assert.throws(() =>
    q.approve({ ...post, linkedin: 'outra' }, 'web', review.digest, []),
  );
  assert.throws(() => q.approve(post, 'web', review.digest, [post]));
  assert.deepEqual(q.pending(), []);
});

test('mudança em qualquer idioma bloqueia a reserva e enviar duas vezes é impossível pela fila', (t) => {
  const q = queue(t);
  q.approve(post, 'web', review.digest, []);
  assert.deepEqual(q.pending(), [post.slug]);
  assert.throws(() =>
    q.claim({ ...post, title: { ...post.title, en: 'changed' } }),
  );
  assert.throws(() =>
    q.complete(post.slug, 'https://renanlido.substack.com/p/post'),
  );
  assert.deepEqual(q.claim(post), review);
  assert.deepEqual(q.pending(), []);
  assert.throws(() => q.claim(post));
  assert.throws(() =>
    q.complete(post.slug, 'https://another.substack.com/p/post'),
  );
  assert.throws(() =>
    q.complete(post.slug, 'https://renanlido.substack.com/p/post?token=x'),
  );
  q.complete(post.slug, 'https://renanlido.substack.com/p/post');
  assert.throws(() => q.approve(post, 'web', review.digest, []));
  assert.throws(() => q.claim(post));
});

test('edição para assinantes inclui texto PT, links públicos e HTML sem scripts', (t) => {
  const q = queue(t);
  const item = {
    ...post,
    body: [
      ...post.body,
      { type: 'code' as const, lang: 'js', code: '<script> &' },
      { type: 'ul' as const, items: { pt: ['Um'], en: ['One'] } },
    ],
  };
  const email = edition(item, 'email');
  q.approve(item, 'email', email.digest, []);
  const delivered = q.claim(item);
  assert.equal(delivered.mode, 'email');
  assert.equal(delivered.title, post.title.pt);
  assert.match(delivered.html, /&lt;script&gt; &amp;/);
  assert.match(delivered.html, /<li>Um<\/li>/);
  assert.match(delivered.html, /https:\/\/plcware.io\/pt/);
  assert.match(delivered.html, /\/en\/blog\/artigo-novo/);
  assert.doesNotMatch(delivered.html, /Legenda final|<script>|<li>One/);
});

test('dados da fila são privados e alterações após aprovação exigem nova leitura', (t) => {
  const q = queue(t);
  q.approve(post, 'web', review.digest, []);
  assert.doesNotMatch(
    readFileSync(join(q.root, post.slug, 'approval.json'), 'utf8'),
    /Legenda final|PLCWare|<p>/,
  );
  assert.throws(() => q.approve(post, 'web', review.digest, []));
  assert.throws(() =>
    q.complete('../slug', 'https://renanlido.substack.com/p/test'),
  );
  const copy = {
    ...post,
    references: [
      {
        label: 'preview',
        href: 'https://www.renanlido.me/api/preview?token=private',
      },
    ],
  };
  assert.throws(() => edition(copy, 'web'));
});
