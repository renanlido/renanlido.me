import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { verifyMedia } from '../src/lib/editorial-media';
import { articleSchema } from '../src/lib/article';
import { getPosts } from '../src/lib/blog';
import { site } from '../src/lib/site';
import { repositoryName } from '../src/prismicio';
import config from '../prismic.config.json';
import { delivery, edition, slugSchema, SubstackQueue } from './substack';
import {
  pendingReviews,
  sharedReviews,
  shareReview,
  reserveDelivery,
} from './editorial-lock';

async function run() {
  const [command, id, arg, digest] = process.argv.slice(2);
  const queue = new SubstackQueue('.blog-drafts/substack');
  if (command === 'pending') return queue.pending();
  if (repositoryName !== config.repositoryName)
    throw new Error('Repositório diferente do portfólio.');
  if (command === 'inbox') {
    const data = sharedReviews();
    if (!data.size) return [];
    return pendingReviews(await getPosts('fresh'), data).map(
      ({ slug, mode }) => ({ slug, mode }),
    );
  }
  const slug = slugSchema.parse(id);
  if (command === 'sent') {
    queue.complete(slug, arg);
    return { slug, status: 'sent' };
  }
  if (command === 'preview' || command === 'approve') {
    const draft = articleSchema.parse(
      JSON.parse(readFileSync('.blog-drafts/' + slug + '.json', 'utf8')),
    );
    if (slug !== draft.slug) throw new Error('Slug diferente do rascunho.');
    await verifyMedia(draft);
    const mode = delivery.parse(arg);
    if (command === 'preview') {
      const item = edition(draft, mode);
      return { slug, mode, digest: item.digest };
    }
    const published = await getPosts('fresh');
    if (
      published.some((item) => item.slug === slug) ||
      edition(draft, mode).digest !== digest
    )
      throw new Error('A versão mudou ou o artigo já foi publicado.');
    shareReview(slug, { mode, digest });
    queue.approve(draft, mode, digest, published);
    return { slug, mode, status: 'approved' };
  }
  if (command !== 'claim') throw new Error('Operação desconhecida.');
  const live = (await getPosts('fresh')).find((post) => post.slug === slug);
  if (!live) throw new Error('Aguardando publicação no Prismic.');
  await verifyMedia(live);
  const review = pendingReviews([live], sharedReviews())[0];
  if (!review)
    throw new Error('Sem aprovação compartilhada pendente para esse artigo.');
  for (const locale of ['', '/en']) {
    const url = site.url + locale + '/blog/' + slug;
    const response = await fetch(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    if (
      !response.ok ||
      !(await response.text()).includes('rel="canonical" href="' + url + '"')
    )
      throw new Error('Aguardando publicação do site.');
  }
  if (!queue.pending().includes(slug)) queue.receive(slug, review);
  const item = queue.claim(live);
  if (item.digest !== review.digest)
    throw new Error('Divergência entre as aprovações.');
  reserveDelivery(slug, item.digest);
  const file = join(queue.root, slug, 'edition.json');
  writeFileSync(file, JSON.stringify(item), { flag: 'wx', mode: 0o600 });
  return { slug, mode: item.mode, file };
}

run()
  .then((result) => console.log(JSON.stringify(result)))
  .catch((error) => {
    console.error(
      error instanceof Error && error.name === 'Error' && !('code' in error)
        ? error.message
        : 'Falha na fila do Substack. Confira o estado local.',
    );
    process.exitCode = 1;
  });
