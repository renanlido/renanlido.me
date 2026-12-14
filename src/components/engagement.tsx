'use client';

import { Eye, Heart } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

type Counts = { views: number; likes: number; liked: boolean };

function browserId() {
  const key = 'portfolio.reader';
  const previous = localStorage.getItem(key);
  if (previous) return previous;
  const id = crypto.randomUUID();
  localStorage.setItem(key, id);
  return id;
}

async function send(
  article: string | undefined,
  action: 'view' | 'like' | 'unlike',
): Promise<Counts | null> {
  const result = await fetch('/api/engagement', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ article, action, visitor: browserId() }),
  });
  if (result.status === 204) return null;
  if (!result.ok) throw new Error('Engagement unavailable');
  return result.json();
}

export function Engagement({ article }: { article?: string }) {
  const t = useTranslations('engagement');
  const format = useFormatter();
  const [stats, setStats] = useState<Counts | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const view = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', view);
      send(article, 'view')
        .then((data) => {
          if (active) setStats(data);
        })
        .catch(() => {
          if (active) setStats(null);
        });
    };
    document.addEventListener('visibilitychange', view);
    view();
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', view);
    };
  }, [article]);

  async function toggle() {
    if (busy || !stats) return;
    setBusy(true);
    setFailed(false);
    try {
      setStats(await send(article, stats.liked ? 'unlike' : 'like'));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  if (!stats) return null;
  return (
    <div className="text-small text-muted flex flex-wrap items-center gap-x-4 gap-y-2 tabular-nums">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className="group border-line hover:text-primary hover:border-primary aria-pressed:text-primary aria-pressed:bg-tint inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-medium transition-colors disabled:cursor-wait"
        aria-pressed={stats.liked}
        aria-label={
          t(article ? 'article' : 'site') +
          ' · ' +
          t('likes', { count: stats.likes })
        }
        title={stats.liked ? t('undo') : t(article ? 'article' : 'site')}
      >
        <Heart
          size={17}
          aria-hidden
          fill={stats.liked ? 'currentColor' : 'none'}
          className="motion-safe:transition-transform motion-safe:group-hover:scale-110 motion-safe:group-active:scale-90"
        />
        {t(article ? 'article' : 'site')}
        <span aria-live="polite">{format.number(stats.likes)}</span>
      </button>
      <span className="inline-flex items-center gap-1.5" title={t('window')}>
        <Eye size={16} aria-hidden />
        {t('views', { count: stats.views })}
      </span>
      {failed && <span role="alert">{t('failed')}</span>}
    </div>
  );
}
