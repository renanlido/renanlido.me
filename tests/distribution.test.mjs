import test from 'node:test';
import assert from 'node:assert/strict';
import {
  findLinkedIn,
  renderProfile,
  distribute,
  sendLinkedIn,
  parseFeed,
} from '../integrations/profile/sync.mjs';

const origin = 'https://www.renanlido.me';
function article(slug) {
  const url = origin + '/blog/' + slug;
  return {
    id: url,
    url,
    title: 'Artigo ' + slug,
    _renan: {
      title_en: 'Post ' + slug,
      url_en: origin + '/en/blog/' + slug,
      linkedin: 'Quatro leituras, duas caixas.',
    },
  };
}
const existing = article('anterior');
const latest = article('novo');
const items = [latest, existing];

test('README preserva o perfil e edições trocam somente os links', () => {
  const original = 'Olá\n\n<h3>Contato</h3>\n';
  const result = renderProfile(original, items);
  assert.ok(result.includes('Olá') && result.includes('<h3>Contato</h3>'));
  assert.ok(
    result.includes(latest._renan.url_en) && result.includes(latest.url),
  );
  assert.equal(renderProfile(result, items), result);
  assert.throws(() =>
    renderProfile(result.replace('<!-- blog:end -->', ''), items),
  );
  assert.ok(
    !renderProfile('', [
      { ...latest, _renan: { ...latest._renan, title_en: 'A [B](url) <img>' } },
    ]).includes('<img>'),
  );
});

test('aceita só pares de URLs canônicas locais do blog', () => {
  assert.deepEqual(parseFeed({ items }), items);
  assert.throws(() =>
    parseFeed({ items: [{ ...latest, url: 'https://example.com' }] }),
  );
  assert.throws(() => parseFeed({ items: [latest, latest] }));
  assert.throws(() =>
    parseFeed({
      items: [
        {
          ...latest,
          _renan: { ...latest._renan, url_en: existing._renan.url_en },
        },
      ],
    }),
  );
  assert.throws(() => parseFeed({ items: [] }));
});

test('primeira execução, edições e artigo sem legenda não geram postagem', async () => {
  let log = null;
  const persist = async (state) => {
    log = structuredClone(state);
  };
  const send = async () => assert.fail('envio indevido');
  await distribute([existing], log, persist, send);
  await distribute(
    [
      { ...existing, title: 'Revisão' },
      { ...latest, _renan: { ...latest._renan, linkedin: undefined } },
    ],
    log,
    persist,
    send,
  );
  await distribute(items, log, persist, send);
  assert.ok(log[latest.id]);
});

test('reserva antes de publicar, inclui URL uma vez e resiste a uma segunda execução', async () => {
  let log = { [existing.id]: 'baseline' };
  const persist = async (state) => {
    log = structuredClone(state);
  };
  const sent = [];
  const send = async (text) => {
    assert.equal(log[latest.id], 'reserved');
    sent.push(text);
    return 'buffer-id';
  };
  await distribute(items, log, persist, send);
  await distribute(items, log, persist, send);
  assert.deepEqual(sent, [latest._renan.linkedin + '\n\n' + latest.url]);
  assert.equal(log[latest.id], 'buffer-id');
});

test('falha antes de gravar não envia e falha de rede após envio não duplica', async () => {
  let log = { [existing.id]: 'baseline' };
  let calls = 0;
  const send = async () => {
    calls++;
    throw new Error('timeout');
  };
  await assert.rejects(
    distribute(
      items,
      log,
      async () => {
        throw new Error('git');
      },
      send,
    ),
    /git/,
  );
  assert.equal(calls, 0);
  const persist = async (state) => {
    log = structuredClone(state);
  };
  await assert.rejects(distribute(items, log, persist, send), /timeout/);
  await distribute(items, log, persist, send);
  assert.equal(calls, 1);
  assert.equal(log[latest.id], 'reserved');
});

test('Buffer usa o canal configurado e diferencia erro lógico de aceite', async () => {
  const config = { channel: 'canal', key: 'teste' };
  const accepted = await sendLinkedIn('texto', config, async (url, init) => {
    assert.equal(url, 'https://api.buffer.com');
    const { variables } = JSON.parse(init.body);
    assert.deepEqual(variables.input, {
      text: 'texto',
      channelId: 'canal',
      mode: 'shareNow',
      schedulingType: 'automatic',
    });
    return Response.json({ data: { createPost: { post: { id: 'abc' } } } });
  });
  assert.equal(accepted, 'abc');
  await assert.rejects(
    sendLinkedIn('texto', config, async () =>
      Response.json({ data: { createPost: { message: 'disconnected' } } }),
    ),
  );
});

