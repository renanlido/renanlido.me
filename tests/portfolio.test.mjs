import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

import { arsenal, tools as toolInfo } from '../src/content/arsenal.ts';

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
  test(locale + ' | teclado com uma tecla identificada por tecnologia', () => {
    const section = page(locale).match(
      /<section id="arsenal"[^>]*>([\s\S]*?)<\/section>/,
    )?.[1];
    assert.ok(section);
    const keys = [
      ...section.matchAll(
        /<button\b([^>]*role="radio"[^>]*)>([\s\S]*?)<\/button>/g,
      ),
    ];
    const tools = arsenal.flatMap((layer) => layer.tools);
    assert.equal(keys.length, tools.length);
    assert.equal(new Set(tools).size, tools.length);
    assert.deepEqual(Object.keys(toolInfo).sort(), tools.toSorted());
    const examples = new Set(['plcware', ...Object.keys(articles)]);
    for (const tool of tools) {
      const info = toolInfo[tool];
      assert.ok(info[locale].trim() && info.legend.trim());
      if (info.project) assert.ok(examples.has(info.project));
    }
    assert.equal(
      keys.filter(([, attrs]) => attrs.includes('aria-checked="true"')).length,
      1,
    );
    for (const [i, [, attrs, content]] of keys.entries()) {
      assert.ok(attrs.includes('aria-label="' + tools[i] + '"'));
      assert.equal(
        attrs.includes('tabindex="0"'),
        attrs.includes('aria-checked="true"'),
      );
      assert.match(content, /<svg\b[^>]+aria-hidden="true"/);
      assert.ok(content.replace(/<svg[\s\S]*?<\/svg>|<[^>]+>/g, '').trim());
    }
    assert.ok(section.includes('role="radiogroup"'));
    assert.ok(section.includes('aria-live="polite"'));
    assert.ok(section.includes('href="' + prefix + '/projetos/embraer"'));
  });
  test(locale + ' | cargo, metadados e produto próprio', () => {
    const html = page(locale);
    const role =
      locale === 'pt'
        ? 'Engenheiro e arquiteto de software'
        : 'Software engineer and architect';
    assert.ok(html.includes('<title>Renan Oliveira — ' + role + '</title>'));
    assert.ok(html.includes('"jobTitle":"' + role + '"'));
    assert.doesNotMatch(
      html,
      /Forward Deployed Engineer|Automação com IA,|AI automation for/,
    );
    assert.ok(html.includes('<h1>' + role + '.</h1>'));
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
    const { hero, career } = JSON.parse(
      readFileSync('messages/' + locale + '.json', 'utf8'),
    );
    const intro = page(locale).match(
      /<section id="inicio"[^>]*>([\s\S]+?)<\/section>/,
    )?.[1];
    assert.ok(intro);
    const trigger = intro.match(
      /<button[^>]+aria-haspopup="dialog"[^>]*>([\s\S]*?)<\/button>/,
    )?.[1];
    assert.ok(trigger?.includes('src="/renan-oliveira.jpeg"'));
    assert.ok(trigger.includes(career.name));
    const dialog = intro.match(
      /<dialog[^>]+aria-label="[^"]+"[^>]*>([\s\S]*?)<\/dialog>/,
    )?.[1];
    assert.ok(dialog && dialog.includes(career.portrait.title));
    assert.ok(intro.includes('2009'));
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
  test(locale + ' | história pessoal, estudos e carreira no caderno', () => {
    const { career } = JSON.parse(
      readFileSync('messages/' + locale + '.json', 'utf8'),
    );
    const dialog = page(locale).match(
      /<dialog\b[^>]*>([\s\S]*?)<\/dialog>/,
    )?.[1];
    assert.ok(dialog);
    const chapters = [
      'portrait',
      'book',
      'code',
      'study',
      'first',
      'company',
      'product',
    ];
    assert.deepEqual(
      [...dialog.matchAll(/<button\b[^>]*data-chapter="([^"]+)"/g)].map(
        ([, id]) => id,
      ),
      chapters,
    );
    for (const chapter of chapters) {
      const entry = career[chapter];
      for (const key of ['title', 'story', 'detail', 'label', 'caption'])
        assert.ok(entry[key].trim(), chapter + '.' + key);
      assert.ok(dialog.includes(entry.label));
    }
    assert.ok(
      dialog.includes('Microlions') && dialog.includes(career.portrait.reveal),
    );
    assert.match(
      career.portrait.detail,
      locale === 'pt' ? /papel.*cama/ : /paper.*bed/,
    );
    const book = career.book.story + ' ' + career.book.detail;
    assert.match(book, /Deitel/);
    assert.match(book, locale === 'pt' ? /\bprimo\b/i : /\bcousin\b/i);
    assert.match(
      career.code.detail,
      locale === 'pt' ? /teste de mesa/i : /desk check/i,
    );
    assert.match(career.study.detail, /Branas/);
    assert.equal(career.first.label, '2021');
    assert.equal(career.company.label, '2022');
    for (const chapter of ['study', 'first', 'company', 'product']) {
      assert.ok(career[chapter].reveal?.trim());
      assert.ok(career[chapter].notes?.trim());
    }
    assert.match(career.product.story, /PLCWare/);
    assert.match(
      career.product.notes,
      /Engenharia de Software|software engineering/i,
    );
    assert.ok(existsSync('public/livro-java.svg'));
  });
  test(locale + ' | abertura, projetos e contato', () => {
    const html = page(locale);
    const targets = links(html);
    assert.ok(html.includes('id="contato"') && targets.includes('#contato'));
    assert.ok(html.includes('id="provas"') && targets.includes('#provas'));
    assert.ok(html.includes('src="/renan-oliveira.jpeg"'));
    const paths = Object.keys(articles).map((id) => prefix + '/projetos/' + id);
    for (const id of ['inicio', 'provas']) {
      const section = html.match(
        new RegExp('<section id="' + id + '"[^>]*>([\\s\\S]*?)</section>'),
      )?.[1];
      assert.ok(section);
      const projects = [
        ...section.matchAll(/<a\b[^>]*\bhref="([^"]*\/projetos\/[^"]+)"/g),
      ].map(([, href]) => href);
      assert.deepEqual(projects.sort(), paths.toSorted());
    }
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
