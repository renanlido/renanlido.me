'use client';

import { ArrowUpRight, Keyboard, List, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type KeyboardEvent, type ReactNode } from 'react';

import { Link } from '@/i18n/navigation';

type TechnologyKey = {
  name: string;
  legend: string;
  description: string;
  icon: ReactNode;
  example?: { name: string; href: string };
};

type Group = {
  id: string;
  name: string;
  keys: TechnologyKey[];
};

function ExampleLink({ name, href }: NonNullable<TechnologyKey['example']>) {
  const label = (
    <>
      {name} <ArrowUpRight size={16} aria-hidden />
    </>
  );
  return href.startsWith('#') ? (
    <a href={href}>{label}</a>
  ) : (
    <Link href={href} prefetch={false}>
      {label}
    </Link>
  );
}

function Usage({ tool }: { tool: TechnologyKey }) {
  const { example } = tool;
  return (
    <div className="tech-usage">
      <div>
        <strong>{tool.name}</strong>
        {example && <ExampleLink {...example} />}
      </div>
      <p>{tool.description}</p>
    </div>
  );
}

const modes = { keyboard: Keyboard, list: List };

export function TechnologyKeyboard({ groups }: { groups: Group[] }) {
  const t = useTranslations('arsenal');
  const [layout, setLayout] = useState('keyboard');
  const keys = groups.flatMap((group) => group.keys);
  const [selected, select] = useState(() =>
    Math.max(
      0,
      keys.findIndex((tool) => tool.name === 'React'),
    ),
  );
  const active = keys[selected];

  function move(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const board = event.currentTarget;
    const columns = Number(
      getComputedStyle(board).getPropertyValue('--columns'),
    );
    const position: Record<string, number> = {
      ArrowLeft: selected - 1,
      ArrowRight: selected + 1,
      ArrowUp: selected - columns,
      ArrowDown: selected + columns,
      Home: 0,
      End: keys.length - 1,
    };
    if (!Object.hasOwn(position, event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const next = (position[event.key] + keys.length) % keys.length;
    board.querySelectorAll('button')[next]?.focus();
  }

  return (
    <div className="tech">
      <div className="tech-toolbar">
        <h3 id="tecnologias" className="text-heading font-semibold">
          {t('stack')}
        </h3>
        <div className="inline-flex shrink-0 rounded-full border p-1">
          {Object.entries(modes).map(([mode, Icon]) => (
            <button
              key={mode}
              type="button"
              className="text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-bg grid size-10 place-items-center rounded-full transition-colors"
              aria-label={t(mode)}
              title={t(mode)}
              aria-pressed={mode === layout}
              onClick={() => setLayout(mode)}
            >
              <Icon size={19} aria-hidden />
            </button>
          ))}
        </div>
      </div>
      {layout === 'keyboard' ? (
        <>
          <div
            role="radiogroup"
            className="tech-keys"
            aria-labelledby="tecnologias"
            onKeyDown={move}
          >
            {keys.map(({ name, legend, icon }, index) => (
              <button
                key={name}
                role="radio"
                type="button"
                aria-checked={index === selected}
                aria-label={name}
                title={name}
                tabIndex={index === selected ? 0 : -1}
                onFocus={() => select(index)}
                onClick={() => select(index)}
              >
                {icon}
                <span>{legend}</span>
              </button>
            ))}
          </div>
          <div className="tech-readout" aria-live="polite" aria-atomic="true">
            <Usage tool={active} />
          </div>
        </>
      ) : (
        groups.map((group) => (
          <details
            key={group.id}
            open={group.keys.includes(active)}
            className="group border-t last:border-b"
          >
            <summary className="text-body hover:text-primary flex list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
              {group.name}
              <Plus
                className="text-muted size-5 shrink-0 transition-transform group-open:rotate-45"
                aria-hidden
              />
            </summary>
            <ul className="tech-list">
              {group.keys.map((tool) => (
                <li key={tool.name}>
                  {tool.icon}
                  <Usage tool={tool} />
                </li>
              ))}
            </ul>
          </details>
        ))
      )}
    </div>
  );
}
