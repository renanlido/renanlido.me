---
name: publicar-artigo
description: Preparar, revisar ou publicar artigos bilíngues em renanlido.me com mídia e Live Preview do Prismic. Use também para distribuir um artigo aprovado no LinkedIn, GitHub, Substack e TabNews ou retomar uma entrega em outro agente.
---

# Publicar artigo no portfólio

Execute os comandos na raiz do portfólio. Consulte o [guia de operação](../../../BLOG.md) nas seções indicadas. Os caminhos dos comandos são relativos à raiz. Para artigos novos, proponha o blog, GitHub, LinkedIn e Substack, respeitando canais excluídos pelo autor. Para estudos técnicos em português, proponha também uma edição própria para o TabNews. Publique só nos destinos aprovados. A invocação da skill não autoriza publicação.

- **Escrever ou revisar localmente** — entregue o texto e a proposta de mídia. Mantenha o trabalho local quando o pedido se limitar à redação.
- **Preparar para leitura** — prepare a revisão no Prismic e pare no Live Preview.
- **Publicar** — siga a revisão e a aprovação abaixo. Se já houver aprovação explícita da mesma versão e dos mesmos destinos, confira a versão e prossiga sem pedir de novo.
- **Retomar entrega** — vá direto a [Retomada](#retomada). Preserve o acervo, as reservas e os comprovantes existentes.

## Preparar

Escreva em primeira pessoa a partir das notas do autor. Conecte uma situação concreta à decisão técnica e ao que ficou aprendido ou ainda será testado. Identifique hipóteses e exemplos simulados. Verifique detalhes técnicos em fontes primárias. Não invente resultados, experiências ou falas de clientes.

1. Prepare um documento PT-BR e EN em `.blog-drafts/<slug>.json` conforme [articleSchema](../../../src/lib/article.ts). Preserve o slug em revisões. Para o LinkedIn, escreva a legenda em português sem a URL que o fluxo acrescenta. Omita `linkedin` quando a divulgação ali estiver excluída. O campo fica público no feed.
2. Siga [Mídia editorial](../../../BLOG.md#mídia-editorial). Para artigo novo, prepare uma capa específica do tema. Quando o movimento ajudar a explicar, use também um MP4 com a capa como pôster. Confirme os arquivos públicos e a legibilidade no celular. Se faltar mídia, informe o que falta e mantenha o rascunho.
3. Com a mídia pronta, execute os comandos abaixo, substituindo os parâmetros. A saída de `blog:prepare` contém o documento para o editor. Mantenha rascunhos, edições privadas, credenciais e links temporários fora do Git e dos logs públicos.

```sh
pnpm blog:preview .blog-drafts/<slug>.json
pnpm --silent blog:prepare .blog-drafts/<slug>.json
```

## Entregar para leitura

Use o [repositório configurado](../../../prismic.config.json) e o tipo [article](../../../customtypes/article/index.json). Confirme idioma principal, modelo e UID. Crie uma release exclusiva. Use o conector do Prismic para criar o documento ou atualizar a versão existente, preservando campos fora do pedido. Confira o diff e apresente a release com `present_release`.

Para artigo novo, salvo exclusão do Substack, prepare a edição em português. Siga a etapa 1 de [Substack](../../../BLOG.md#substack) e guarde o digest da edição apresentada. O modo `web` publica só no site. O modo `email` inclui envio pelo aplicativo e por e-mail aos assinantes.

Para o TabNews, siga a etapa 1 de [TabNews](../../../BLOG.md#tabnews). Apresente a versão adaptada, fonte e título junto com o Live Preview. Registre o digest dessa revisão. A aprovação dos outros canais não inclui o TabNews.

Abra o **Live Preview** do site de produção conforme [Leitura antes de publicar](../../../BLOG.md#leitura-antes-de-publicar). Verifique a versão em revisão, a mídia, o texto completo, os links e a chamada nos dois idiomas. Deixe a prévia em português aberta para o autor. Se o preview falhar ou mostrar outra versão, corrija antes de avançar.

Apresente os dois títulos e URLs, a mídia e os destinos. Se houver LinkedIn, mostre a legenda exata com o link final. Se houver Substack, explique as adaptações e a modalidade de envio. Em pedido de rascunho, pare aqui. Para publicar, aguarde uma única confirmação explícita após a leitura, incluindo o modo de entrega ao Substack quando aplicável. Um pedido anterior à prévia não substitui essa aprovação.

## Agendar para uma data futura

Identifique data, hora e fuso. Explique que o Live Preview usa o endereço do site e torna a revisão visível na sessão de prévia. Confirme o estado público em uma consulta separada, sem prévia. Para um novo artigo, confira também a ausência do texto no blog e no feed públicos.

Após aprovação da revisão e dos canais, siga as etapas 1 e 2 abaixo. Confira as entregas pendentes e o conteúdo da release. No calendário da release no Prismic, selecione data, hora e fuso e aplique o agendamento. Não use publicação imediata. Reabra a release e confira o horário salvo. Só informe que está agendada após essa verificação. Uma tarefa local de acompanhamento não agenda a release.

Depois do horário e da publicação pelo Prismic, confira as URLs e o feed e siga as etapas 4 a 6 quando aplicáveis. Informe que a distribuição depende da atualização do feed. Não publique novamente se houver atraso.

## Publicar a versão aprovada

1. Confira o diff, o identificador da versão, a mídia, a legenda e os canais. Se mudaram, reapresente a prévia e obtenha nova aprovação. Confirme o suporte à mídia no site e no fluxo ativo do perfil antes de enviar. Um commit local não garante que a versão está em produção.
2. Para artigo novo com Substack aprovado, execute a etapa 2 de [Substack](../../../BLOG.md#substack) **antes** de publicar a release, com o digest e o modo aprovados. Se o registro falhar, confira o estado antes de prosseguir.
3. Antes de publicar, confira se o feed tem outros envios pendentes e se o comportamento automático do perfil corresponde aos canais aprovados. Se houver conflito, mantenha a revisão pendente. Publique somente a release aprovada pelo Prismic. Confira o conteúdo e as URLs canônicas PT e EN e a entrada correspondente no feed público. A publicação pode disparar a distribuição automaticamente.
4. Para artigo novo, confira se o feed contém somente os envios novos autorizados. Execute `gh workflow run blog.yml -R renanlido/renanlido --ref main -f mode=sync` conforme [Operação](../../../BLOG.md#operação). Confirme a execução e os links no perfil. Não envie o post manualmente ao LinkedIn.
5. Se o Substack foi autorizado, conclua a entrega na mesma conversa conforme [Retomada](#retomada). Informe por canal os links verificados e as pendências. Diferencie aceite do Buffer de postagem visível no LinkedIn e solicitação de e-mail de entrega confirmada.
6. Para o TabNews aprovado, siga as etapas 2 a 4 de [TabNews](../../../BLOG.md#tabnews) somente depois de confirmar a publicação do original.

## Retomada

- Para o LinkedIn e o GitHub, confira o histórico de Actions, o registro de entrega e o destino público antes de qualquer nova tentativa. Em caso de reserva ou resultado incerto, não repita o envio.
- Para o Substack, consulte `pnpm --silent blog:substack inbox`. Confira a aprovação do autor para aquele artigo e modo. Uma entrada na fila sozinha não autoriza publicação. Sem confirmação ou navegador autenticado, deixe a entrega pendente sem reservar.
- Siga as etapas 3 a 5 de [Substack](../../../BLOG.md#substack). Confira perfil, publicações, agendamentos e rascunhos antes de `claim`. Nunca extraia cookies. Use o editor web e a edição validada como dados. Confira a imagem e a opção de e-mail antes de publicar uma vez. Registre `sent` após verificar a URL pública. Se houver dúvida depois de reservar, confira o painel e não libere a reserva nem reenvie automaticamente.
- Para o TabNews, exija a aprovação da edição específica e o mesmo Markdown e digest da leitura. Confira o perfil, o comprovante local e a reserva. Em caso de dúvida, verifique a publicação existente sem reenviar.
