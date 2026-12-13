import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const root = '.next/server/app/';
const origin = 'https://www.renanlido.me';
const read = (file) => readFileSync(root + file, 'utf8');
const article = '/blog/ia-clp-tia-portal';
const pages = readdirSync(root, { recursive: true })
  .filter((file) => /^(pt|en)(\/.*)?\.html$/.test(file))
  .filter(
    (file) => JSON.parse(read(file.slice(0, -5) + '.meta')).status !== 404,
  )
  .map((file) => {
    const locale = file.slice(0, 2);
    const path = file.slice(2, -5);
    const pt = origin + (path || '/');
    const en = origin + '/en' + path;
    return {
      file,
      locale,
      path,
      url: locale === 'pt' ? pt : en,
      alternates: { 'pt-BR': pt, en, 'x-default': pt },
    };
  });

test('sitemap contém exatamente as páginas publicadas nos dois idiomas', () => {
  const xml = read('sitemap.xml.body');
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
    ([, entry]) => entry,
  );
  assert.ok(pages.some(({ path }) => path === article));
  assert.deepEqual(
    entries.map((entry) => entry.match(/<loc>([^<]+)<\/loc>/)?.[1]).sort(),
    pages.map((p) => p.url).sort(),
  );
  for (const { url, alternates } of pages) {
    const entry = entries.find((e) => e.includes('<loc>' + url + '</loc>'));
    for (const [lang, href] of Object.entries(alternates)) {
      assert.ok(entry.includes(`hreflang="${lang}" href="${href}"`), url);
      assert.ok(
        pages.some((p) => p.url === href),
        href,
      );
    }
  }
  assert.ok(
    read('robots.txt.body').includes('Sitemap: ' + origin + '/sitemap.xml'),
  );
});

test('páginas têm título e descrição próprios, URLs por idioma e prévias consistentes', () => {
  const titles = new Set();
  const summaries = new Set();
  for (const { file, url, alternates, locale } of pages) {
    const html = read(file);
    const head = html.split('</head>')[0];
    const other = locale === 'pt' ? 'en' : 'pt-BR';
    const languageUrl = new URL(alternates[other]).pathname;
    assert.ok(
      html.includes(`<a href="${languageUrl}" hrefLang="${other}"`),
      file,
    );
    const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = head.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && !titles.has(title), file);
    assert.ok(description && !summaries.has(description), file);
    titles.add(title);
    summaries.add(description);
    assert.ok(
      head.includes(`lang="${locale === 'pt' ? 'pt-BR' : 'en'}"`),
      file,
    );
    const canonical = head.match(/rel="canonical" href="([^"]+)"/)?.[1];
    const ogUrl = head.match(/property="og:url" content="([^"]+)"/)?.[1];
    assert.equal(new URL(canonical).href, url, file);
    assert.equal(new URL(ogUrl).href, url, file);
    assert.ok(
      !head.includes('property="og:image" content="' + origin + '/pt/'),
      file,
    );
    assert.ok(
      head.includes('property="og:image" content="' + origin + '/') ||
        head.includes(
          'property="og:image" content="https://images.prismic.io/',
        ),
      file,
    );
    assert.ok(head.includes(`property="og:title" content="${title}"`), file);
    assert.ok(head.includes(`name="twitter:title" content="${title}"`), file);
    assert.doesNotMatch(head, /noindex/i);
    for (const [lang, href] of Object.entries(alternates)) {
      const linked = head.match(
        new RegExp('hrefLang="' + lang + '" href="([^"]+)"'),
      )?.[1];
      assert.equal(new URL(linked).href, href, file);
    }
  }
});

test('artigos têm autoria, imagem, URL canônica e links para os projetos', () => {
  for (const { file, url, path, locale } of pages) {
    const html = read(file);
    const main = html.match(/<main\b[^>]*>([\s\S]+?)<\/main>/)?.[1];
    if (!path || path === '/blog') {
      assert.ok(
        main.includes(
          'href="' + (locale === 'en' ? '/en' : '') + article + '"',
        ),
        file,
      );
    }
    if (!path.startsWith('/blog/')) continue;
    const post = [
      ...html.matchAll(
        /<script type="application\/ld\+json">([^<]+)<\/script>/g,
      ),
    ]
      .flatMap(([, data]) => JSON.parse(data))
      .find((obj) => obj['@type'] === 'BlogPosting');
    assert.equal(post.url, url);
    assert.equal(post.author.name, 'Renan Oliveira');
    assert.ok(
      post.image.startsWith(origin + '/') ||
        post.image.startsWith('https://images.prismic.io/'),
    );
    const image = post.image.replaceAll('&', '&amp;');
    assert.ok(html.includes('property="og:image" content="' + image + '"'));
    assert.ok(html.includes('name="twitter:image" content="' + image + '"'));
    assert.ok(main.includes('Renan Oliveira'));
    if (path === article) {
      assert.ok(main.includes('href="https://plcware.io/' + locale + '"'));
      assert.match(main, /TIA Portal/);
      assert.equal(main.match(/aria-pressed="[a-z]+"/g)?.length, 8);
      assert.equal(main.match(/aria-pressed="true"/g)?.length, 4);
      assert.ok(main.includes('<output'));
    } else if (
      [
        '/blog/ocr-alpr-pipeline-portuario',
        '/blog/80-mil-ingressos-uma-catraca',
      ].includes(path)
    ) {
      assert.match(main, /href="(\/en)?\/projetos\//);
    }
  }
});
