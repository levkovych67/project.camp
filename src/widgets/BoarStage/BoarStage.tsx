// src/widgets/BoarStage/BoarStage.tsx
// Обгортка 3D-вепра: three.js вантажиться лише в браузері. Якщо WebGL недоступний або сцена довго не
// приходить, на її місці стоїть пласке лого.
'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import { SceneBoundary } from '@/widgets/Stage3D/SceneBoundary';
import { useStill } from '@/widgets/Stage3D/useStill';
import styles from './BoarStage.module.scss';

const Boar3D = dynamic(() => import('./Boar3D'), { ssr: false });

export const BoarStage = ({ className }: { className?: string }) => {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const drawn = useRef(false);
  const flat = useRef<HTMLDivElement>(null);
  const still = useStill();

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  const onReady = () => {
    drawn.current = flat.current !== null && getComputedStyle(flat.current).opacity === '1';
    setReady(true);
  };

  return (
    <div ref={box} className={`${styles.stage} ${className ?? ''}`} role="img" aria-label="Вепр, знак табору">
      {!ready && (
        <div ref={flat} className={styles.waiting}>
          <BoarMark className={styles.flat} weight={8} painted />
        </div>
      )}
      <SceneBoundary fallback={<BoarMark className={styles.flat} weight={8} painted />}>
        <Boar3D key={String(still)} active={visible} still={still} drawn={drawn} onReady={onReady} />
      </SceneBoundary>
    </div>
  );
};
