// src/app/[page]/page.tsx
// Внутрішні інформаційні сторінки зі старого сайту. Тексти — shared/content/pages.ts, вигляд кожної — looks.ts.
// Кінцівка веде до вибору путівки, а на «Доступності» — до менеджера: ту сторінку читають, коли оплатити немає змоги.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PAGES, pageBySlug } from '@/shared/content/pages';
import { SITE } from '@/shared/site';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import { Doodle } from '@/widgets/Brand/Doodle';
import { LOOKS } from './looks';
import { Opening } from './Opening';
import { PhotoRows } from './PhotoRows';
import { Section } from './Sections';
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
  const look = LOOKS[page.slug];
  // Кроки бронювання й питання вже стоять на першому екрані
  const rest = look.opening === 'tiles' || look.opening === 'questions' ? page.blocks.slice(1) : page.blocks;
  return (
    <article className={styles.page}>
      <Opening page={page} look={look} />
      {rest.length > 0 && (
        <div className={styles.sections}>
          {rest.map((block, i) => (
            <Section key={block.heading ?? i} block={block} look={look.sections[block.heading ?? '']} phone={look.phone?.[block.heading ?? '']} photos={look.photos?.[block.heading ?? '']} />
          ))}
        </div>
      )}
      {look.last && (
        <div className={styles.last}>
          <PhotoRows photos={look.last} phone={look.phone?.last?.rows} />
        </div>
      )}
      <aside className={styles.end} data-field={look.end.field}>
        <p>{look.end.contact ? 'Напишіть нам' : 'Ну що, їде?'}</p>
        {look.end.contact ? <a href={SITE.telegram}>Відкрити Telegram</a> : <Link href="/#obraty">Обрати табір</Link>}
        {look.end.art === 'boar' ? (
          <BoarMark className={styles.endBoar} weight={9} painted sticker />
        ) : (
          <Doodle kind={look.end.art} className={styles.endArt} />
        )}
      </aside>
    </article>
  );
}
