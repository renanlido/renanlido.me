'use client';

import { useLocale } from 'next-intl';

import { getPathname, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

export function LocaleSwitch({ label }: { label: string }) {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className="[&>:last-child]:before:text-muted/60 inline-flex items-center gap-1 text-[13px] font-semibold uppercase [&>:last-child]:before:mr-2 [&>:last-child]:before:content-['/']">
      {routing.locales.map((language) =>
        language === locale ? (
          <span key={language} aria-current="true">
            {language}
          </span>
        ) : (
          <a
            key={language}
            href={getPathname({ locale: language, href: pathname })}
            hrefLang={language === 'pt' ? 'pt-BR' : 'en'}
            aria-label={label}
            onClick={(event) => {
              event.currentTarget.search = window.location.search;
              event.currentTarget.hash = window.location.hash;
            }}
            className="text-muted hover:text-primary inline-flex h-11 min-w-7 items-center justify-center uppercase transition-colors"
          >
            {language}
          </a>
        ),
      )}
    </div>
  );
}
