// src/widgets/Chrome/Header.tsx
// Липка шапка: назва табору, розділи старого сайту, кнопка до вибору путівки. На телефоні розділи — у меню.
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MORE_NAV, NAV, SITE } from '@/shared/site';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import styles from './Chrome.module.scss';

/** Риски кнопки меню проведені двічі, як літери Lettering: широко чорнилом і вужче кольором */
const STROKES = [
  { d: 'M8 12 39 9', color: 'var(--color-accent)' },
  { d: 'M7 23 40 25', color: 'var(--color-marker-yellow)' },
  { d: 'M9 39 38 37', color: 'var(--color-marker-blue)' },
];

export const Header = () => {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  const burger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  /** Закрити без переходу: фокус повертається на кнопку, інакше він зникає разом із меню */
  const dismiss = useCallback(() => {
    setOpen(false);
    burger.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss();
    // На широкому екрані меню стає рядком: відкритий стан там замкнув би прокрутку
    const wide = window.matchMedia('(min-width: 981px)');
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open, dismiss]);

  // Кнопка «назад» міняє сторінку без натиску на пункт меню
  useEffect(() => setOpen(false), [path]);

  const current = (href: string) =>
    path === href || path.startsWith(`${href}/`) || (href === '/#obraty' && path.startsWith('/obraty/'));

  return (
    <header
      ref={header}
      className={styles.header}
      onBlur={(e) => {
        // Tab вивів фокус із шапки на сторінку, що лежить під меню
        if (open && e.relatedTarget && !header.current?.contains(e.relatedTarget)) setOpen(false);
      }}>
      <div className={styles.shade} data-open={open} onClick={dismiss} />
      <div className={styles.headerRow}>
        <Link href="/" className={styles.brand} onClick={() => setOpen(false)}>
          <BoarMark className={styles.brandMark} weight={14} />
          {SITE.name}
        </Link>
        <button
          ref={burger}
          type="button"
          className={styles.burger}
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? 'Закрити меню' : 'Відкрити меню'}
          onClick={() => setOpen((v) => !v)}>
          <svg viewBox="0 0 48 48" fill="none" strokeLinecap="square" strokeLinejoin="round" aria-hidden="true">
            {STROKES.map(({ d, color }) => (
              <g key={d}>
                <path d={d} stroke="var(--color-text)" strokeWidth={10} />
                <path d={d} stroke={color} strokeWidth={5.5} />
              </g>
            ))}
          </svg>
        </button>
        <nav id="site-nav" className={styles.nav} data-open={open} aria-label="Розділи сайту">
          {NAV.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              style={{ '--i': i } as CSSProperties}
              aria-current={current(item.href) ? (path === item.href ? 'page' : 'true') : undefined}
              onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <div className={styles.more}>
            <BoarMark className={styles.moreBoar} weight={9} painted />
            {MORE_NAV.map((item) => (
              <Link key={item.href} href={item.href} aria-current={current(item.href) ? 'page' : undefined} onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
};
