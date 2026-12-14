import { createHash } from 'node:crypto';
import { articleSchema, type Post, type PostBlock } from '../src/lib/article';
import { requireMedia } from '../src/lib/editorial-media';
import { site } from '../src/lib/site';

function blockText(block: PostBlock, source: string) {
  switch (block.type) {
    case 'h2':
      return '## ' + block.text.pt;
    case 'p':
      return block.text.pt;
    case 'quote':
      return block.text.pt
        .split('\n')
        .map((line) => '> ' + line)
        .join('\n');
    case 'ul':
      return block.items.pt.map((item) => '- ' + item).join('\n');
    case 'signal':
      return '[Simulação interativa no artigo original](' + source + ')';
    case 'code': {
      const fence = '`'.repeat(
        Math.max(
          3,
          ...(block.code.match(/`+/g) ?? []).map((s) => s.length + 1),
        ),
      );
      return [
        fence + block.lang.replace(/[^a-zA-Z0-9_+-]/g, ''),
        block.code,
        fence,
      ].join('\n');
    }
  }
}

function publicLink(url: string) {
  const parsed = new URL(url);
  if (parsed.username || parsed.password || parsed.protocol !== 'https:')
    throw Error('Use links públicos.');
  return url.replaceAll('(', '%28').replaceAll(')', '%29');
}

export function tabnewsEdition(input: Post, customBody?: string) {
  const post = articleSchema.parse(input);
  const source_url = site.url + '/blog/' + post.slug;
  const media = requireMedia(post);
  const references = (post.references ?? [])
    .filter((r) => r.href !== media.video)
    .map((r) => '- [' + r.label + '](' + publicLink(r.href) + ')');
  const body =
    customBody?.trim() ??
    [
      post.description.pt,
      '![Ilustração do artigo](' + media.image + ')',
      media.video && '[Assistir à demonstração](' + media.video + ')',
      ...post.body.map((block) => blockText(block, source_url)),
      references.length && '## Referências',
      references.join('\n'),
    ]
      .filter(Boolean)
      .join('\n\n');
  if (!body || body.length > 20000)
    throw Error('O texto do TabNews deve ter de 1 a 20.000 caracteres.');
  if (
    /\/api\/preview\b|\.prismic\.io\/previews\/|[?&](?:token|session|access_token|api_key|secret|signature|key)=|https?:\/\/[^/\s]+@|<\s*(?:img|script|iframe)\b/i.test(
      body,
    )
  )
    throw Error('Remova links privados e HTML incorporado.');
  const images = [...body.matchAll(/!\[[^\]\n]*\]\(([^)]+)\)/g)];
  if (
    images.length !== 1 ||
    images[0][1] !== media.image ||
    /!\[[^\]\n]*\]\[|[?&]utm_\w+=/i.test(body) ||
    (media.video && !body.includes('](' + media.video + ')'))
  )
    throw Error('Preserve a mídia da prévia e remova parâmetros de campanha.');
  const payload = { title: post.title.pt, body, source_url };
  const digest = createHash('sha256')
    .update(JSON.stringify([post, payload]))
    .digest('hex');
  return { ...payload, digest };
}

export function verifiedTabnews(input: Post, body: string, approved: string) {
  const result = tabnewsEdition(input, body);
  if (result.digest !== approved)
    throw Error('Edição diferente da aprovada. Refaça a prévia.');
  return result;
}

export async function confirmTabnews(
  item: ReturnType<typeof tabnewsEdition>,
  url: string,
  request = fetch,
) {
  const base = 'https://www.tabnews.com.br';
  const prefix = '/' + site.handle + '/';
  if (
    !url.startsWith(base + prefix) ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(url.slice((base + prefix).length))
  )
    throw Error('Confira o endereço público e o autor no TabNews.');
  const response = await request(
    base + '/api/v1/contents' + new URL(url).pathname,
    {
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
    },
  );
  if (!response.ok) throw Error('Não foi possível confirmar a publicação.');
  const data = await response.json();
  if (
    data?.status !== 'published' ||
    data.owner_username !== site.handle ||
    data.title !== item.title ||
    data.source_url !== item.source_url ||
    typeof data.body !== 'string' ||
    data.body.replaceAll('\r\n', '\n').trim() !==
      item.body.replaceAll('\r\n', '\n').trim()
  )
    throw Error(
      'Publicação divergente. Confira o editor antes de qualquer nova ação.',
    );
  return { url, digest: item.digest, status: 'published' };
}
