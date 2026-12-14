# Identidade de Renan Oliveira

A abertura apresenta Renan, a experiência em engenharia e arquitetura de software e dois caminhos para o visitante conhecer os projetos ou iniciar uma conversa. Os objetos na mesa dão acesso a exemplos do trabalho.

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

- A largura de leitura da página chega a 77 rem. Abaixo de 48 rem, a mesa passa para baixo das ações. A [foto original](public/renan-oliveira.jpeg) de 400 × 400 px aparece em cores ao lado do nome. A foto abre o [caderno de carreira](src/components/career-book.tsx), com sete capítulos em português e inglês. A fonte Caveat nas legendas é servida pelo site. As setas, o toque e os títulos curtos permitem navegar. Na primeira página, o visitante pode trocar o retrato pela ilustração das peças de papel. O teste de mesa mostra um exemplo e as notas expansíveis guardam detalhes sobre os cursos, os projetos e os estudos atuais. Esc fecha e devolve o foco à foto.
- Na [mesa](src/components/desk.tsx), o monitor abre a prévia da Priime, o avião abre a da Embraer e o caderno dá acesso ao blog. Tab leva ao link da prévia e Esc devolve o foco ao botão. O [CSS da abertura](src/app/hero.css) posiciona os botões em relação à ilustração.
- A luminária altera a iluminação da mesa. A preferência por movimento reduzido desativa as transições.
- O visitante escolhe entre imagens e lista na [galeria](src/components/project-gallery.tsx). O primeiro item destaca o PLCWare como produto próprio e leva ao site no idioma do visitante. Os projetos de clientes têm páginas próprias em dois idiomas. Cada marca na abertura aponta para o projeto correspondente.
- Em [Tecnologias que uso](src/components/technology-keyboard.tsx), cada tecla mostra uma aplicação da ferramenta e, quando disponível, o projeto correspondente. As setas mudam a seleção. A lista agrupa as mesmas tecnologias por área.

## Imagens e créditos

Os ícones de tecnologia vêm de [Simple Icons](https://github.com/simple-icons/simple-icons) e [Lucide](https://lucide.dev/). Usamos símbolos funcionais para protocolos e ferramentas sem marca adequada ao tamanho das teclas. A letra lambda é um desenho local.

As [capas](public/projetos/) e a [mesa](public/mesa.webp) são ilustrações geradas para o site. As cenas e o trecho de código no monitor são ilustrativos. O [livro de Java](public/livro-java.svg), as peças de papel e o [aplicativo de inventário](public/inventario.svg) são ilustrações inspiradas nas lembranças de Renan.

A ilustração do PLCWare usa o [mascote do produto](https://plcware.io/mascote-clp.svg) e um diagrama vetorial decorativo.

Os logotipos identificam trabalhos do portfólio. As fontes foram [Priime Tech](https://priimetech.com.br/), [manual da Bilheteria Digital](https://beta.bilheteriadigital.com/manual), [Embraer](https://commons.wikimedia.org/wiki/File:Embraer_logo.svg) e [Heineken](https://commons.wikimedia.org/wiki/File:Heineken_logo.svg).
