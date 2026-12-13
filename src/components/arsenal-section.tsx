import { ArrowUpRight, Plus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { arsenal } from '@/content/arsenal';
import type { Locale } from '@/i18n/routing';
import { site } from '@/lib/site';

export function ArsenalSection() {
  const t = useTranslations('arsenal');
  const locale = useLocale() as Locale;

  return (
    <section id="arsenal" className="bg-surface border-y">
      <div className="wrap section-space grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-[10%]">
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
        <div>
          <h3 className="text-heading mb-6 font-semibold">{t('stack')}</h3>
          {arsenal.map((layer) => (
            <details key={layer.id} className="group border-t last:border-b">
              <summary className="text-body hover:text-primary flex list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                {layer.name[locale]}
                <Plus
                  className="text-muted size-5 shrink-0 transition-transform group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <p className="text-muted max-w-[44ch] pb-5 leading-relaxed">
                {layer.tools.join(', ')}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
