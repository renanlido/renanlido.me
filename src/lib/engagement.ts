import { createHash } from 'node:crypto';
import Redis from 'ioredis';
import { z } from 'zod';

export const eventSchema = z.strictObject({
  visitor: z.uuidv4(),
  article: z
    .string()
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  action: z.enum(['view', 'like', 'unlike']),
});

const count = z.number().int().nonnegative();
const totals = z.tuple([count, count, z.union([z.literal(0), z.literal(1)])]);

const update = `
if ARGV[2] == 'view' then
  if redis.call('SET', KEYS[3], '1', 'NX', 'EX', 1800) then
    redis.call('INCR', KEYS[1])
  end
elseif ARGV[2] == 'like' then
  redis.call('SADD', KEYS[2], ARGV[1])
elseif ARGV[2] == 'unlike' then
  redis.call('SREM', KEYS[2], ARGV[1])
end
return {
  tonumber(redis.call('GET', KEYS[1]) or '0'),
  redis.call('SCARD', KEYS[2]),
  redis.call('SISMEMBER', KEYS[2], ARGV[1])
}
`;

let client: Redis | undefined;

function database() {
  if (client && client.status !== 'end') return client;
  const url = process.env.REDIS_URL;
  if (!url) throw new Error('Redis unavailable');
  client = new Redis(url, {
    connectTimeout: 2500,
    commandTimeout: 3500,
    maxRetriesPerRequest: 1,
    retryStrategy: (attempt) => (attempt <= 1 ? 100 : null),
  });
  client.on('error', () => console.warn('Engagement store unavailable'));
  return client;
}

export async function recordEvent(
  event: z.infer<typeof eventSchema>,
  redis = database(),
) {
  const key = event.article ? 'article:' + event.article : 'site';
  const base = 'portfolio:{' + key + '}';
  const visitor = createHash('sha256')
    .update(base + ':' + event.visitor)
    .digest('hex');
  const result = await redis.eval(
    update,
    3,
    base + ':views',
    base + ':likes',
    base + ':seen:' + visitor,
    visitor,
    event.action,
  );
  const [views, likes, liked] = totals.parse(result);
  return { views, likes, liked: liked === 1 };
}
