import { ArrowDown, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';

import { cases } from '@/content/cases';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { site } from '@/lib/site';

import { Desk } from './desk';

const brands = [...cases].reverse();

export function Hero() {
  const t = useTranslations('hero');
  const locale = useLocale() as Locale;

  return (
    <section id="inicio" className="overflow-clip">
      <div className="wrap hero">
        <div className="hero-copy">
          <div className="byline">
            <div className="headshot">
              <Image
                src="/renan-oliveira.jpeg"
                alt=""
                width={400}
                height={400}
                unoptimized
                preload
              />
              <span title={t('status')}>
                <span className="sr-only">{t('status')}</span>
              </span>
            </div>
            <div>
              <p className="author">{site.name}</p>
              <p className="profession">{site.jobTitle}</p>
            </div>
          </div>
          <h1>
            {t('lineOne')}
            <br />
            {t('lineTwo')}
          </h1>
          <p className="hero-summary">
            {t.rich('lede', {
              product: (name) => (
                <a
                  className="text-primary font-medium underline-offset-4 hover:underline"
                  href="#plcware"
                >
                  {name}
                </a>
              ),
            })}
          </p>
          <div className="hero-actions">
            <a href="#contato" className="btn btn-accent">
              {t('ctaPrimary')}
              <ArrowUpRight aria-hidden />
            </a>
            <a href="#provas" className="btn btn-outline">
              {t('ctaSecondary')}
              <ArrowDown aria-hidden />
            </a>
          </div>
        </div>
        <Desk
          projects={cases
            .filter(({ id }) => id === 'priime' || id === 'embraer')
            .map(({ id, client, headline }) => ({
              id,
              client,
              headline: headline[locale],
            }))}
        />
      </div>
      <div className="clients">
        <div className="wrap client-row">
          <p>{t('clientsLabel')}</p>
          <ul>
            {brands.map(
              ({ id, client, logo: { extension, width, height } }) => (
                <li key={id}>
                  <Link
                    href={'/projetos/' + id}
                    aria-label={t('clientLink', { client })}
                  >
                    <Image
                      src={`/marcas/${id}.${extension}`}
                      alt={client}
                      width={width}
                      height={height}
                      unoptimized
                      className={id}
                    />
                  </Link>
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
