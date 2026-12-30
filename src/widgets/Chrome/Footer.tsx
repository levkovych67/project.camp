// src/widgets/Chrome/Footer.tsx
import Link from 'next/link';
import { FOOTER_NAV, SITE } from '@/shared/site';
import styles from './Chrome.module.scss';

export const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.footerGrid}>
      <div>
        <p className={styles.footerBrand}>{SITE.name}</p>
        <p className={styles.footerNote}>Дитячий табір у Карпатах для дітей 9–18 років. Працюємо з 2023 року в усі сезони.</p>
      </div>
      <nav className={styles.footerNav} aria-label="Усі розділи">
        {FOOTER_NAV.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className={styles.footerContacts}>
        <a href={`tel:${SITE.phone}`}>{SITE.phoneLabel}</a>
        <a href={SITE.telegram}>Telegram</a>
        <a href={SITE.instagram}>Instagram</a>
        <a href={SITE.tiktok}>TikTok</a>
        <span>{SITE.hours}</span>
      </div>
    </div>
  </footer>
);
