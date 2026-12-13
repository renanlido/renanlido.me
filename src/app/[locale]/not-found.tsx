import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('notFound');

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-6 px-5 py-24 md:px-8 md:py-36">
      <p className="text-primary text-heading">404</p>
      <h1 className="text-title text-ink font-semibold">{t('title')}</h1>
      <p className="text-lede text-muted max-w-[55ch]">{t('body')}</p>
      <Link href="/" className="btn btn-accent">
        {t('cta')}
      </Link>
    </div>
  );
}
