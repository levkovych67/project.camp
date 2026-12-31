// src/widgets/Chrome/Footer.tsx
import Link from 'next/link';
import { FOOTER_NAV, SITE, SOCIALS } from '@/shared/site';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import { InkIcon } from '@/widgets/Brand/InkIcon';
import styles from './Chrome.module.scss';

export const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.footerGrid}>
      <div>
        <BoarMark className={styles.footerMark} weight={9} />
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
        <a href={`tel:${SITE.phone}`}>
          <InkIcon name="phone" />
          {SITE.phoneLabel}
        </a>
        {SOCIALS.map((s) => (
          <a key={s.name} href={s.href}>
            <InkIcon name={s.icon} />
            {s.name}
          </a>
        ))}
        <span>{SITE.hours}</span>
      </div>
    </div>
  </footer>
);
