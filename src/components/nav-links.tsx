'use client';

import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { Link, usePathname } from '@/i18n/navigation';

const sections = [
  ['inicio', 'home'],
  ['provas', 'cases'],
  ['arsenal', 'stack'],
  ['blog', 'blog'],
  ['contato', 'contact'],
] as const;

function useActiveSection() {
  const pathname = usePathname();
  const [active, setActive] = useState('inicio');

  useEffect(() => {
    if (pathname !== '/') return;
    const nodes = sections.map(([id]) => document.getElementById(id));
    function update() {
      const current = nodes
        .filter(
          (node) =>
            node &&
            node.getBoundingClientRect().top <= window.innerHeight * 0.35,
        )
        .at(-1);
      const end =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      setActive(end ? 'contato' : (current?.id ?? 'inicio'));
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pathname]);

  if (pathname.startsWith('/projetos/')) return 'provas';
  if (pathname.startsWith('/blog')) return 'blog';
  return pathname === '/' ? active : null;
}

export function NavLinks() {
  const t = useTranslations('nav');
  const current = useActiveSection();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <nav
      className="order-last max-md:ml-1 md:order-none md:mr-auto md:ml-[6%]"
      aria-label={t('menu')}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        type="button"
        ref={toggle}
        aria-label={t('menu')}
        aria-expanded={open}
        aria-controls="navigation"
        className="grid size-10 place-items-center md:hidden"
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
      <div
        id="navigation"
        className={`navigation ${open ? 'flex' : 'hidden'} md:flex`}
      >
        {sections.map(([id, key]) => (
          <Link
            key={id}
            href={id === 'blog' ? '/blog' : '/#' + id}
            onClick={() => setOpen(false)}
            aria-current={current === id ? 'location' : undefined}
            className="nav-link"
          >
            {t(key)}
          </Link>
        ))}
      </div>
    </nav>
  );
}
