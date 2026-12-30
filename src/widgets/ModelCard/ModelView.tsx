// src/widgets/ModelCard/ModelView.tsx
// Вікно з 3D-моделлю: монтує сцену, коли вона на екрані, і знімає, коли зникла, — браузер тримає
// обмежену кількість WebGL-полотен, тож сторінка з багатьма моделями показує лише видимі.
'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import dynamic from 'next/dynamic';
import type { DragState } from '@/widgets/Stage3D/Stage3D';
import styles from './ModelView.module.scss';

const ModelStage = dynamic(() => import('./ModelStage'), { ssr: false });

type Props = {
  sceneKey: string;
  label: string;
  /** Колір поля сцени */
  stage?: string;
  spin?: 'full' | 'sway';
  night?: boolean;
  className?: string;
  /** Відстань камери: менше — модель більша */
  distance?: number;
};

export const ModelView = ({ sceneKey, label, stage = '#CFE6C8', spin, night, className, distance }: Props) => {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const dragRef = useRef<DragState>({ held: false, angle: 0, velocity: 0 });
  const pointer = useRef({ id: -1, x: 0, t: 0 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '120px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onDown = (e: ReactPointerEvent) => {
    if (!e.isPrimary) return;
    pointer.current = { id: e.pointerId, x: e.clientX, t: performance.now() };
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
  };

  return (
    <div
      ref={box}
      className={`${styles.view} ${className ?? ''}`}
      style={{ '--stage': stage } as CSSProperties}
      role="img"
      aria-label={label}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}>
      {visible && (
        <ModelStage sceneKey={sceneKey} spin={spin} night={night} active={visible} dragRef={dragRef} distance={distance} />
      )}
    </div>
  );
};
