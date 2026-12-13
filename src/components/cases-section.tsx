import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { useLocale } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';

import { cases } from '@/content/cases';
import { plcwarePost } from '@/content/plcware-post';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getPost } from '@/lib/blog';
import { site } from '@/lib/site';

import { ProjectGallery } from './project-gallery';

async function PLCWare() {
  const [locale, t, guide] = await Promise.all([
    getLocale(),
    getTranslations('plcware'),
    getPost(plcwarePost.slug),
  ]);
  return (
    <li id="plcware" className="project product">
      <div className="cover plc-art" aria-hidden>
        <svg
          viewBox="0 0 560 300"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g stroke="#2b6f78">
            <path d="M0 60H114L154 100H244M0 240H114L154 200H244M322 100H406L446 60H560M322 200H406L446 240H560" />
            <path d="M86 136V164M98 136V164M467 136Q451 150 467 164M473 136Q489 150 473 164" />
            <path d="M51 60V31H105M457 269H508V240" />
            <g fill="#faf6eb">
              <circle cx="109" cy="31" r="4" />
              <circle cx="51" cy="60" r="4" />
              <circle cx="453" cy="269" r="4" />
              <circle cx="508" cy="240" r="4" />
            </g>
          </g>
          <g stroke="#c2470f">
            <path d="M0 150H86M98 150H225M346 150H460M480 150H560" />
            <path
              className="plc-signal"
              strokeWidth="6"
              strokeDasharray="8 562"
              d="M0 150H560"
            />
            <circle cx="154" cy="150" r="4" fill="#c2470f" />
            <circle cx="406" cy="150" r="4" fill="#c2470f" />
          </g>
          <image
            href="/marcas/plcware.svg"
            x="160"
            y="40"
            width="240"
            height="230"
          />
        </svg>
      </div>
      <div className="project-copy">
        <div>
          <span className="text-small text-primary font-medium">
            {t('label')}
          </span>
          <h3 className="text-heading font-semibold">
            <a
              className="after:absolute after:inset-0"
              href={site.plcware + locale}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('visit')}
            >
              PLCWare
            </a>
          </h3>
        </div>
        <div className="text-muted">
          <p className="product-description">{t('description')}</p>
          <p>{t('reach')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6">
          <span
            className="product-link inline-flex items-center gap-2 font-medium"
            aria-hidden
          >
            {t('visit')} <ArrowUpRight size={19} aria-hidden />
          </span>
          {guide && (
            <Link
              href={'/blog/' + guide.slug}
              className="product-guide hover:text-primary relative mt-5 font-medium underline underline-offset-4"
            >
              {t('guide')}
            </Link>
          )}
        </div>
      </div>
      <span className="project-arrow">
        <ArrowUpRight size={22} aria-hidden />
      </span>
    </li>
  );
}

export function CasesSection() {
  const locale = useLocale() as Locale;
  return (
    <ProjectGallery>
      <PLCWare />
      {cases.map((project) => (
        <li key={project.id}>
          <Link className="project group" href={'/projetos/' + project.id}>
            <div className="cover">
              <Image
                fill
                alt=""
                src={'/projetos/' + project.id + '.webp'}
                sizes="(max-width: 767px) 90vw, (max-width: 1440px) 43vw, 605px"
                className="ease-out-quart object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="project-copy">
              <h3 className="text-heading font-semibold">{project.client}</h3>
              <p className="text-muted leading-snug">
                {project.headline[locale]}
              </p>
            </div>
            <span className="project-arrow">
              <ArrowUpRight size={22} aria-hidden />
            </span>
          </Link>
        </li>
      ))}
    </ProjectGallery>
  );
}
