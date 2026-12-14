import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Engagement } from '@/components/engagement';
import { site } from '@/lib/site';

export function Footer() {
  const t = useTranslations('footer');
  return (
    <footer className="border-t">
      <div className="wrap text-small text-muted flex flex-wrap items-center gap-x-6 gap-y-4 py-8">
        <p className="w-full sm:mr-auto sm:w-auto">
          © {new Date().getFullYear()} {site.name}
        </p>
        {process.env.REDIS_URL && <Engagement />}
        <a
          className="hover:text-ink inline-flex items-center gap-1"
          href={site.github + '/renanlido.me'}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('sourceHint')}
          <ArrowUpRight size={15} aria-hidden />
        </a>
        <a
          className="hover:text-ink inline-flex items-center gap-1"
          href="#conteudo"
        >
          {t('top')}
          <ArrowUp size={15} aria-hidden />
        </a>
      </div>
    </footer>
  );
}
