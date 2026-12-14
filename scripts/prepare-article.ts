import { readFileSync } from 'node:fs';
import { posts } from '../src/content/posts';
import { requireMedia } from '../src/lib/editorial-media';
import { articleSchema } from '../src/lib/article';
import { toEditorDocument } from './editor-document';

const source = process.argv[2];
if (!source)
  throw new Error(
    'Informe o arquivo JSON do artigo ou o slug de um artigo local.',
  );
const local = posts.find((post) => post.slug === source);
const post = articleSchema.parse(
  local ?? JSON.parse(readFileSync(source, 'utf8')),
);
if (!local) requireMedia(post);
process.stdout.write(JSON.stringify(toEditorDocument(post), null, 2) + '\n');
