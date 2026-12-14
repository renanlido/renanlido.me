import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { articleSchema } from '../src/lib/article';
import { getPosts } from '../src/lib/blog';
import { verifyMedia } from '../src/lib/editorial-media';
import { reserveTabnews } from './editorial-lock';
import { slugSchema } from './substack';
import { confirmTabnews, tabnewsEdition, verifiedTabnews } from './tabnews';

async function run() {
  const [command, id, approved] = process.argv.slice(2);
  const slug = slugSchema.parse(id);
  const root = join('.blog-drafts', 'tabnews');
  const draft = join('.blog-drafts', slug + '.json');
  const file = join(root, slug + '.md');
  const output = join(root, slug + '.json');
  if (command === 'sent' && approved && existsSync(output)) {
    const item = JSON.parse(readFileSync(output, 'utf8'));
    const receipt = await confirmTabnews(item, approved);
    writeFileSync(join(root, slug + '.sent.json'), JSON.stringify(receipt), {
      flag: 'wx',
      mode: 0o600,
    });
    return receipt;
  }
  if (
    command !== 'preview' &&
    (command !== 'claim' ||
      !approved ||
      !existsSync(file) ||
      existsSync(output))
  )
    throw Error(
      'Confira a reserva. Use preview <slug>, claim <slug> <digest> ou sent <slug> <url>.',
    );
  const local = command === 'preview' && existsSync(draft);
  const post = local
    ? articleSchema.parse(JSON.parse(readFileSync(draft, 'utf8')))
    : (await getPosts('fresh')).find((p) => p.slug === slug);
  if (!post || post.slug !== slug)
    throw Error('Artigo indisponível ou slug divergente.');
  if (command === 'preview') {
    const item = tabnewsEdition(
      post,
      existsSync(file) ? readFileSync(file, 'utf8') : undefined,
    );
    mkdirSync(root, { recursive: true, mode: 0o700 });
    if (!existsSync(file))
      writeFileSync(file, item.body + '\n', { flag: 'wx', mode: 0o600 });
    return {
      title: item.title,
      file,
      source_url: item.source_url,
      digest: item.digest,
      characters: item.body.length,
    };
  }
  const item = verifiedTabnews(post, readFileSync(file, 'utf8'), approved);
  await verifyMedia(post);
  const res = await fetch(item.source_url, {
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
  });
  if (
    !res.ok ||
    !(await res.text()).includes(
      'rel="canonical" href="' + item.source_url + '"',
    )
  )
    throw Error('O original ainda não está público.');
  reserveTabnews(slug, item.digest);
  writeFileSync(output, JSON.stringify(item), { flag: 'wx', mode: 0o600 });
  return {
    editor: 'https://www.tabnews.com.br/publicar',
    output,
    status: 'reserved',
  };
}

run()
  .then((value) => console.log(JSON.stringify(value)))
  .catch((error: unknown) => {
    console.error(
      error instanceof Error && error.name === 'Error' && !('code' in error)
        ? error.message
        : 'Confira o artigo e o registro antes de tentar novamente.',
    );
    process.exitCode = 1;
  });
