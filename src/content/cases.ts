import type { Locale } from '@/i18n/routing';

type Localized = Record<Locale, string>;

export type CaseStudy = {
  id: string;
  client: string;
  logo: { extension: 'svg' | 'png'; width: number; height: number };
  period?: Localized;
  role: Localized;
  headline: Localized;
  description: Localized;
  context: Localized;
  bullets: Record<Locale, string[]>;
  stack: string[];
  article?: string;
};

export const cases: CaseStudy[] = [
  {
    id: 'priime',
    logo: { extension: 'png', width: 768, height: 432 },
    client: 'Priime',
    period: { pt: '2022 — hoje', en: '2022 — present' },
    role: {
      pt: 'Arquitetura de software e integração de sistemas',
      en: 'Software architecture and systems integration',
    },
    headline: {
      pt: 'Automação de três terminais portuários que operam 24/7',
      en: 'Automating three port terminals that run 24/7',
    },
    description: {
      pt: 'Como integrei visão computacional, leitura de placas (OCR/ALPR) e controle de acesso na automação portuária em Aratu, Salvador e Ilhéus.',
      en: 'How I integrated computer vision, license plate recognition (OCR/ALPR) and access control at three Brazilian port terminals.',
    },
    context: {
      pt: 'Em Aratu, Salvador e Ilhéus, uma fila de caminhões pode começar com uma única placa mal lida. Na Priime, projeto e desenvolvo os sistemas que coordenam a entrada de veículos, o acesso de pessoas e a movimentação no pátio.',
      en: 'In Aratu, Salvador and Ilhéus, one misread license plate can hold up a line of trucks. At Priime, I design and build the systems that coordinate vehicle entry, personnel access and yard traffic.',
    },
    bullets: {
      pt: [
        'Liderei a reescrita do sistema de operação dos terminais (TOS), separando as regras de negócio das integrações com equipamentos.',
        'Integrei a leitura automática de placas (OCR/ALPR) ao controle das cancelas.',
        'Conectei câmeras, catracas e controladoras ao sistema de acesso físico com reconhecimento facial.',
        'Usei eventos e Server-Sent Events para que a equipe de triagem acompanhe as mudanças no pátio em tempo real.',
      ],
      en: [
        'Led the rewrite of the terminal operating system (TOS), separating business logic from hardware integrations.',
        'Integrated automated license plate recognition (OCR/ALPR) with vehicle gate controls.',
        'Connected cameras, turnstiles and controllers to a physical access system with facial recognition.',
        'Used an event-driven architecture and Server-Sent Events to give operators real-time updates on yard traffic.',
      ],
    },
    stack: [
      'NVIDIA DeepStream',
      'Node.js',
      'Go',
      'RabbitMQ',
      'Redis',
      'MinIO',
      'MediaMTX',
      'TypeScript',
    ],
    article: 'ocr-alpr-pipeline-portuario',
  },
  {
    id: 'bilheteria',
    logo: { extension: 'png', width: 817, height: 159 },
    client: 'Bilheteria Digital',
    role: {
      pt: 'Engenharia de software e automação',
      en: 'Software engineering and automation',
    },
    headline: {
      pt: 'Exportação de ingressos em minutos em vez de horas',
      en: 'Cutting ticket exports from hours to minutes',
    },
    description: {
      pt: 'Automatizei a exportação de ingressos para catracas com AWS Lambda. A integração foi projetada para até 80 mil ingressos por evento.',
      en: 'I automated ticket exports to stadium turnstiles with AWS Lambda. The integration was designed for up to 80,000 tickets per event.',
    },
    context: {
      pt: 'Antes de abrir os portões do estádio, a equipe precisava distribuir os ingressos para validação nas catracas. A exportação levava horas. Automatizei essa etapa em torno do sistema PHP que a empresa já usava.',
      en: 'Before a stadium could open its gates, staff had to distribute ticket data to the turnstiles. Exports took hours. I automated that step around the PHP system the team already used.',
    },
    bullets: {
      pt: [
        'Implementei a integração com as catracas para uma capacidade estimada de 80 mil ingressos por evento.',
        'Criei um fluxo no AWS Lambda que divide, compacta e exporta os arquivos em minutos.',
        'Centralizei o envio de e-mails transacionais em alto volume.',
        'Programei o processamento de transações financeiras via EDI para os horários de menor carga, com limites de requisições.',
      ],
      en: [
        'Integrated ticketing with stadium turnstiles for an estimated capacity of 80,000 tickets per event.',
        'Built an AWS Lambda workflow that splits, compresses and exports ticket files in minutes.',
        'Centralized high-volume transactional email delivery.',
        'Scheduled rate-limited EDI processing for financial transactions during off-peak hours.',
      ],
    },
    stack: [
      'Node.js',
      'AWS Lambda',
      'Serverless Framework',
      'PHP',
      'TypeScript',
    ],
    article: '80-mil-ingressos-uma-catraca',
  },
  {
    id: 'heineken',
    logo: { extension: 'svg', width: 214, height: 38 },
    client: 'Heineken',
    role: {
      pt: 'Desenvolvedor Backend Sênior',
      en: 'Senior Backend Developer',
    },
    headline: {
      pt: 'Resgate de cupons nos picos da Copa e do Carnaval',
      en: 'Handling World Cup and Carnival spikes in coupon redemptions',
    },
    description: {
      pt: 'Como usei AWS Lambda em uma arquitetura serverless para lidar com picos de resgate de cupons nas campanhas da Heineken.',
      en: 'How I used a serverless architecture on AWS Lambda to handle spikes in coupon redemptions during Heineken promotions.',
    },
    context: {
      pt: 'Uma promoção no intervalo de um jogo concentra os resgates em poucos minutos. Trabalhei no backend da plataforma de campanhas da Heineken para atender a essas variações de demanda.',
      en: 'A halftime promotion can concentrate redemptions into a few minutes. I worked on the backend of Heineken’s campaign platform to handle those swings in demand.',
    },
    bullets: {
      pt: [
        'Desenvolvi serviços de resgate de bebidas para jogos de futebol, campeonatos e campanhas sazonais.',
        'Usei uma arquitetura serverless com AWS Lambda para ajustar a capacidade conforme o volume de requisições.',
      ],
      en: [
        'Built beverage redemption services for football matches, tournaments and seasonal promotions.',
        'Used a serverless architecture on AWS Lambda to scale capacity with request volume.',
      ],
    },
    stack: ['TypeScript', 'Serverless Framework', 'AWS Lambda'],
  },
  {
    id: 'embraer',
    logo: { extension: 'svg', width: 440, height: 74 },
    client: 'Embraer',
    role: { pt: 'Desenvolvedor Sênior', en: 'Senior Developer' },
    headline: {
      pt: 'Modernização dos sistemas de cálculo de custos',
      en: 'Modernizing internal cost calculation systems',
    },
    description: {
      pt: 'Modernizei o processamento de dados de custos na Embraer e integrei interfaces distribuídas com microfrontends em React e Module Federation.',
      en: 'I modernized cost data processing at Embraer and integrated distributed interfaces with React micro-frontends and Module Federation.',
    },
    context: {
      pt: 'Na Embraer, trabalhei nos sistemas que recebem dados de diferentes fontes e calculam custos internos. A modernização envolveu tanto o processamento dos dados quanto as telas usadas pelas equipes.',
      en: 'At Embraer, I worked on systems that ingest data from multiple sources and calculate internal costs. We modernized both data processing and the interfaces teams used every day.',
    },
    bullets: {
      pt: [
        'Reescrevi componentes dos sistemas legados responsáveis pela ingestão de dados e pelos cálculos de custos.',
        'Implementei microfrontends em React com Module Federation para integrar interfaces de sistemas distribuídos.',
      ],
      en: [
        'Rewrote legacy components responsible for data ingestion and cost calculations.',
        'Built React micro-frontends with Module Federation to integrate interfaces across distributed systems.',
      ],
    },
    stack: ['React', 'Module Federation', 'TypeScript'],
  },
];
