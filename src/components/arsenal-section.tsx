import { ArrowUpRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { arsenal, tools } from '@/content/arsenal';
import { cases } from '@/content/cases';
import type { Locale } from '@/i18n/routing';
import { site } from '@/lib/site';

import { TechnologyIcon } from './technology-icon';
import { TechnologyKeyboard } from './technology-keyboard';

export function ArsenalSection() {
  const t = useTranslations('arsenal');
  const locale = useLocale() as Locale;

  const groups = arsenal.map((layer) => ({
    id: layer.id,
    name: layer.name[locale],
    keys: layer.tools.map((name) => {
      const info = tools[name];
      const client = cases.find((c) => c.id === info.project);
      const example = client
        ? { name: client.client, href: '/projetos/' + client.id }
        : info.project === 'plcware'
          ? { name: 'PLCWare', href: '#plcware' }
          : undefined;
      return {
        name,
        legend: info.legend,
        description: info[locale],
        icon: <TechnologyIcon name={name} />,
        example,
      };
    }),
  }));

  return (
    <section id="arsenal" className="bg-surface border-y">
      <div className="wrap section-space grid gap-14 lg:grid-cols-[1fr_1.06fr] lg:gap-[8%]">
        <div>
          <h2 className="text-title font-semibold">{t('title')}</h2>
          <p className="text-heading mt-7 max-w-xl leading-snug">
            {t('intro')}
          </p>
          <p className="text-muted text-body mt-6 max-w-xl">{t('bio')}</p>
          <div className="mt-7 flex gap-7">
            {[
              ['LinkedIn', site.linkedin],
              ['GitHub', site.github],
            ].map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary inline-flex items-center gap-1 font-medium hover:underline"
              >
                {label}
                <ArrowUpRight size={18} aria-hidden />
              </a>
            ))}
          </div>
        </div>
        <TechnologyKeyboard groups={groups} />
      </div>
    </section>
  );
}
