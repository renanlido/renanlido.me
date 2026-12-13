# Publicar pelo chat

> Escreva um artigo com estas notas, em português e inglês. Prepare uma legenda para meu LinkedIn. Mostre a prévia e, depois que eu aprovar, publique pelo Prismic e confira os links no GitHub.

O agente monta a release do artigo no [Prismic](https://prismic.io/features/mcp). A aprovação vale para o artigo e a legenda apresentados. Uma nova publicação atualiza o blog, os links do site, o sitemap e os feeds sem exigir mudança no código. O perfil do GitHub destaca até cinco artigos. Para pular o LinkedIn, peça “sem LinkedIn”.

## Prismic

O projeto usa o [repositório 2e99855d](https://2e99855d.prismic.io/) definido em [prismic.config.json](prismic.config.json). Cada [artigo](customtypes/article/index.json) guarda os dois idiomas no mesmo documento em `pt-br`. Os três textos iniciais já foram publicados sem legenda social. Confira a conexão e o modelo com `npx prismic status`.

As páginas públicas, o sitemap e os feeds consultam a versão publicada. O Next.js pode servir a versão anterior na primeira visita após 60 segundos de cache. O acervo em `src/content` serve para testes e migração. Para usar outro repositório, defina `PRISMIC_REPOSITORY`. Use `PRISMIC_ACCESS_TOKEN` só no servidor e apenas para leitura de APIs privadas.

Para prévias no editor, use a URL da instância do site com o caminho `/api/preview`. A prévia abre o artigo em português. Troque o idioma no cabeçalho para revisar o inglês. A rota `/api/exit-preview` encerra a sessão. Os rascunhos ficam fora do cache público.

## GitHub e LinkedIn

A automação usa o [repositório do perfil](https://github.com/renanlido/renanlido). O token do GitHub Actions atua só nesse repositório. Nenhum token de escrita do GitHub vai para o portfólio.

1. Após o deploy, confira [JSON Feed](https://www.renanlido.me/feed.json), [RSS em português](https://www.renanlido.me/feed.xml) e [RSS em inglês](https://www.renanlido.me/en/feed.xml). Conecte os feeds a outros leitores ou newsletters se desejar.
2. Para ativar o LinkedIn, conecte o perfil pessoal de Renan ao [Buffer](https://developers.buffer.com/guides/getting-started.html). Salve a chave pessoal apenas no segredo de Actions `BUFFER_API_KEY` do repositório do perfil. A automação procura o perfil linkedin.com/in/renanlido. Quando o Buffer omite o endereço, configure a variável de Actions `BUFFER_LINKEDIN_CHANNEL_ID` com o ID do canal verificado. Sem a chave, apenas o GitHub é atualizado.
3. O repositório do perfil usa [blog.yml](integrations/profile/blog.yml) em `.github/workflows/blog.yml` e [sync.mjs](integrations/profile/sync.mjs) em `.github/scripts/blog.mjs`. A primeira execução registra o acervo e atualiza o README sem postagens retroativas. Mantenha as cópias sincronizadas ao alterar o fluxo.
4. Para verificar o acesso ao LinkedIn sem enviar um post, execute `gh workflow run blog.yml -R renanlido/renanlido --ref main -f mode=check-linkedin`. Consulte o resultado em [Artigos do portfólio](https://github.com/renanlido/renanlido/actions/workflows/blog.yml).

## Operação

O feed JSON consulta a versão publicada e permite 30 segundos de cache compartilhado. Pela conversa, depois que os dois links e o feed estiverem públicos, use `gh workflow run blog.yml -R renanlido/renanlido --ref main -f mode=sync`. Para publicação pelo painel, o GitHub Actions verifica o feed a cada cinco minutos. O [agendamento do GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) está sujeito a atrasos e pode ser suspenso após 60 dias sem atividade no repositório público. Uma execução manual também processa os artigos novos desde a última verificação.

- O campo `linkedin` contém a legenda aprovada. O script acrescenta o link canônico em português. Esse texto faz parte do feed público. O link em inglês fica disponível no GitHub. As duas URLs precisam estar acessíveis antes da distribuição.
- A URL identifica a publicação. Mantenha o slug ao editar. O registro `.blog-delivery.json` no perfil marca o acervo com `baseline`, artigos sem legenda com `site-only` e os sem canal ativo com `not-connected`. Esses estados evitam divulgação retroativa.
- A automação grava `reserved` antes da chamada de envio. Se a conexão cair, confira a fila do Buffer antes de tentar novamente. O ID de um post aceito substitui a reserva. Consulte o [estado da postagem](https://developers.buffer.com/guides/posts-and-scheduling.html) para confirmar a publicação. Reenvio manual exige confirmar que a primeira tentativa não publicou e remover apenas a entrada afetada do registro.
- Para prévia local sem envio, execute `pnpm blog:preview` para consultar o Prismic ou `pnpm blog:preview .blog-drafts/<slug>.json` para testar um novo texto. A prévia com rascunho usa os artigos locais como contexto.
