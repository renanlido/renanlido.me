'use client';

import { LayoutGrid, List } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';

const layouts = { grid: LayoutGrid, list: List };

export function ProjectGallery({ children }: { children: ReactNode }) {
  const t = useTranslations('cases');
  const [layout, setLayout] = useState('grid');
  return (
    <section id="provas" className="wrap section-space">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-title font-semibold">{t('title')}</h2>
        <div className="inline-flex rounded-full border p-1">
          {Object.entries(layouts).map(([name, Icon]) => (
            <button
              key={name}
              type="button"
              className="text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-bg grid size-10 place-items-center rounded-full transition-colors"
              aria-label={t(name)}
              title={t(name)}
              aria-pressed={layout === name}
              onClick={() => setLayout(name)}
            >
              <Icon size={18} aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <ul data-layout={layout} className="projects mt-9 md:mt-12">
        {children}
      </ul>
    </section>
  );
}
