// src/widgets/Chrome/Header.tsx
// Липка шапка: назва табору, розділи старого сайту, кнопка до вибору путівки. На телефоні розділи — у меню.
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { NAV, SITE } from '@/shared/site';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import styles from './Chrome.module.scss';

export const Header = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className={styles.header}>
      <div className={styles.headerRow}>
        <Link href="/" className={styles.brand} onClick={() => setOpen(false)}>
          <BoarMark className={styles.brandMark} weight={14} />
          {SITE.name}
        </Link>
        <nav className={styles.nav} data-open={open} aria-label="Розділи сайту">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className={styles.burger}
          aria-expanded={open}
          aria-label={open ? 'Закрити меню' : 'Відкрити меню'}
          onClick={() => setOpen((v) => !v)}>
          <span />
          <span />
        </button>
      </div>
    </header>
  );
};
