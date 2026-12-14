'use client';

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Plus,
  RotateCw,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { site } from '@/lib/site';

const pages = [
  'portrait',
  'book',
  'code',
  'study',
  'first',
  'company',
  'product',
] as const;
type Chapter = (typeof pages)[number];

function PaperComputer() {
  const t = useTranslations('career.portrait');
  return (
    <div className="quilt" role="img" aria-label={t('parts')}>
      <span>{t('board')}</span>
      <span>{t('power')}</span>
      <span>CPU</span>
      <span>RAM</span>
      <span>HD</span>
      <span>{t('video')}</span>
    </div>
  );
}

function DeskCheck() {
  const t = useTranslations('career.code');
  return (
    <div className="desk-check">
      <table aria-label={t('caption')}>
        <thead>
          <tr>
            <th scope="col">{t('step')}</th>
            <th scope="col">a</th>
            <th scope="col">b</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">a ← 2</th>
            <td>2</td>
            <td>–</td>
          </tr>
          <tr>
            <th scope="row">b ← a + 1</th>
            <td>2</td>
            <td>3</td>
          </tr>
          <tr>
            <th scope="row">a ← a + b</th>
            <td>
              <span>5</span>
            </td>
            <td>3</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

const pictures = {
  portrait: '/renan-oliveira.jpeg',
  book: '/livro-java.svg',
  study: '/mesa.webp',
  first: '/inventario.svg',
  company: '/projetos/priime.webp',
  product: '/marcas/plcware.svg',
} satisfies Record<Exclude<Chapter, 'code'>, string>;

function Memory({ chapter, paper }: { chapter: Chapter; paper: boolean }) {
  const t = useTranslations('career');
  return (
    <figure className="keepsake" data-chapter={chapter}>
      <div className="print">
        {paper ? (
          <PaperComputer />
        ) : chapter === 'code' ? (
          <DeskCheck />
        ) : (
          <Image
            src={pictures[chapter]}
            alt=""
            width={400}
            height={400}
            unoptimized
          />
        )}
      </div>
      <figcaption>
        {t(paper ? 'portrait.parts' : chapter + '.caption')}
      </figcaption>
    </figure>
  );
}

export function CareerBook() {
  const t = useTranslations('career');
  const book = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [paper, setPaper] = useState(false);
  const current = pages[index];

  function go(page: number, focusChapter = false) {
    if (page < 0 || page >= pages.length || page === index) return;
    if (focusChapter) {
      book.current
        ?.querySelector<HTMLButtonElement>(
          `button[data-chapter="${pages[page]}"]`,
        )
        ?.focus({ preventScroll: true });
    }
    setPaper(false);
    setIndex(page);
    book.current?.scrollTo({ top: 0, behavior: 'instant' });
  }

  return (
    <>
      <button
        type="button"
        className="byline"
        aria-haspopup="dialog"
        aria-controls="career"
        onClick={() => {
          book.current?.showModal();
          book.current?.scrollTo({ top: 0, behavior: 'instant' });
        }}
      >
        <span className="headshot">
          <Image
            src="/renan-oliveira.jpeg"
            alt=""
            width={400}
            height={400}
            unoptimized
            preload
          />
          <span>
            <Plus aria-hidden />
          </span>
        </span>
        <span>
          <span className="author">{site.name}</span>
          <span className="story-link">
            {t('name')} <ArrowUpRight size={16} aria-hidden />
          </span>
        </span>
      </button>
      <dialog
        ref={book}
        className="career"
        id="career"
        aria-label={t('name')}
        onClose={() => {
          setPaper(false);
          setIndex(0);
        }}
        onClick={(event) => {
          if (event.currentTarget === event.target) book.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            event.stopPropagation();
            go(index + (event.key === 'ArrowLeft' ? -1 : 1), true);
          }
        }}
        onTouchStart={({ touches }) => {
          swipe.current =
            touches.length === 1
              ? { x: touches[0].clientX, y: touches[0].clientY }
              : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!swipe.current) return;
          const dx = changedTouches[0].clientX - swipe.current.x;
          const dy = changedTouches[0].clientY - swipe.current.y;
          swipe.current = null;
          if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5))
            go(index + (dx < 0 ? 1 : -1), true);
        }}
      >
        <div className="journal">
          <button
            className="journal-close"
            type="button"
            onClick={() => book.current?.close()}
            aria-label={t('close')}
          >
            <X size={21} aria-hidden />
          </button>
          <div className="scrapbook" data-paper={paper}>
            <span className="journal-name">{t('name')}</span>
            <Memory
              key={paper ? 'paper' : current}
              chapter={current}
              paper={paper}
            />
            {current === 'portrait' && (
              <button
                type="button"
                className="turn-photo"
                onClick={() => setPaper(!paper)}
              >
                <RotateCw aria-hidden size={16} />
                {t(paper ? 'portrait.return' : 'portrait.reveal')}
              </button>
            )}
            <svg
              className="pen-stroke"
              width="120"
              height="35"
              viewBox="0 0 120 35"
              fill="none"
              aria-hidden
            >
              <path
                d="M4 15Q50 -1 114 8Q66 9 21 24Q43 19 81 20"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="leaf">
            <div className="yearline" role="group" aria-label={t('index')}>
              {pages.map((chapter, i) => (
                <button
                  type="button"
                  key={chapter}
                  data-chapter={chapter}
                  aria-current={i === index ? 'step' : undefined}
                  onClick={() => go(i)}
                >
                  {t(chapter + '.label')}
                </button>
              ))}
            </div>
            <div className="journal-text" aria-live="polite" aria-atomic="true">
              <div key={current}>
                <h2>{t(current + '.title')}</h2>
                <p>{t(current + '.story')}</p>
                <p>{t(current + '.detail')}</p>
                {t.has(current + '.notes') && (
                  <details className="study-notes">
                    <summary>{t(current + '.reveal')}</summary>
                    <p>{t(current + '.notes')}</p>
                  </details>
                )}
              </div>
            </div>
            <div className="turns">
              <span
                aria-label={t('page', {
                  current: index + 1,
                  total: pages.length,
                })}
              >
                {index + 1} / {pages.length}
              </span>
              {index === pages.length - 1 && (
                <a href="#provas" onClick={() => book.current?.close()}>
                  {t('projects')} <ArrowUpRight size={16} aria-hidden />
                </a>
              )}
              <button
                type="button"
                aria-label={t('previous')}
                aria-disabled={index === 0}
                onClick={() => go(index - 1)}
              >
                <ArrowLeft size={21} aria-hidden />
              </button>
              <button
                type="button"
                aria-label={t('next')}
                aria-disabled={index === pages.length - 1}
                onClick={() => go(index + 1)}
              >
                <ArrowRight size={21} aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
