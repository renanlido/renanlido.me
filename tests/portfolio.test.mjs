import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const articles = {
  priime: 'ocr-alpr-pipeline-portuario',
  bilheteria: '80-mil-ingressos-uma-catraca',
  heineken: null,
  embraer: null,
};

function page(path) {
  return readFileSync('.next/server/app/' + path + '.html', 'utf8');
}

function links(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]+?)<\/main>/)?.[1];
  assert.ok(main, 'Conteúdo principal ausente');
  return [...main.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(
    (match) => match[1],
  );
}

for (const locale of ['pt', 'en']) {
  const prefix = locale === 'pt' ? '' : '/en';
  const home = prefix || '/';
  test(locale + ' | cargo, metadados e produto próprio', () => {
    const html = page(locale);
    const role = 'Forward Deployed Engineer (FDE)';
    const topic =
      locale === 'pt'
        ? 'Automação industrial com IA'
        : 'AI for Industrial Automation';
    assert.ok(html.includes('<title>Renan Oliveira — ' + topic + '</title>'));
    assert.ok(html.includes('class="profession">' + role + '</p>'));
    assert.ok(html.includes('"jobTitle":"' + role + '"'));
    const intro = html.match(
      /<section id="inicio"[^>]*>([\s\S]+?)<\/section>/,
    )?.[1];
    assert.ok(intro?.includes('href="#plcware"'));
    const { plcware } = JSON.parse(
      readFileSync('messages/' + locale + '.json', 'utf8'),
    );
    const product = html.match(/<li id="plcware"[^>]*>([\s\S]*?)<\/li>/)?.[1];
    assert.ok(product);
    assert.ok(product.includes('/marcas/plcware.svg'));
    const copy = product.replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, '');
    assert.ok(
      copy.includes(plcware.description) && copy.includes(plcware.reach),
    );
    assert.ok(links(html).includes('https://plcware.io/' + locale));
    assert.ok(existsSync('public/marcas/plcware.svg'));
  });
  test(locale + ' | apresentação e controles da mesa', () => {
    const { hero } = JSON.parse(
      readFileSync('messages/' + locale + '.json', 'utf8'),
    );
    const intro = page(locale).match(
      /<section id="inicio"[^>]*>([\s\S]+?)<\/section>/,
    )?.[1];
    assert.ok(intro);
    const title = intro.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1];
    assert.equal(
      title?.replace(/<br\s*\/?>/, ' '),
      [hero.lineOne, hero.lineTwo].join(' '),
    );
    assert.ok(
      intro.includes('src="/mesa.webp"') && existsSync('public/mesa.webp'),
    );
    const controls = [...intro.matchAll(/<button\b[^>]*>/g)].map(
      ([tag]) => tag,
    );
    const byLabel = (label) =>
      controls.find((tag) => tag.includes('aria-label="' + label + '"'));
    assert.ok(byLabel(hero.lamp)?.includes('aria-pressed="true"'));
    for (const label of ['Priime', 'Embraer', hero.notebook]) {
      assert.ok(byLabel(label)?.includes('aria-expanded="false"'), label);
    }
  });
  test(locale + ' | abertura, projetos e contato', () => {
    const html = page(locale);
    const targets = links(html);
    assert.ok(html.includes('id="contato"') && targets.includes('#contato'));
    assert.ok(html.includes('id="provas"') && targets.includes('#provas'));
    assert.ok(html.includes('src="/renan-oliveira.jpeg"'));
    const paths = Object.keys(articles).map((id) => prefix + '/projetos/' + id);
    const projects = targets.filter((link) => link.includes('/projetos/'));
    assert.deepEqual(projects.sort(), paths.concat(paths).sort());
  });
  for (const [id, article] of Object.entries(articles)) {
    test(locale + ' | ' + id, () => {
      const path = '/projetos/' + id;
      const html = page(locale + path);
      const targets = links(html);
      assert.ok(
        html.includes(
          'rel="canonical" href="https://www.renanlido.me' +
            prefix +
            path +
            '"',
        ),
      );
      assert.ok(existsSync('public' + path + '.webp'));
      assert.ok(targets.includes(home + '#contato'));
      assert.ok(targets.includes(home + '#provas'));
      const next = targets.find((link) =>
        link.startsWith(prefix + '/projetos/'),
      );
      assert.ok(next && next !== prefix + path);
      assert.ok(page(locale + next.slice(prefix.length)).includes('<h1'));
      if (article) {
        assert.ok(targets.includes(prefix + '/blog/' + article));
        assert.ok(page(locale + '/blog/' + article).includes('<h1'));
      }
    });
  }
}
