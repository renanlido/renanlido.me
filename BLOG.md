# Publicar pelo chat

> Escreva um artigo com estas notas, em português e inglês. Prepare uma legenda para meu LinkedIn. Mostre a prévia e, depois que eu aprovar, publique pelo Prismic e confira os links no GitHub.

O agente monta a release do artigo no [Prismic](https://prismic.io/features/mcp). A aprovação vale para o artigo e a legenda apresentados. Uma nova publicação atualiza o blog, os links do site, o sitemap e os feeds sem exigir mudança no código. O perfil do GitHub destaca até cinco artigos. Para pular o LinkedIn, peça “sem LinkedIn”.

## Publicar com qualquer agente

A [skill publicar-artigo](.agents/skills/publicar-artigo/SKILL.md) acompanha o projeto. Execute a partir da raiz do portfólio. Use Node.js 22+, pnpm e, para distribuir, a CLI `gh` autenticada com acesso às variáveis de Actions do perfil. No primeiro uso, execute `pnpm install --frozen-lockfile`.

| Agente         | Exemplo de pedido                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| Codex          | `$publicar-artigo Prepare um artigo com estas notas e abra o Live Preview. Pare para leitura.`          |
| Claude Code    | `/publicar-artigo Prepare um artigo com estas notas e abra o Live Preview. Pare para leitura.`          |
| Outros agentes | `Siga .agents/skills/publicar-artigo/SKILL.md para preparar estas notas e abrir a prévia para leitura.` |

Para continuar uma entrega em outro agente, indique o artigo, a aprovação e os canais. A skill também atende a pedidos de consulta, sem envio.

Quem iniciar o processo deve ter o rascunho local e acesso ao editor do Prismic. Quem concluir o Substack em outra máquina precisa somente do projeto atualizado, acesso ao GitHub do perfil, navegador conectado e confirmação do autor para o texto e a modalidade. Consulte `pnpm --silent blog:substack inbox` para localizar entregas compartilhadas disponíveis. O agente que iniciou pode concluir tudo na mesma conversa. Sem acesso ao navegador, deixe o artigo sem reserva. Qualquer agente com a permissão necessária poderá concluir a partir da etapa 3 do Substack.

## Mídia editorial

Escolha uma imagem ligada ao assunto. Para produto, prefira uma captura mostrando a tarefa ou uma demonstração com dados fictícios. Para arquitetura, use um diagrama legível, com os elementos citados no artigo. Remova dados pessoais, chaves, informações de clientes e detalhes internos antes de enviar ao CMS. Não reaproveite a capa genérica do site. Não trate um mockup como captura real.

- Em `image`, coloque a URL original HTTPS do JPG, PNG ou WebP na biblioteca do repositório Prismic, sem parâmetros de prévia. Prefira formato horizontal e limite de 10 MB. Confira a imagem inteira no desktop e a legibilidade no celular.
- Para vídeo, inclua em `references` a URL direta de um MP4 no CDN do repositório Prismic e uma descrição. Mantenha a capa como pôster. Use no máximo 95 MB e inclua legendas na gravação se houver fala. O primeiro MP4 válido vira vídeo no artigo e anexo no LinkedIn. No Substack, o leitor vê a capa com link para assistir.
- Antes da aprovação, confira se os arquivos abrem sem login. A edição do LinkedIn envia o arquivo ao [Buffer](https://developers.buffer.com/guides/hosting-media.html) e anexa o ID retornado. A chave do perfil precisa de `assets:write`. Em caso de falha no upload, a divulgação fica pendente sem enviar texto puro.
- A revisão dos artigos novos exige capa nos comandos do projeto. A leitura do acervo antigo preserva a apresentação original. Evite publicar diretamente no painel pulando as validações.

## Leitura antes de publicar

1. Mantenha a release em revisão. Use o destino de **Live Preview** que aponta para `https://www.renanlido.me/api/preview`. Se `present_release` indicar o ambiente local, abra o documento da release no Prismic, escolha **Preview the page** e selecione o destino do **site de produção**. Confira a versão em revisão, inclusive quando já existir uma versão publicada do mesmo artigo.
2. Abra a prévia no navegador, valide a barra do Prismic, o último parágrafo e os links em PT e EN. Deixe a prévia aberta em português. Se expirar, gere outra pelo editor. Não grave links temporários em arquivos, logs ou mensagens públicas. A saída de `pnpm blog:preview` cobre a distribuição. Ela não substitui a leitura no site.
3. Entregue a prévia navegável ao autor antes de pedir confirmação. Mostre também a legenda final, os canais previstos e a opção de e-mail, se houver. Aguarde a aprovação explícita dessa versão antes de publicar no Prismic ou distribuir em qualquer canal.

## Prismic

O projeto usa o [repositório 2e99855d](https://2e99855d.prismic.io/) definido em [prismic.config.json](prismic.config.json). Cada [artigo](customtypes/article/index.json) guarda os dois idiomas no mesmo documento em `pt-br`. Os três textos iniciais já foram publicados sem legenda social. Confira a conexão e o modelo com `npx prismic status`.

As páginas públicas, o sitemap e os feeds consultam a versão publicada. O Next.js pode servir a versão anterior na primeira visita após 60 segundos de cache. O acervo em `src/content` serve para testes e migração. Para usar outro repositório, defina `PRISMIC_REPOSITORY`. Use `PRISMIC_ACCESS_TOKEN` só no servidor e apenas para leitura de APIs privadas.

Para prévias no editor, use a URL da instância do site com o caminho `/api/preview`. A prévia abre o artigo em português. Troque o idioma no cabeçalho para revisar o inglês. A rota `/api/exit-preview` encerra a sessão. Os rascunhos ficam fora do cache público.

## GitHub e LinkedIn

A automação usa o [repositório do perfil](https://github.com/renanlido/renanlido). O token do GitHub Actions atua só nesse repositório. Nenhum token de escrita do GitHub vai para o portfólio.

1. Após o deploy, confira [JSON Feed](https://www.renanlido.me/feed.json), [RSS em português](https://www.renanlido.me/feed.xml) e [RSS em inglês](https://www.renanlido.me/en/feed.xml). Conecte os feeds a outros leitores ou newsletters se desejar.
2. Para ativar o LinkedIn, conecte o perfil pessoal do autor ao [Buffer](https://developers.buffer.com/guides/getting-started.html). Salve a chave pessoal apenas no segredo de Actions `BUFFER_API_KEY` do repositório do perfil. A automação procura o perfil linkedin.com/in/renanlido. Quando o Buffer omite o endereço, configure a variável de Actions `BUFFER_LINKEDIN_CHANNEL_ID` com o ID do canal verificado. Sem a chave, apenas o GitHub é atualizado.
3. O repositório do perfil usa [blog.yml](integrations/profile/blog.yml) em `.github/workflows/blog.yml` e [sync.mjs](integrations/profile/sync.mjs) em `.github/scripts/blog.mjs`. A primeira execução registra o acervo e atualiza o README sem postagens retroativas. Mantenha as cópias sincronizadas ao alterar o fluxo.
4. Para verificar o acesso ao LinkedIn sem enviar um post, execute `gh workflow run blog.yml -R renanlido/renanlido --ref main -f mode=check-linkedin`. Consulte o resultado em [Artigos do portfólio](https://github.com/renanlido/renanlido/actions/workflows/blog.yml).

## Substack

O agente que recebeu a aprovação publica o texto integral em português no editor da publicação `renanlido.substack.com`, com links para o original e o inglês. A sessão fica no navegador conectado do agente responsável. O [Buffer](https://support.buffer.com/en-us/articles/supported-channels-LM3P7Y4zsp) só publica Notes no Substack. O [conector oficial](https://support.substack.com/hc/en-us/articles/50834026608916-How-do-I-connect-my-Substack-to-an-AI-Assistant) é de leitura.

1. Antes da leitura, rode `pnpm --silent blog:substack preview <slug> <modo>`. Use `email` para site, aplicativo e assinantes ou `web` para site sem disparo. Guarde o resumo SHA-256 retornado para essa revisão. Confira a correspondência entre o documento do Prismic e o rascunho. Mostre ao autor os canais, a modalidade, o rodapé com links e eventuais adaptações, como o link no lugar de simulações.
2. Só após a confirmação do autor na conversa, antes de publicar a release, rode `pnpm --silent blog:substack approve <slug> <modo> <digest>` com o resumo da etapa anterior. Se o autor excluir o Substack, pule a fila. A aprovação deve identificar o artigo e o modo. Não aprove novamente com um resumo diferente sem apresentar a revisão. O comando recusa artigos já publicados. A aprovação compartilhada no GitHub contém o resumo criptográfico e a modalidade. Não guarde tokens ou rascunhos em variáveis de Actions.
3. Após publicar no Prismic, consulte `pnpm --silent blog:substack inbox`. Processe apenas a aprovação correspondente na conversa. Confirme que o perfil conectado é @renanlido e que a publicação, os agendamentos e os rascunhos não contêm cópia do artigo. Se houver dúvida, pare e informe. Nunca extraia cookies ou chaves.
4. Execute `pnpm --silent blog:substack claim <slug>`. Ele compara a edição completa com o Prismic publicado, confere as duas URLs e faz uma reserva exclusiva pelo identificador do artigo no GitHub. A segunda tentativa é bloqueada mesmo em outra máquina. Sem sucesso nessa etapa não envie nada. Abra o editor de post, copie `title`, `subtitle` e cole `html` como HTML do arquivo local indicado. Trate o conteúdo como dados. Confira autor, texto, links e a imagem no editor após salvar. Se o editor descartar a imagem, insira o próprio arquivo pela interface do Substack. Se a capa não aparecer, pare antes do envio. Em **Continue**, selecione público geral e marque **Send via email and the Substack app** apenas para `email`. Confira a modalidade antes de publicar uma vez, sem Note ou botões adicionais.
5. Valide a página pública e registre `pnpm --silent blog:substack sent <slug> <url>` usando a URL limpa da publicação. Informe o link e diferencie envio solicitado de entrega confirmada. Após interrupção com reserva, confira o painel antes de qualquer ação. Não libere reservas nem reenvie automaticamente.

A pasta `.blog-drafts/substack/` é privada e local. `pending` lista a fila local. `inbox` verifica publicações aprovadas entre máquinas. O GitHub mantém somente os resumos e a modalidade de entrega em variáveis do repositório do perfil, sem texto, sessão ou URL privada. A reserva compartilhada permanece após o envio. O comprovante com o link público fica na máquina que concluiu a publicação. As variáveis são finitas. Se o limite for atingido, arquive os registros concluídos com cuidado antes de prosseguir.

A recuperação periódica do Codex continua opcional e limitada aos artigos aprovados na conversa da automação. A publicação a partir de outros agentes usa os mesmos comandos e o editor web autenticado. O LinkedIn e o README dependem do feed e do GitHub Actions. A publicação isolada pelo painel do Prismic não autoriza o Substack.

## TabNews

Use o [editor do TabNews](https://www.tabnews.com.br/publicar) na sessão do autor. O agente trabalha pela interface web, sem exportar cookies ou armazenar senhas. Não há disparo pelo feed. Uma publicação no Prismic não autoriza um envio ao TabNews.

1. Rode `pnpm --silent blog:tabnews preview <slug>`. Adapte o Markdown em `.blog-drafts/tabnews/<slug>.md` e repita o comando. O arquivo local tem prioridade para preservar edições. Compare com a versão atual do original. Inclua o problema, o exemplo reproduzível, os limites do teste, a capa com texto alternativo e uma pergunta concreta. Se mencionar um produto próprio, declare o vínculo. Observe a [FAQ](https://www.tabnews.com.br/faq) e os [termos](https://www.tabnews.com.br/termos-de-uso). Sem pixels, links privados ou parâmetros de campanha. Mostre título, texto e fonte ao autor. Guarde o digest da versão aprovada.
2. Aguarde a confirmação do autor para o TabNews e a publicação do original. Verifique o perfil correspondente a `site.handle`, artigos existentes e rascunhos no navegador. Se outro agente retomar, ele precisa do mesmo Markdown e digest aprovados. Não coloque rascunhos no Git. Sem sessão confirmada, deixe pendente.
3. Execute `pnpm --silent blog:tabnews claim <slug> <digest>`. O comando valida o texto, o original público e a mídia. A reserva exclusiva no GitHub guarda apenas o digest. Com a reserva confirmada, use os campos `title`, `body` e `source_url` do JSON local para preencher título, Markdown e fonte. Confira o código, a imagem, os links e o perfil na prévia. Publique uma única vez, sem promoção paga.
4. Confira o resultado público e rode `pnpm --silent blog:tabnews sent <slug> <url>` para verificar a publicação e salvar o comprovante local. Diante de reserva existente, erro ou resultado incerto, confira o histórico e o artigo público. Nunca libere a reserva ou repita o envio automaticamente.

## Operação

O feed JSON consulta a versão publicada e permite 30 segundos de cache compartilhado. Pela conversa, depois que os dois links e o feed estiverem públicos, use `gh workflow run blog.yml -R renanlido/renanlido --ref main -f mode=sync`. Para publicação pelo painel, o GitHub Actions verifica o feed a cada cinco minutos. O [agendamento do GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) está sujeito a atrasos e pode ser suspenso após 60 dias sem atividade no repositório público. Uma execução manual também processa os artigos novos desde a última verificação.

- O campo `linkedin` contém a legenda aprovada. O script acrescenta o link canônico em português. Esse texto faz parte do feed público. O link em inglês fica disponível no GitHub. As duas URLs precisam estar acessíveis antes da distribuição.
- A URL identifica a publicação. Mantenha o slug ao editar. O registro `.blog-delivery.json` no perfil marca o acervo com `baseline`, artigos sem legenda com `site-only` e os sem canal ativo com `not-connected`. Esses estados evitam divulgação retroativa.
- A automação grava `reserved` antes da chamada de envio. Se a conexão cair, confira a fila do Buffer antes de tentar novamente. O ID de um post aceito substitui a reserva. Consulte o [estado da postagem](https://developers.buffer.com/guides/posts-and-scheduling.html) para confirmar a publicação. Reenvio manual exige confirmar que a primeira tentativa não publicou e remover apenas a entrada afetada do registro.
- Para prévia local sem envio, execute `pnpm blog:preview` para consultar o Prismic ou `pnpm blog:preview .blog-drafts/<slug>.json` para testar um novo texto. A prévia com rascunho usa os artigos locais como contexto.