test('só escolhe automaticamente o perfil de Renan e recusa contas ambíguas', async () => {
  const renan = {
    service: 'linkedin',
    type: 'profile',
    isLocked: false,
    allowedActions: ['scheduleUpdates'],
    id: 'canal',
    externalLink: 'https://www.linkedin.com/in/renanlido/',
  };
  const request =
    (channels) =>
    async (url, { body }) =>
      Response.json({
        data: JSON.parse(body).variables.organizationId
          ? { channels }
          : { account: { organizations: [{ id: 'org' }] } },
      });
  const other = {
    ...renan,
    id: 'empresa',
    externalLink: 'https://www.linkedin.com/company/renanlido/',
  };
  assert.equal(
    await findLinkedIn('key', undefined, request([other, renan])),
    'canal',
  );
  await assert.rejects(findLinkedIn('key', undefined, request([other])));
  for (const invalid of [
    { type: 'page' },
    { isLocked: true },
    { allowedActions: ['viewChannel'] },
  ]) {
    await assert.rejects(
      findLinkedIn('key', undefined, request([{ ...renan, ...invalid }])),
    );
  }
  await assert.rejects(
    findLinkedIn('key', undefined, request([renan, { ...renan, id: 'two' }])),
  );
  await assert.rejects(
    findLinkedIn(
      'key',
      undefined,
      request([{ ...renan, isDisconnected: true }]),
    ),
  );
  await assert.rejects(findLinkedIn('key', 'empresa', request([other])));
  assert.equal(
    await findLinkedIn(
      'key',
      'canal',
      request([{ ...renan, externalLink: null }]),
    ),
    'canal',
  );
});

test('Buffer recebe mídia pronta, sem enviar a chave para o CDN', async () => {
  const { uploadMedia } = await import('../integrations/profile/sync.mjs');
  const image = 'https://images.prismic.io/2e99855d/capa.png';
  const calls = [];
  const request = async (url, init) => {
    calls.push(url);
    if (url === image) {
      assert.equal(init.headers?.Authorization, undefined);
      return new Response('image', {
        headers: { 'content-type': 'image/png' },
      });
    }
    assert.equal(init.headers.Authorization, 'Bearer teste');
    if (url === 'https://uploads.buffer.com/uploads') {
      assert.equal(init.headers['Upload-Length'], '5');
      return Response.json(
        { status: 'ready', type: 'image', id: 'capa' },
        { status: 201 },
      );
    }
    assert.deepEqual(JSON.parse(init.body).variables.input.assets, [
      { image: { id: 'capa' } },
    ]);
    return Response.json({ data: { createPost: { post: { id: 'feito' } } } });
  };
  const cfg = { key: 'teste', channel: 'perfil', organizationId: 'org' };
  const asset = await uploadMedia({ image }, cfg, request);
  await sendLinkedIn('publicação', { ...cfg, asset }, request);
  assert.deepEqual(calls, [
    image,
    'https://uploads.buffer.com/uploads',
    'https://api.buffer.com',
  ]);
});

test('sem mídia ou com upload rejeitado não há reserva nem publicação de texto puro', async () => {
  const { uploadMedia } = await import('../integrations/profile/sync.mjs');
  const deny = async () => assert.fail('chamada indevida');
  const cfg = { key: 'teste', organizationId: 'org' };
  for (const image of [
    undefined,
    'https://outro.example/test.png',
    'https://images.prismic.io/2e99855d/test.png?token=x',
  ]) {
    await assert.rejects(uploadMedia({ image }, cfg, deny), /mídia/i);
  }
  await assert.rejects(
    distribute([latest], {}, deny, deny, async () => {
      throw Error('upload falhou');
    }),
    /upload falhou/,
  );
});

test('vídeo tem prioridade, a reserva ocorre só após upload e o texto leva o link do artigo', async () => {
  const { uploadMedia } = await import('../integrations/profile/sync.mjs');
  const image = 'https://images.prismic.io/2e99855d/thumb.jpg';
  const video = 'https://2e99855d.cdn.prismic.io/2e99855d/clip.mp4';
  const item = { ...latest, image, _renan: { ...latest._renan, video } };
  const status = [];
  const fake = async (url, init) => {
    if (url === video) {
      assert.equal(init.headers, undefined);
      return new Response('mp4', { headers: { 'content-type': 'video/mp4' } });
    }
    assert.equal(url, 'https://uploads.buffer.com/uploads');
    status.push('upload');
    return Response.json(
      { id: 'clip', type: 'video', status: 'ready' },
      { status: 201 },
    );
  };
  await distribute(
    [item],
    {},
    async (state) => status.push(state[item.id]),
    async (text, asset) => {
      assert.equal(text, item._renan.linkedin + '\n\n' + item.url);
      assert.deepEqual(asset, { video: { id: 'clip' } });
      return 'post';
    },
    (entry) => uploadMedia(entry, { organizationId: 'org', key: 'test' }, fake),
  );
  assert.deepEqual(status, ['upload', 'reserved', 'post']);
});
