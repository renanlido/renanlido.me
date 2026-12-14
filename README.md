# renanlido.me

Portfólio de [Renan Oliveira](https://www.renanlido.me), engenheiro e arquiteto de software, fundador da Nextech Digital Solutions e criador do [PLCWare](https://plcware.io/pt).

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

## Blog e distribuição

Use a skill [publicar-artigo](.agents/skills/publicar-artigo/SKILL.md) com `$publicar-artigo` no Codex ou `/publicar-artigo` no Claude Code. O [guia de publicação](BLOG.md) cobre a revisão de mídia no Prismic e o envio ao LinkedIn, GitHub e Substack por [diferentes agentes](BLOG.md#publicar-com-qualquer-agente). O blog lê os artigos publicados no [Prismic](https://2e99855d.prismic.io/) por padrão. `PRISMIC_REPOSITORY` permite substituir o identificador de `prismic.config.json`. O token de leitura `PRISMIC_ACCESS_TOKEN` só é necessário para APIs privadas.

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
