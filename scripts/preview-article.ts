import { readFileSync } from 'node:fs';
import { parseFeed, renderProfile } from '../integrations/profile/sync.mjs';
import { requireMedia, verifyMedia } from '../src/lib/editorial-media';
import { articleSchema } from '../src/lib/article';
import { jsonFeed } from '../src/lib/feed';
import { posts } from '../src/content/posts';
import { getPosts } from '../src/lib/blog';

async function preview() {
  const file = process.argv[2];
  const article = file
    ? articleSchema.parse(JSON.parse(readFileSync(file, 'utf8')))
    : null;
  if (article) {
    await verifyMedia(article);
    const { image, video } = requireMedia(article);
    console.log('Capa do site e do Substack', image);
    if (article.linkedin) console.log('Anexo do LinkedIn', video ?? image);
  }
  const current = article
    ? jsonFeed(
        [article, ...posts.filter((post) => post.slug !== article.slug)].sort(
          (a, b) =>
            b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
        ),
      )
    : jsonFeed(await getPosts('fresh'));
  const items = parseFeed(current);
  console.log(renderProfile('', items));
  if (article?.linkedin)
    console.log(
      'LinkedIn\n\n' +
        article.linkedin +
        '\n\n' +
        jsonFeed([article]).items[0].url,
    );
}

preview().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
