'use client';

import { ArrowUpRight, Lightbulb, Plus } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { Link } from '@/i18n/navigation';

type Project = { id: string; client: string; headline: string };

const example = `import { z } from 'zod';

const port = z.enum([
  'Aratu',
  'Salvador',
  'Ilhéus',
]);

export const booking = z.object({
  id: z.uuid(),
  terminal: port,
  container: z.string().min(1),
  arrival: z.iso.datetime(),
});

export type Booking =
  z.infer<typeof booking>;`;

const editor = (
  <ol className="desk-editor">
    {example.split('\n').map((line, index) => (
      <li key={index}>{line.includes("'") ? <b>{line}</b> : line}</li>
    ))}
  </ol>
);

export function Desk({ projects }: { projects: Project[] }) {
  const t = useTranslations('hero');
  const [active, setActive] = useState<string | null>(null);
  const [lit, setLit] = useState(true);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const objects = [
    ...projects.map(({ id, client, headline }) => ({
      id,
      title: client,
      description: headline,
      href: '/projetos/' + id,
    })),
    {
      id: 'notebook',
      title: t('notebook'),
      description: t('reading'),
      href: '/blog',
    },
  ];
  return (
    <div
      className="desk"
      role="group"
      aria-label={t('desk')}
      data-lit={lit}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && active) {
          setActive(null);
          trigger.current?.focus();
        }
      }}
    >
      <div className="desk-art" aria-hidden>
        <Image
          src="/mesa.webp"
          width={1402}
          height={1122}
          alt=""
          unoptimized
          preload
        />
        {editor}
        <div className="lamp-glow" />
      </div>
      <button
        type="button"
        className="desk-switch"
        onClick={() => {
          setActive(null);
          setLit(!lit);
        }}
        aria-pressed={lit}
        aria-label={t('lamp')}
        title={t('lamp')}
      >
        <Lightbulb aria-hidden size={18} />
      </button>
      {objects.map(({ id, title, description, href }) => (
        <div className={'desk-object ' + id} key={id}>
          <button
            type="button"
            aria-label={title}
            aria-expanded={active === id}
            onClick={(e) => {
              trigger.current = e.currentTarget;
              e.currentTarget.focus({ preventScroll: true });
              setActive(active === id ? null : id);
            }}
          >
            <Plus aria-hidden size={15} strokeWidth={2.4} />
          </button>
          {active === id && (
            <Link className="desk-note" href={href}>
              <span>
                {title}
                <ArrowUpRight size={17} aria-hidden />
              </span>
              {description}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
