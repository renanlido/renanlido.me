import type { Locale } from '@/i18n/routing';

type Localized = Record<Locale, string>;

export type ArsenalLayer = {
  id: string;
  name: Localized;
  tools: string[];
};

export const arsenal: ArsenalLayer[] = [
  {
    id: 'automation',
    name: { pt: 'Automação industrial', en: 'Industrial automation' },
    tools: [
      'Siemens TIA Portal',
      'TIA Portal Openness',
      'MCP',
      'Modbus TCP',
      'OPC UA',
    ],
  },
  {
    id: 'vision',
    name: { pt: 'Visão computacional & IoT', en: 'Computer vision & IoT' },
    tools: ['NVIDIA DeepStream', 'OCR/ALPR'],
  },
  {
    id: 'frontend',
    name: { pt: 'Interface', en: 'Interface' },
    tools: [
      'React',
      'Next.js',
      'Angular',
      'Vue',
      'React Native',
      'Module Federation',
    ],
  },
  {
    id: 'backend',
    name: { pt: 'APIs & serviços', en: 'APIs & services' },
    tools: ['Node.js', 'NestJS', 'Express', 'AdonisJS', 'Go', 'PHP', 'Prisma'],
  },
  {
    id: 'realtime',
    name: { pt: 'Mensageria & tempo real', en: 'Messaging & realtime' },
    tools: [
      'RabbitMQ',
      'Redis',
      'WebSockets',
      'Server-Sent Events',
      'Node Streams',
    ],
  },
  {
    id: 'data',
    name: { pt: 'Bancos de dados', en: 'Databases' },
    tools: ['PostgreSQL', 'MySQL', 'SQL Server', 'MongoDB'],
  },
  {
    id: 'infra',
    name: { pt: 'Infra & DevOps', en: 'Infra & DevOps' },
    tools: [
      'Docker',
      'AWS Lambda',
      'Serverless Framework',
      'MinIO',
      'Keycloak',
      'CI/CD',
    ],
  },
];
