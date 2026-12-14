import type { Locale } from '@/i18n/routing';

type Localized = Record<Locale, string>;

export type ArsenalLayer = {
  id: string;
  name: Localized;
  tools: readonly string[];
};

export const arsenal = [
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
] as const satisfies readonly ArsenalLayer[];

export type Technology = (typeof arsenal)[number]['tools'][number];

type ToolInfo = Localized & {
  legend: string;
  project?: 'plcware' | 'embraer' | 'priime' | 'bilheteria' | 'heineken';
};

export const tools: Record<Technology, ToolInfo> = {
  'Siemens TIA Portal': {
    legend: 'TIA',
    pt: 'O PLCWare se conecta ao TIA Portal, onde o engenheiro revisa o programa do controlador.',
    en: 'In PLCWare projects, this is where engineers review the controller program.',
    project: 'plcware',
  },
  'TIA Portal Openness': {
    legend: 'Openness',
    pt: 'É a API que o PLCWare usa para acessar o projeto aberto no TIA Portal.',
    en: 'The API PLCWare uses to access the open project in TIA Portal.',
    project: 'plcware',
  },
  MCP: {
    legend: 'MCP',
    pt: 'Conectei agentes de IA às ferramentas do PLCWare por esse protocolo.',
    en: 'I used this protocol to connect AI agents to PLCWare tools.',
    project: 'plcware',
  },
  'Modbus TCP': {
    legend: 'Modbus',
    pt: 'Leitura e escrita de registros de equipamentos industriais pela rede.',
    en: 'Reading and writing registers on industrial devices over a network.',
  },
  'OPC UA': {
    legend: 'OPC UA',
    pt: 'Troca de dados entre máquinas, controladores e sistemas de supervisão.',
    en: 'Exchanging data across machines, controllers and monitoring systems.',
  },
  'NVIDIA DeepStream': {
    legend: 'NVIDIA',
    pt: 'Processamento do vídeo das câmeras que leem placas nos terminais da Bahia.',
    en: 'Processing video from license plate cameras at port terminals in Bahia.',
    project: 'priime',
  },
  'OCR/ALPR': {
    legend: 'ALPR',
    pt: 'A câmera captura a placa do caminhão. O sistema identifica as letras e os números.',
    en: 'A camera captures a truck’s plate. The system reads the letters and numbers.',
    project: 'priime',
  },
  React: {
    legend: 'React',
    pt: 'Na Embraer, integrei telas de sistemas diferentes numa única interface.',
    en: 'At Embraer, I brought screens from separate systems into one interface.',
    project: 'embraer',
  },
  'Next.js': {
    legend: 'Next.js',
    pt: 'É o que uso neste site para gerar as páginas e integrar o blog ao Prismic.',
    en: 'I use it on this site to render pages and connect the blog to Prismic.',
  },
  Angular: {
    legend: 'Angular',
    pt: 'Interfaces com formulários, validação e navegação entre telas.',
    en: 'Applications with forms, validation and navigation across screens.',
  },
  Vue: {
    legend: 'Vue',
    pt: 'Componentes que atualizam a tela à medida que os dados mudam.',
    en: 'Components that update the interface as data changes.',
  },
  'React Native': {
    legend: 'Native',
    pt: 'Aplicativos para Android e iOS com componentes escritos em React.',
    en: 'Building Android and iOS apps with React components.',
  },
  'Module Federation': {
    legend: 'MF',
    pt: 'Na Embraer, reuni módulos de aplicações independentes na mesma tela.',
    en: 'At Embraer, I composed a single screen from independent applications.',
    project: 'embraer',
  },
  'Node.js': {
    legend: 'Node.js',
    pt: 'Serviços que integram os sistemas de operação dos terminais portuários.',
    en: 'Backend services that connect port terminal operations systems.',
    project: 'priime',
  },
  NestJS: {
    legend: 'NestJS',
    pt: 'Organização das rotas, regras e integrações de uma API em módulos.',
    en: 'Organizing API routes, business rules and integrations into modules.',
  },
  Express: {
    legend: 'Express',
    pt: 'Rotas HTTP para receber requisições e responder com dados.',
    en: 'HTTP routes that handle requests and return data.',
  },
  AdonisJS: {
    legend: 'Adonis',
    pt: 'Aplicações web com autenticação e acesso a bancos de dados.',
    en: 'Web applications with authentication and database access.',
  },
  Go: {
    legend: 'Go',
    pt: 'Serviços de backend para a operação de terminais portuários.',
    en: 'Backend services for port terminal operations.',
    project: 'priime',
  },
  PHP: {
    legend: 'PHP',
    pt: 'Na Bilheteria Digital, automatizei a exportação de ingressos do sistema PHP existente.',
    en: 'At Bilheteria Digital, I automated ticket exports from the existing PHP system.',
    project: 'bilheteria',
  },
  Prisma: {
    legend: 'Prisma',
    pt: 'Consultas ao banco de dados com tipos que o TypeScript consegue verificar.',
    en: 'Database queries that TypeScript can check for type errors.',
  },
  RabbitMQ: {
    legend: 'RabbitMQ',
    pt: 'Filas de mensagens entre os serviços da operação portuária.',
    en: 'Message queues between services in the port operations system.',
    project: 'priime',
  },
  Redis: {
    legend: 'Redis',
    pt: 'Acesso rápido a dados em memória nos serviços da Priime.',
    en: 'Fast access to in-memory data in Priime’s backend services.',
    project: 'priime',
  },
  WebSockets: {
    legend: 'WS',
    pt: 'Um canal aberto para o navegador e o servidor trocarem mensagens em tempo real.',
    en: 'An open channel for the browser and server to exchange live messages.',
  },
  'Server-Sent Events': {
    legend: 'SSE',
    pt: 'Na Priime, a equipe acompanha mudanças no pátio sem recarregar a tela.',
    en: 'At Priime, the team sees yard updates without refreshing the page.',
    project: 'priime',
  },
  'Node Streams': {
    legend: 'Streams',
    pt: 'Leitura e transformação de arquivos em partes, sem carregar tudo na memória.',
    en: 'Reading and transforming files in chunks to limit memory usage.',
  },
  PostgreSQL: {
    legend: 'Postgres',
    pt: 'Consultas e transações que envolvem dados de várias tabelas.',
    en: 'Queries and transactions spanning multiple tables.',
  },
  MySQL: {
    legend: 'MySQL',
    pt: 'Armazenamento e consulta de dados relacionais em aplicações web.',
    en: 'Storing and querying relational data for web applications.',
  },
  'SQL Server': {
    legend: 'MSSQL',
    pt: 'Consultas e integração de dados entre sistemas empresariais.',
    en: 'Querying and integrating data across business systems.',
  },
  MongoDB: {
    legend: 'MongoDB',
    pt: 'Dados organizados em documentos com campos que podem variar.',
    en: 'Storing records as documents whose fields can vary.',
  },
  Docker: {
    legend: 'Docker',
    pt: 'Ambientes de execução reproduzíveis para aplicações e suas dependências.',
    en: 'Reproducible environments for applications and their dependencies.',
  },
  'AWS Lambda': {
    legend: 'Lambda',
    pt: 'Na Heineken, ajustei a capacidade do serviço aos picos de resgate de cupons.',
    en: 'At Heineken, I scaled the service to handle spikes in coupon redemptions.',
    project: 'heineken',
  },
  'Serverless Framework': {
    legend: 'SLS',
    pt: 'Configuração e publicação das funções usadas em campanhas da Heineken.',
    en: 'Configuring and deploying functions for Heineken campaigns.',
    project: 'heineken',
  },
  MinIO: {
    legend: 'MinIO',
    pt: 'Armazenamento de objetos nos sistemas de operação portuária.',
    en: 'Object storage in port operations systems.',
    project: 'priime',
  },
  Keycloak: {
    legend: 'Keycloak',
    pt: 'Login único e controle de acesso para aplicações que compartilham usuários.',
    en: 'Single sign-on and permissions across applications with shared users.',
  },
  'CI/CD': {
    legend: 'CI/CD',
    pt: 'Testes automatizados e entrega de novas versões a partir do repositório.',
    en: 'Automated testing and delivery of new versions from the repository.',
  },
};
