import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { type Post } from '../src/lib/article';
import { delivery, edition, slugSchema } from './substack';

const endpoint = 'repos/renanlido/renanlido/actions/variables';
const receipt = z.object({
  mode: delivery,
  digest: z.string().regex(/^[a-f0-9]{64}$/),
});
type Receipt = z.infer<typeof receipt>;
export function marker(slug: string) {
  return (
    'ARTICLE_' +
    createHash('sha256')
      .update(slugSchema.parse(slug))
      .digest('hex')
      .toUpperCase()
  );
}

function api(args: string[], payload?: object) {
  try {
    return execFileSync(
      'gh',
      [
        'api',
        '--hostname',
        'github.com',
        ...args,
        ...(payload ? ['--input', '-'] : []),
      ],
      {
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
        input: payload ? JSON.stringify(payload) : undefined,
      },
    );
  } catch {
    throw new Error(
      'Não foi possível validar o registro compartilhado. Confira o acesso do GitHub e se já existe uma reserva. Não repita o envio.',
    );
  }
}

export function shareReview(slug: string, review: Receipt) {
  api([endpoint, '--method', 'POST'], {
    name: marker(slug),
    value: JSON.stringify(receipt.parse(review)),
  });
}

export function sharedReviews() {
  const values = api([
    endpoint + '?per_page=100',
    '--paginate',
    '--jq',
    '.variables[] | select(.name | test("^ARTICLE_[0-9A-F]{64}(_LOCK)?$")) | [.name,.value] | @json',
  ]);
  const data = new Map<string, string>();
  for (const line of values.split('\n').filter(Boolean)) {
    const [name, value] = z
      .tuple([z.string(), z.string()])
      .parse(JSON.parse(line));
    data.set(name, value);
  }
  return data;
}

export function pendingReviews(live: Post[], data: Map<string, string>) {
  return live.flatMap((post) => {
    const key = marker(post.slug);
    const raw = data.get(key);
    if (!raw || data.has(key + '_LOCK')) return [];
    const review = receipt.parse(JSON.parse(raw));
    if (edition(post, review.mode).digest !== review.digest)
      throw new Error(
        'O texto ou a mídia mudou. Confira o Live Preview antes de enviar.',
      );
    return [{ slug: post.slug, ...review }];
  });
}

export function reserveDelivery(slug: string, digest: string) {
  api([endpoint, '--method', 'POST'], {
    name: marker(slug) + '_LOCK',
    value: receipt.shape.digest.parse(digest),
  });
}

export function reserveTabnews(slug: string, digest: string) {
  api([endpoint, '--method', 'POST'], {
    name: 'TABNEWS_' + marker(slug) + '_LOCK',
    value: receipt.shape.digest.parse(digest),
  });
}
