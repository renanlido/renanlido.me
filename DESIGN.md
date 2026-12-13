# Identidade de Renan Oliveira

A abertura apresenta Renan, o trabalho nos terminais portuários e dois caminhos para o visitante conhecer os projetos ou iniciar uma conversa. Os objetos na mesa dão acesso a exemplos do trabalho.

## Cores e tipografia

[Estilos globais](src/app/globals.css) definem os temas. O site abre no escuro e respeita a escolha salva do visitante. A fonte variável DM Sans é servida pelo próprio site.

| Uso               | Escuro    | Claro     |
| ----------------- | --------- | --------- |
| Fundo             | `#090909` | `#faf9f7` |
| Superfície        | `#111111` | `#f1f0ee` |
| Texto             | `#faf9f7` | `#171616` |
| Texto secundário  | `#b2b1b3` | `#565558` |
| Links em destaque | `#ff895b` | `#ad3506` |
| Ação principal    | `#ff723d` | `#ff723d` |

## Composição e movimento

- A largura de leitura da página chega a 77 rem. Abaixo de 48 rem, a mesa passa para baixo das ações. A [foto original](public/renan-oliveira.jpeg) de 400 × 400 px aparece em cores ao lado do nome e do cargo.
- Na [mesa](src/components/desk.tsx), o monitor abre a prévia da Priime, o avião abre a da Embraer e o caderno dá acesso ao blog. Tab leva ao link da prévia e Esc devolve o foco ao botão. O [CSS da abertura](src/app/hero.css) posiciona os botões em relação à ilustração.
- A luminária altera a iluminação da mesa. A preferência por movimento reduzido desativa as transições.
- O visitante escolhe entre imagens e lista na [galeria](src/components/project-gallery.tsx). O primeiro item destaca o PLCWare como produto próprio e leva ao site no idioma do visitante. Os projetos de clientes têm páginas próprias em dois idiomas. Cada marca na abertura aponta para o projeto correspondente.

## Imagens e créditos

As [capas](public/projetos/) e a [mesa](public/mesa.webp) são ilustrações geradas para o site. As cenas e o trecho de código no monitor são ilustrativos.

A ilustração do PLCWare usa o [mascote do produto](https://plcware.io/mascote-clp.svg) e um diagrama vetorial decorativo.

Os logotipos identificam trabalhos do portfólio. As fontes foram [Priime Tech](https://priimetech.com.br/), [manual da Bilheteria Digital](https://beta.bilheteriadigital.com/manual), [Embraer](https://commons.wikimedia.org/wiki/File:Embraer_logo.svg) e [Heineken](https://commons.wikimedia.org/wiki/File:Heineken_logo.svg).
