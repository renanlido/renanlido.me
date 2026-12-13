'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { countSignal, exampleSignal } from '@/lib/signal.mjs';

export function SignalDemo() {
  const t = useTranslations('blog.signal');
  const [samples, setSamples] = useState(exampleSignal);
  const { high, edges } = countSignal(samples);

  return (
    <figure className="border-line bg-surface my-8 rounded-xl border p-3 sm:p-6">
      <figcaption className="text-body font-medium">{t('title')}</figcaption>
      <p className="text-small text-muted mt-1">{t('hint')}</p>
      <div className="mt-6 grid grid-cols-8 gap-1 sm:gap-2">
        {Array.from(samples, (bit, index) => {
          const active = bit === '1';
          return (
            <button
              key={index}
              type="button"
              aria-label={t('cycle', { index: index + 1 })}
              aria-pressed={active}
              onClick={() =>
                setSamples(
                  samples.slice(0, index) +
                    (active ? '0' : '1') +
                    samples.slice(index + 1),
                )
              }
              className="border-line bg-bg hover:border-primary aria-pressed:bg-accent aria-pressed:text-on-accent flex h-12 items-center justify-center rounded-md border text-lg font-semibold transition-colors"
            >
              {bit}
            </button>
          );
        })}
      </div>
      <div className="text-small mt-6 flex flex-wrap items-center justify-between gap-4">
        <output
          aria-live="polite"
          className="text-muted grid grid-cols-2 gap-3 tabular-nums sm:gap-8"
        >
          <span>
            {t('high')} <b className="text-ink block text-2xl">{high}</b>
          </span>
          <span>
            {t('edges')} <b className="text-primary block text-2xl">{edges}</b>
          </span>
        </output>
        <button
          className="text-muted hover:text-primary min-h-10 underline underline-offset-4"
          type="button"
          onClick={() => setSamples(exampleSignal)}
        >
          {t('reset')}
        </button>
      </div>
    </figure>
  );
}
