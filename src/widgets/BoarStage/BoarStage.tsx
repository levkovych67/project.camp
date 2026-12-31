// src/widgets/BoarStage/BoarStage.tsx
// Обгортка 3D-вепра: three.js вантажиться лише в браузері. Доки сцени немає (або WebGL недоступний), на місці
// стоїть пласке лого.
'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { BoarMark } from '@/widgets/Brand/BoarMark';
import { SceneBoundary } from '@/widgets/Stage3D/SceneBoundary';
import styles from './BoarStage.module.scss';

const Boar3D = dynamic(() => import('./Boar3D'), { ssr: false });

export const BoarStage = ({ className }: { className?: string }) => {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setStill(query.matches);
    sync();
    query.addEventListener('change', sync);
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (box.current) seen.observe(box.current);
    return () => {
      query.removeEventListener('change', sync);
      seen.disconnect();
    };
  }, []);

  return (
    <div ref={box} className={`${styles.stage} ${className ?? ''}`} role="img" aria-label="Вепр, знак табору">
      {!ready && <BoarMark className={styles.flat} weight={8} painted />}
      {still !== null && (
        <SceneBoundary>
          <Boar3D key={String(still)} active={visible} still={still} onReady={() => setReady(true)} />
        </SceneBoundary>
      )}
    </div>
  );
};
