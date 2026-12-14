import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const site = 'https://www.renanlido.me';
const start = '<!-- blog:start -->';
const end = '<!-- blog:end -->';
const stateFile = '.blog-delivery.json';

export function parseFeed({ items }) {
  if (!Array.isArray(items) || !items.length)
    throw new Error('Feed vazio ou inválido.');
  const seen = new Set();
  for (const { id, url, _renan: meta } of items) {
    const slug = url?.slice((site + '/blog/').length);
    if (
      !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
      url !== site + '/blog/' + slug ||
      id !== url ||
      seen.has(id) ||
      meta?.url_en !== site + '/en/blog/' + slug ||
      typeof meta.title_en !== 'string' ||
      !meta.title_en.trim()
    )
      throw new Error('Item inválido ou duplicado.');
    if (
      meta.linkedin !== undefined &&
      (typeof meta.linkedin !== 'string' || meta.linkedin.length > 2750)
    )
      throw new Error('Legenda inválida.');
    seen.add(id);
  }
  return items;
}

function title(text) {
  return text
    .replace(/\s+/g, ' ')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replace(/[\\[\]*_`~]/g, '\\$&');
}

export function renderProfile(original, items) {
  const section = [
    start,
    '## Latest articles',
    '',
    ...items
      .slice(0, 5)
      .map(
        ({ url, _renan }) =>
          '- [' +
          title(_renan.title_en) +
          '](' +
          _renan.url_en +
          ') · [PT-BR](' +
          url +
          ')',
      ),
    '',
    '[All articles](' + site + '/en/blog) · [RSS](' + site + '/en/feed.xml)',
    end,
  ].join('\n');
  if (!original.includes(start) && !original.includes(end)) {
    const anchor = original.indexOf('<h3 align="left">Connect with me');
    if (anchor < 0) return original.trimEnd() + '\n\n' + section + '\n';
    return (
      original.slice(0, anchor) + section + '\n\n' + original.slice(anchor)
    );
  }
  if (
    original.split(start).length !== 2 ||
    original.split(end).length !== 2 ||
    original.indexOf(end) < original.indexOf(start)
  )
    throw new Error('Delimitadores inválidos no README.');
  return (
    original.slice(0, original.indexOf(start)) +
    section +
    original.slice(original.indexOf(end) + end.length)
  );
}

async function bufferQuery(key, query, variables, request) {
  const response = await request('https://api.buffer.com', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(25000),
    headers: {
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw new Error('Buffer HTTP ' + response.status);
  const result = await response.json();
  if (result.errors?.length || !result.data)
    throw new Error('O Buffer recusou a operação. Confira as permissões.');
  return result.data;
}

async function linkedInTarget(key, channelId, request = fetch) {
  const { account } = await bufferQuery(
    key,
    'query Organizations { account { organizations { id } } }',
    {},
    request,
  );
  const matches = [];
  for (const org of account.organizations) {
    const { channels } = await bufferQuery(
      key,
      'query Channels($organizationId: OrganizationId!) { channels(input:{organizationId:$organizationId}) { id service type externalLink isDisconnected isLocked allowedActions } }',
      { organizationId: org.id },
      request,
    );
    for (const channel of channels) {
      if (
        channel.service !== 'linkedin' ||
        channel.type !== 'profile' ||
        channel.isDisconnected ||
        channel.isLocked ||
        !channel.allowedActions?.includes('scheduleUpdates')
      )
        continue;
      if (channelId && channel.id !== channelId) continue;
      const url = channel.externalLink;
      if (
        url
          ? /^(https:\/\/)?(www\.)?linkedin\.com\/in\/renanlido\/?$/i.test(url)
          : channel.id === channelId
      )
        matches.push({ channel: channel.id, organizationId: org.id });
    }
  }
  if (matches.length !== 1)
    throw new Error(
      'Perfil linkedin.com/in/renanlido ausente, sem acesso para publicar ou ambíguo. Confira a conexão no Buffer.',
    );
  return matches[0];
}

export async function findLinkedIn(key, channelId, request = fetch) {
  return (await linkedInTarget(key, channelId, request)).channel;
}

export async function uploadMedia(
  item,
  { key, organizationId },
  request = fetch,
) {
  const image = item.image;
  const video = item._renan?.video;
  if (
    !key ||
    !organizationId ||
    typeof image !== 'string' ||
    !/^https:\/\/images\.prismic\.io\/2e99855d\/[\w.-]+\.(?:jpe?g|png|webp)$/i.test(
      image,
    ) ||
    (video !== undefined &&
      (typeof video !== 'string' ||
        !/^https:\/\/2e99855d\.cdn\.prismic\.io\/[\w./-]+\.mp4$/i.test(video)))
  )
    throw new Error(
      'Mídia ausente ou inválida. Confira o artigo antes de divulgar.',
    );
  const source = video ?? image;
  const type = video ? 'video' : 'image';
  const ext = source.split('.').at(-1).toLowerCase();
  const mime = type + '/' + (ext === 'jpg' ? 'jpeg' : ext);
  const limit = video ? 95_000_000 : 10_000_000;
  const response = await request(source, {
    redirect: 'error',
    signal: AbortSignal.timeout(60000),
  });
  if (
    !response.ok ||
    !response.body ||
    response.headers.get('content-type')?.split(';')[0] !== mime ||
    Number(response.headers.get('content-length')) > limit
  )
    throw new Error('Mídia incompatível ou indisponível.');
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > limit) throw new Error('Mídia excede o limite.');
    chunks.push(chunk);
  }
  if (!size) throw new Error('Mídia vazia.');
  const encode = (value) => Buffer.from(value).toString('base64');
  const result = await request('https://uploads.buffer.com/uploads', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(90000),
    headers: {
      Authorization: 'Bearer ' + key,
      'Tus-Resumable': '1.0.0',
      'Content-Type': 'application/offset+octet-stream',
      'Upload-Length': String(size),
      'Upload-Metadata':
        'filename ' +
        encode('article.' + ext) +
        ',organizationId ' +
        encode(organizationId),
    },
    body: Buffer.concat(chunks),
  });
  if (result.status !== 201)
    throw new Error('Buffer recusou a mídia. HTTP ' + result.status);
  const asset = await result.json();
  if (
    asset.status !== 'ready' ||
    asset.type !== type ||
    typeof asset.id !== 'string' ||
    !asset.id
  )
    throw new Error('Buffer não confirmou a mídia.');
  return { [type]: { id: asset.id } };
}

export async function sendLinkedIn(
  text,
  { key, channel, asset },
  request = fetch,
) {
  if (!key || !channel)
    throw new Error('Configure o canal do LinkedIn no Buffer.');
  const data = await bufferQuery(
    key,
    'mutation Publish($input: CreatePostInput!) { createPost(input: $input) { ... on PostActionSuccess { post { id } } ... on MutationError { message } } }',
    {
      input: {
        text,
        channelId: channel,
        ...(asset && { assets: [asset] }),
        mode: 'shareNow',
        schedulingType: 'automatic',
      },
    },
    request,
  );
  const id = data.createPost?.post?.id;
  if (typeof id !== 'string' || !id)
    throw new Error('Buffer não confirmou o envio. Confira o canal e a fila.');
  return id;
}

export async function distribute(items, previous, persist, send, prepare) {
  const state = { ...previous };
  if (previous === null) {
    await persist(Object.fromEntries(items.map(({ id }) => [id, 'baseline'])));
    return;
  }
  for (const item of [...items].reverse()) {
    const { id, url, _renan } = item;
    if (Object.hasOwn(state, id)) continue;
    const caption = _renan.linkedin?.trim();
    if (!caption || !send) {
      state[id] = caption ? 'not-connected' : 'site-only';
      await persist(state);
      continue;
    }
    const asset = await prepare?.(item);
    state[id] = 'reserved';
    await persist(state);
    state[id] = await send(caption + '\n\n' + url, asset);
    await persist(state);
  }
}

async function live(url) {
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(url + ' HTTP ' + response.status);
  return response;
}

function commit(file, content) {
  writeFileSync(file, content);
  const git = (...args) => execFileSync('git', args, { stdio: 'inherit' });
  git('add', '--', file);
  git('commit', '-m', 'docs: sync published articles', '--', file);
  git('push', 'origin', 'HEAD:main');
}

async function run() {
  const check = process.argv.includes('--check-linkedin');
  if (!check && !process.argv.includes('--publish'))
    throw new Error('Use pnpm blog:preview no projeto do site.');
  if (
    process.env.GITHUB_REPOSITORY !== 'renanlido/renanlido' ||
    process.env.GITHUB_REF !== 'refs/heads/main' ||
    process.env.GITHUB_ACTIONS !== 'true'
  )
    throw new Error('Publicação restrita à branch main do perfil.');
  const key = process.env.BUFFER_API_KEY;
  if (check) {
    if (!key) throw new Error('BUFFER_API_KEY ainda não configurada.');
    await findLinkedIn(key, process.env.BUFFER_LINKEDIN_CHANNEL_ID);
    console.log(
      'Perfil pessoal de Renan conectado e com permissão para publicar. Nenhum envio.',
    );
    return;
  }
  const items = parseFeed(await (await live(site + '/feed.json')).json());
  const previous = existsSync(stateFile)
    ? JSON.parse(readFileSync(stateFile, 'utf8'))
    : null;
  const readme = readFileSync('README.md', 'utf8');
  const updated = renderProfile(readme, items);
  for (const item of items.filter((item) => !previous?.[item.id])) {
    for (const url of [item.url, item._renan.url_en]) {
      const html = await (await live(url)).text();
      if (!html.includes('rel="canonical" href="' + url + '"'))
        throw new Error('Artigo ainda indisponível: ' + url);
    }
  }
  if (updated !== readme) commit('README.md', updated);
  const hasNewCaption =
    previous &&
    items.some((item) => !previous[item.id] && item._renan.linkedin?.trim());
  const target =
    key && hasNewCaption
      ? await linkedInTarget(key, process.env.BUFFER_LINKEDIN_CHANNEL_ID)
      : null;
  if (!key)
    console.warn(
      'LinkedIn desativado. Apenas o perfil do GitHub será atualizado.',
    );
  await distribute(
    items,
    previous,
    (state) => commit(stateFile, JSON.stringify(state, null, 2) + '\n'),
    target
      ? (text, asset) =>
          sendLinkedIn(text, { key, channel: target.channel, asset })
      : null,
    target
      ? (item) =>
          uploadMedia(item, { key, organizationId: target.organizationId })
      : undefined,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
