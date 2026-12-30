// src/widgets/ValueHeroes/ValueHero.tsx
// Блок однієї цінності на головній — адаптація героя колекції YEDRIL (HeroBlock): зліва назва, формулювання
// цінності та кнопка «Обрати», справа 3D-сцена. Замість колекції товарів — добірка поїздок: локації, заїзди, ціна.
// У режимі вибору (picker, лише локально) сцену гортають свайпом між трьома варіантами моделі й закріплюють один.
'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { formatUAH, plural } from '@/entities/camp/logic';
import type { CampValue } from '@/entities/camp/types';
import type { DragState } from '@/widgets/Stage3D/Stage3D';
import type { ModelVariant } from '@/widgets/models/registry';
import styles from './ValueHeroes.module.scss';

const ValueStage = dynamic(() => import('./ValueStage'), { ssr: false });

export type ValueStats = { locations: number; shifts: number; fromPrice: number | null };

type Props = {
  value: CampValue;
  stats: ValueStats;
  variants: ModelVariant[];
  /** Ключ закріпленого варіанта моделі */
  chosen?: string;
  /** Режим вибору моделі: свайп між варіантами й кнопка «Залишити» */
  picker: boolean;
  titleTag?: 'h1' | 'h2';
};

const SWIPE = 48; // px до перемикання варіанта
const SENSITIVITY = 0.01; // рад на піксель у режимі обертання

export const ValueHero = ({ value, stats, variants, chosen, picker, titleTag = 'h2' }: Props) => {
  const TitleTag = titleTag;
  const startIndex = Math.max(0, variants.findIndex((v) => v.key === chosen));
  const [index, setIndex] = useState(startIndex);
  const [saved, setSaved] = useState(chosen);
  const [saving, setSaving] = useState<'idle' | 'busy' | 'error'>('idle');
  const [shift, setShift] = useState(0);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState>({ held: false, angle: 0, velocity: 0 });
  const pointer = useRef({ id: -1, x0: 0, x: 0, t: 0 });
  const variant = variants[index];

  // Сцена монтується, коли блок підходить до екрана, і рахує кадри лише поки його видно
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const mount = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    const run = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    mount.observe(el);
    run.observe(el);
    return () => {
      mount.disconnect();
      run.disconnect();
    };
  }, []);

  const go = (step: number) => {
    setIndex((i) => (i + step + variants.length) % variants.length);
    dragRef.current.angle = 0;
    dragRef.current.velocity = 0;
  };

  const onDown = (e: ReactPointerEvent) => {
    if (!e.isPrimary || (e.target as HTMLElement).closest('button')) return;
    pointer.current = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: performance.now() };
    dragRef.current.held = !picker;
    dragRef.current.velocity = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent) => {
    const p = pointer.current;
    if (e.pointerId !== p.id) return;
    if (picker) {
      setShift(e.clientX - p.x0);
      return;
    }
    const now = performance.now();
    const angle = (e.clientX - p.x) * SENSITIVITY;
    dragRef.current.angle += angle;
    if (now > p.t) dragRef.current.velocity += (angle / ((now - p.t) / 1000) - dragRef.current.velocity) * 0.5;
    p.x = e.clientX;
    p.t = now;
  };
  const onUp = (e: ReactPointerEvent) => {
    const p = pointer.current;
    if (e.pointerId !== p.id) return;
    p.id = -1;
    dragRef.current.held = false;
    if (picker) {
      const dx = e.clientX - p.x0;
      if (Math.abs(dx) > SWIPE) go(dx < 0 ? 1 : -1);
      setShift(0);
    }
  };

  const keep = async () => {
    setSaving('busy');
    try {
      const res = await fetch('/api/dev/model-choice', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ value: value.slug, variant: variant.key }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSaved(variant.key);
      setSaving('idle');
    } catch {
      setSaving('error');
    }
  };

  const facts = [
    `${stats.locations} ${plural(stats.locations, ['локація', 'локації', 'локацій'])}`,
    `${stats.shifts} ${plural(stats.shifts, ['заїзд', 'заїзди', 'заїздів'])}`,
    ...(stats.fromPrice ? [`від ${formatUAH(stats.fromPrice)}`] : []),
  ];

  return (
    <section
      id={value.slug}
      className={styles.hero}
      style={{ '--stage': value.stage, '--stage-ink': value.ink } as CSSProperties}>
      <div className={styles.text}>
        <TitleTag className={styles.title}>{value.title}</TitleTag>
        <p className={styles.quote}>{value.quote}</p>
        <p className={styles.pitch}>{value.pitch}</p>
        <ul className={styles.facts}>
          {facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <div className={styles.actions}>
          <Link className={styles.choose} href={`/obraty/${value.slug}`}>
            Обрати
          </Link>
        </div>
      </div>

      <div className={styles.visual}>
        <div
          ref={stage}
          className={styles.stage}
          data-picker={picker}
          data-dragging={shift !== 0}
          role={picker ? 'group' : 'img'}
          aria-label={`3D-модель «${variant.title}» для цінності «${value.title}»`}
          tabIndex={picker ? 0 : undefined}
          onKeyDown={(e) => {
            if (!picker) return;
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
          }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}>
          <div className={styles.canvas} style={{ transform: `translateX(${shift * 0.6}px)` }}>
            {near && (
              <ValueStage
                value={value.slug}
                variant={variant.key}
                spin={variant.spin}
                night={value.slug === 'dukhovnist'}
                active={visible}
                dragRef={dragRef}
              />
            )}
          </div>
          {picker && (
            <>
              <button type="button" className={styles.arrow} data-side="prev" onClick={() => go(-1)} aria-label="Попередній варіант">
                ‹
              </button>
              <button type="button" className={styles.arrow} data-side="next" onClick={() => go(1)} aria-label="Наступний варіант">
                ›
              </button>
              <div className={styles.dots} aria-hidden="true">
                {variants.map((v, i) => (
                  <span key={v.key} data-active={i === index} data-saved={v.key === saved} />
                ))}
              </div>
            </>
          )}
        </div>

        {picker && (
          <div className={styles.picker}>
            <p className={styles.pickerTitle}>
              Варіант {index + 1} з {variants.length}: {variant.title}
            </p>
            <p className={styles.pickerIdea}>{variant.idea}</p>
            <div className={styles.pickerRow}>
              <button type="button" className={styles.keep} onClick={keep} disabled={saving === 'busy' || saved === variant.key}>
                {saved === variant.key ? 'Цей варіант залишено' : 'Залишити цей варіант'}
              </button>
              <span className={styles.pickerHint} role="status">
                {saving === 'error'
                  ? 'Не вдалося зберегти вибір. Перевірте, що сайт запущено локально.'
                  : 'Гортайте модель свайпом або стрілками. Цю панель видно лише локально.'}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
