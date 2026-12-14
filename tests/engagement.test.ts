import assert from 'node:assert/strict';
import { randomUUID, createHash } from 'node:crypto';
import test from 'node:test';
import Redis from 'ioredis';
import { eventSchema, recordEvent } from '../src/lib/engagement';

test('recebe apenas ação, ID aleatório e slug válido, nunca totais do cliente', () => {
  const input = { action: 'view', visitor: randomUUID() };
  assert.ok(eventSchema.safeParse(input).success);
  for (const patch of [
    { article: '' },
    { article: '../draft' },
    { visitor: 'nome' },
    { action: 'increment' },
    { likes: 50 },
    { views: 99 },
    { article: 'a'.repeat(101) },
  ])
    assert.equal(eventSchema.safeParse({ ...input, ...patch }).success, false);
});

test(
  'Redis real mantém janela de 30 min e curtidas idempotentes sob concorrência',
  { skip: !process.env.TEST_REDIS_URL, timeout: 10000 },
  async (t) => {
    const redis = new Redis(process.env.TEST_REDIS_URL!, {
      maxRetriesPerRequest: 1,
    });
    const article = 'test-' + randomUUID();
    const key = 'portfolio:{article:' + article + '}';
    const visitor = randomUUID();
    const other = randomUUID();
    const hash = (id: string) =>
      createHash('sha256')
        .update(key + ':' + id)
        .digest('hex');
    const seen = key + ':seen:' + hash(visitor);
    t.after(async () => {
      try {
        await redis.del(
          key + ':views',
          key + ':likes',
          seen,
          key + ':seen:' + hash(other),
        );
      } finally {
        redis.disconnect();
      }
    });
    const send = (action: 'view' | 'like' | 'unlike', id = visitor) =>
      recordEvent({ article, action, visitor: id }, redis);
    const repeat = (action: 'view' | 'like' | 'unlike') =>
      Promise.all(Array.from({ length: 12 }, () => send(action)));
    await repeat('view');
    assert.deepEqual(await send('view'), { views: 1, likes: 0, liked: false });
    assert.ok(
      (await redis.ttl(seen)) >= 1790 && (await redis.ttl(seen)) <= 1800,
    );
    await repeat('like');
    assert.deepEqual(await send('like'), { views: 1, likes: 1, liked: true });
    assert.deepEqual(await send('view', other), {
      views: 2,
      likes: 1,
      liked: false,
    });
    await send('like', other);
    await repeat('unlike');
    assert.deepEqual(await send('view'), { views: 2, likes: 1, liked: false });
    assert.deepEqual(await redis.smembers(key + ':likes'), [hash(other)]);
    await redis.del(seen);
    assert.deepEqual(await send('view'), { views: 3, likes: 1, liked: false });
  },
);
