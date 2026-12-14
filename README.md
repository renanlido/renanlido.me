# renanlido.me

[Portfólio pessoal](https://www.renanlido.me) de engenharia e arquitetura de software, com projetos e artigos sobre automação industrial e o [PLCWare](https://plcware.io/pt).

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, SSG)
- React 19 + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com) (CSS-first)
- [next-intl](https://next-intl.dev) — i18n pt-BR (default) + en
- [Resend](https://resend.com) + [React Email](https://react.email) — formulário de contato
- next-themes (dark/light), DM Sans local, Zod

## Rodando

Use Node.js 22 ou superior.

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Variáveis (`.env`):

| Nome                 | Descrição                                       |
| -------------------- | ----------------------------------------------- |
| `RESEND_API_KEY`     | API key do Resend (obrigatória para o form)     |
| `CONTACT_TO_EMAIL`   | Destino das mensagens (default: e-mail do site) |
| `CONTACT_FROM_EMAIL` | Remetente verificado no Resend                  |
| `REDIS_URL`          | Redis do servidor para visitas e curtidas       |

## Visitas e curtidas

Conecte um Redis dedicado à produção e refaça o build. Guarde a URL com TLS só no ambiente do servidor. Sem essa variável, os controles ficam ocultos. Use uma instância descartável separada em `TEST_REDIS_URL` para o teste de concorrência.

O navegador guarda um identificador aleatório no armazenamento local. O Redis recebe um hash distinto por artigo e outro para o site. Cada um admite uma curtida reversível por navegador e uma visita a cada 30 minutos. Os dois idiomas compartilham os totais. A contagem começa na ativação, exclui o Live Preview e pode variar se o leitor trocar de navegador ou apagar dados locais.

## Blog e distribuição

Use a skill [publicar-artigo](.agents/skills/publicar-artigo/SKILL.md) com `$publicar-artigo` no Codex ou `/publicar-artigo` no Claude Code. O [guia de publicação](BLOG.md) cobre a revisão de mídia no Prismic e o envio ao LinkedIn, GitHub, Substack e [TabNews](BLOG.md#tabnews) por [diferentes agentes](BLOG.md#publicar-com-qualquer-agente). O blog lê os artigos publicados no [Prismic](https://2e99855d.prismic.io/) por padrão. `PRISMIC_REPOSITORY` permite substituir o identificador de `prismic.config.json`. O token de leitura `PRISMIC_ACCESS_TOKEN` só é necessário para APIs privadas.

## Verificação

Rode `pnpm build` e depois `pnpm test:portfolio`. Os testes leem as páginas estáticas das duas línguas e verificam as rotas de projetos, artigos e contato. Analytics e Speed Insights ficam ativos em builds de produção na Vercel.

## SEO

O idioma vem da URL. A raiz abre em português e `/en` em inglês. O seletor mantém a página e a âncora. As URLs canônicas usam `https://www.renanlido.me`. O teste de SEO confere as duas versões de cada página no sitemap e no HTML gerado.

O site inclui JSON-LD (`Person`, `ProfilePage`, `WebSite`, `BlogPosting`), sitemap com hreflang, robots, manifest, OG images dinâmicas (`next/og`) e `llms.txt`.

## Estrutura

- `src/app/[locale]` — páginas (início, projetos, blog) por idioma
- `src/content` — projetos, tecnologias e acervo local (pt/en)
- `src/components` — seções e UI
- `src/actions/contact.ts` — server action do form (honeypot + time-trap + Zod)
- `src/emails` — template React Email
- `messages/` — traduções da UI
- `PRODUCT.md` / `DESIGN.md` — contexto estratégico e sistema visual

## Easter eggs

Tem. Dica: ↑↑↓↓←→←→BA. E abre o console.
