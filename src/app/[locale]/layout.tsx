import { PrismicPreview } from '@prismicio/next';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { EasterEggs } from '@/components/easter-eggs';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { ThemeProvider } from '@/components/theme-provider';
import { routing, type Locale } from '@/i18n/routing';
import { JsonLd, pageMetadata, personJsonLd, websiteJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';
import { repositoryName } from '@/prismicio';

import '@fontsource-variable/dm-sans/standard.css';
import '@fontsource-variable/caveat';
import '../globals.css';

export const revalidate = 60;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });

  return {
    metadataBase: new URL(site.url),
    ...pageMetadata({
      locale: locale as Locale,
      path: '/',
      title: site.name + ' — ' + site.jobTitle[locale as Locale],
      description: t('description'),
    }),
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const tParty = await getTranslations({ locale, namespace: 'party' });

  return (
    <html
      data-scroll-behavior="smooth"
      lang={locale === 'pt' ? 'pt-BR' : 'en'}
      suppressHydrationWarning
    >
      <head>
        <JsonLd
          data={[
            personJsonLd(locale as Locale),
            websiteJsonLd(locale as Locale),
          ]}
        />
      </head>
      <body className="min-h-svh">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <NextIntlClientProvider>
            <Header />
            <main id="conteudo">{children}</main>
            <Footer />
            <EasterEggs partyToast={tParty('toast')} />
          </NextIntlClientProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' &&
          process.env.VERCEL === '1' && (
            <>
              <SpeedInsights />
              <Analytics />
            </>
          )}
      </body>
      <PrismicPreview repositoryName={repositoryName} />
    </html>
  );
}
