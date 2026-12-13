import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { site } from '@/lib/site';

import { GitHubIcon, LinkedInIcon } from './icons';
import { LocaleSwitch } from './locale-switch';
import { NavLinks } from './nav-links';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  const t = useTranslations('nav');

  return (
    <header className="site-header sticky top-0 z-40 border-b">
      <a
        href="#conteudo"
        className="focus:bg-primary focus:text-on-primary sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2"
      >
        {t('skipToContent')}
      </a>
      <div className="wrap flex h-(--header-height) items-center justify-between gap-1 sm:gap-3">
        <Link href="/" aria-label={site.name} className="shrink-0">
          <span className="text-2xl font-bold tracking-[-0.035em]">
            {site.handle}
            <span className="text-accent">.</span>
          </span>
        </Link>
        <NavLinks />
        <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
          <div className="hidden items-center gap-1 pr-3 lg:flex">
            <a
              href={site.github}
              aria-label="GitHub"
              className="icon-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHubIcon className="size-5" />
            </a>
            <a
              href={site.linkedin}
              aria-label="LinkedIn"
              className="icon-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkedInIcon className="size-[18px]" />
            </a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 lg:before:mr-2 lg:before:h-5 lg:before:border-l">
            <ThemeToggle label={t('toggleTheme')} />
            <LocaleSwitch label={t('switchToEnglish')} />
          </div>
        </div>
      </div>
    </header>
  );
}
