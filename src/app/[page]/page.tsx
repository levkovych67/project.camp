// src/app/[page]/page.tsx
// Внутрішні інформаційні сторінки зі старого сайту. Тексти — shared/content/pages.ts; з кожної сторінки є
// перехід до вибору путівки.
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PAGE_PHOTOS } from '@/shared/brand/photos';
import { PAGES, pageBySlug } from '@/shared/content/pages';
import styles from './content.module.scss';

export const dynamicParams = false;
export const generateStaticParams = () => PAGES.map((p) => ({ page: p.slug }));

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageBySlug((await params).page);
  return page ? { title: page.title, description: page.lead } : {};
}

export default async function ContentRoute({ params }: Props) {
  const page = pageBySlug((await params).page);
  if (!page) notFound();
  const photo = PAGE_PHOTOS[page.slug];
  return (
    <article className={styles.page}>
      <h1 className={styles.title}>{page.title}</h1>
      <p className={styles.lead}>{page.lead}</p>
      {photo && <Image className={styles.photo} src={photo.src} alt={photo.alt} placeholder="blur" preload unoptimized />}
      {page.blocks.map((block, i) => (
        <section key={block.heading ?? i} className={styles.block}>
          {block.heading && <h2>{block.heading}</h2>}
          <div className={styles.body}>
            {block.text?.map((t) => <p key={t}>{t}</p>)}
            {block.list && (
              <ul>
                {block.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {block.pairs && (
              <dl>
                {block.pairs.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            )}
            {block.steps && (
              <ol>
                {block.steps.map(([name, text]) => (
                  <li key={name}>
                    <strong>{name}</strong>
                    <span>{text}</span>
                  </li>
                ))}
              </ol>
            )}
            {block.qa?.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
      <aside className={styles.cta}>
        <p>Ну що, їде?</p>
        <Link href="/#obraty">Обрати табір</Link>
      </aside>
    </article>
  );
}
