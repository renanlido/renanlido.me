import {
  ArrowLeftRight,
  Blocks,
  Cable,
  CircuitBoard,
  Cpu,
  Database,
  Infinity as Loop,
  Network,
  Radio,
  ScanText,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import {
  siAdonisjs,
  siAngular,
  siDocker,
  siExpress,
  siGo,
  siKeycloak,
  siMinio,
  siModelcontextprotocol,
  siMongodb,
  siMysql,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siNvidia,
  siPhp,
  siPostgresql,
  siPrisma,
  siRabbitmq,
  siReact,
  siRedis,
  siServerless,
  siVuedotjs,
  type SimpleIcon,
} from 'simple-icons';
import type { CSSProperties } from 'react';

import type { Technology } from '@/content/arsenal';

type Mark = { path: string; hex: string } | { symbol: LucideIcon; hex: string };

const symbol = (symbol: LucideIcon, hex: string) => ({ symbol, hex });
const brand = ({ path, hex }: SimpleIcon, color = hex) => ({
  path,
  hex: color,
});

const marks: Record<Technology, Mark> = {
  'Siemens TIA Portal': symbol(Cpu, '00ADA0'),
  'TIA Portal Openness': symbol(CircuitBoard, '00ADA0'),
  MCP: brand(siModelcontextprotocol, 'E08054'),
  'Modbus TCP': symbol(Cable, 'FB8544'),
  'OPC UA': symbol(Network, '438EDD'),
  'NVIDIA DeepStream': brand(siNvidia),
  'OCR/ALPR': symbol(ScanText, '49BEB9'),
  React: brand(siReact),
  'Next.js': brand(siNextdotjs, '919BA6'),
  Angular: brand(siAngular, 'E92766'),
  Vue: brand(siVuedotjs),
  'React Native': brand(siReact, '42C2E8'),
  'Module Federation': symbol(Blocks, '7D86EC'),
  'Node.js': brand(siNodedotjs),
  NestJS: brand(siNestjs),
  Express: brand(siExpress, 'A3AAB8'),
  AdonisJS: brand(siAdonisjs),
  Go: brand(siGo),
  PHP: brand(siPhp),
  Prisma: brand(siPrisma, '36B8AF'),
  RabbitMQ: brand(siRabbitmq),
  Redis: brand(siRedis),
  WebSockets: symbol(ArrowLeftRight, '47C0C8'),
  'Server-Sent Events': symbol(Radio, 'F39454'),
  'Node Streams': symbol(Waves, '77BE59'),
  PostgreSQL: brand(siPostgresql),
  MySQL: brand(siMysql, '4799C6'),
  'SQL Server': symbol(Database, 'E45045'),
  MongoDB: brand(siMongodb),
  Docker: brand(siDocker, '299BE8'),
  'AWS Lambda': {
    path: 'M3 1H11L20 19H23V23H17.5L8.5 5H3ZM7 10L9.4 14.7 5.2 23H0.5Z',
    hex: 'F99520',
  },
  'Serverless Framework': brand(siServerless),
  MinIO: brand(siMinio),
  Keycloak: brand(siKeycloak, '45A4CC'),
  'CI/CD': symbol(Loop, 'E7784A'),
};

export function TechnologyIcon({ name }: { name: Technology }) {
  const mark = marks[name];
  const style = { '--brand': '#' + mark.hex } as CSSProperties;
  return 'path' in mark ? (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      style={style}
      aria-hidden="true"
    >
      <path d={mark.path} />
    </svg>
  ) : (
    <mark.symbol style={style} strokeWidth={1.8} aria-hidden="true" />
  );
}
