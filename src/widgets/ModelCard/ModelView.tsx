// src/widgets/ModelCard/ModelView.tsx
// Вікно з 3D-моделлю: монтує сцену, коли вона на екрані, і знімає, коли зникла, — браузер тримає
// обмежену кількість WebGL-полотен, тож сторінка з багатьма моделями показує лише видимі.
'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import { InkIcon } from '@/widgets/Brand/InkIcon';
import type { DragState } from '@/widgets/Stage3D/Stage3D';
import styles from './ModelView.module.scss';

const ModelStage = dynamic(() => import('./ModelStage'), { ssr: false });

type Props = {
  sceneKey: string;
  label: string;
  /** Колір поля сцени */
  stage: string;
  spin?: 'full' | 'sway';
  night?: boolean;
  className?: string;
  /** Відстань камери: менше — модель більша */
  distance?: number;
  /** Куди веде клік по полю. Для клавіатури поруч має бути звичайне посилання */
  href?: string;
};

const CLICK = 6; // px: коротший рух — це клік, а не обертання моделі

export const ModelView = ({ sceneKey, label, stage, spin, night, className, distance, href }: Props) => {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const dragRef = useRef<DragState>({ held: false, angle: 0, velocity: 0 });
  const pointer = useRef({ id: -1, x0: 0, x: 0, t: 0 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (!e.isIntersecting) setReady(false);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onDown = (e: ReactPointerEvent) => {
    if (!e.isPrimary) return;
    pointer.current = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: performance.now() };
    dragRef.current.held = true;
    dragRef.current.velocity = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent) => {
    const p = pointer.current;
    if (e.pointerId !== p.id) return;
    const now = performance.now();
    const angle = (e.clientX - p.x) * 0.01;
    dragRef.current.angle += angle;
    if (now > p.t) dragRef.current.velocity += (angle / ((now - p.t) / 1000) - dragRef.current.velocity) * 0.5;
    p.x = e.clientX;
    p.t = now;
  };
  const onUp = (e: ReactPointerEvent) => {
    if (e.pointerId !== pointer.current.id) return;
    pointer.current.id = -1;
    dragRef.current.held = false;
    if (href && e.type === 'pointerup' && e.button === 0 && Math.abs(e.clientX - pointer.current.x0) < CLICK) router.push(href);
  };

  return (
    <div
      ref={box}
      className={`${styles.view} ${className ?? ''}`}
      style={{ '--stage': stage } as CSSProperties}
      data-link={Boolean(href)}
      role="img"
      aria-label={label}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}>
      {/* Доки сцена вантажиться, на полі стоїть малюнок, а не порожній колір */}
      {!ready && (sceneKey.startsWith('house/') ? <InkIcon name="hut" className={styles.waiting} /> : <BoarMark weight={9} className={styles.waiting} />)}
      {visible && (
        <ModelStage
          sceneKey={sceneKey}
          spin={spin}
          night={night}
          active={visible}
          dragRef={dragRef}
          distance={distance}
          onReady={() => setReady(true)}
        />
      )}
    </div>
  );
};
