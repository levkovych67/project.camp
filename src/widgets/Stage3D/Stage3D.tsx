// src/widgets/Stage3D/Stage3D.tsx
// Сцена для однієї 3D-моделі: полотно, світло, камера й «вертушка», що повільно крутить модель.
// Принцип узято з YEDRIL (HeroVisual): модель живе сама, а рука може її докрутити — інерція згасає у власний оберт.
'use client';

import { useLayoutEffect, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { SceneBoundary } from './SceneBoundary';
import { inkOutline } from './ink';

export type DragState = { held: boolean; angle: number; velocity: number };

type Props = {
  children: ReactNode;
  /** Зміна ключа запускає появу нової моделі */
  sceneKey: string;
  spin?: 'full' | 'sway';
  /** false — кадри не рахуються: блок поза екраном */
  active?: boolean;
  /** Нічне світло для темних сцен */
  night?: boolean;
  dragRef?: RefObject<DragState>;
  /** Камера ближче для дрібних сцен (будиночки в картках) */
  distance?: number;
};

const SPIN = 0.35; // рад/с
const START = 0.6;
const INK_WIDTH = 0.022; // товщина контуру в метрах сцени

function Turntable({ children, sceneKey, spin = 'full', dragRef }: Pick<Props, 'children' | 'sceneKey' | 'spin' | 'dragRef'>) {
  const group = useRef<Group>(null);
  const state = useRef({ angle: START, key: '', born: 0 });
  useLayoutEffect(() => (group.current ? inkOutline(group.current, INK_WIDTH) : undefined), [sceneKey]);
  useFrame(({ clock }, delta) => {
    const table = group.current;
    if (!table) return;
    const s = state.current;
    const t = clock.elapsedTime;
    if (s.key !== sceneKey) {
      s.key = sceneKey;
      s.born = t;
      s.angle = START;
    }
    const dt = Math.min(delta, 1 / 30);
    const drag = dragRef?.current;
    if (drag && !drag.held) {
      drag.angle += drag.velocity * dt;
      drag.velocity *= Math.pow(0.05, dt); // інерція руки згасає приблизно за секунду
      if (spin === 'sway') drag.angle *= Math.pow(0.1, dt); // обличчям до глядача повертається сама
    }
    const extra = drag?.angle ?? 0;
    if (spin === 'sway') {
      table.rotation.y = Math.sin(t * 0.6) * 0.5 + Math.max(-1.2, Math.min(1.2, extra));
    } else {
      if (!drag?.held) s.angle += SPIN * dt;
      table.rotation.y = s.angle + extra;
    }
    const k = Math.min(1, (t - s.born) / 0.45);
    table.scale.setScalar(0.82 + 0.18 * (1 - Math.pow(1 - k, 3)));
  });
  return <group ref={group}>{children}</group>;
}

export default function Stage3D({ children, sceneKey, spin, active = true, night = false, dragRef, distance = 8.6 }: Props) {
  // Ближча камера (будиночки) дивиться нижче: у них немає високого неба над островом
  const look = distance < 8 ? 0.35 : 0.85;
  return (
    <SceneBoundary>
      <Canvas
        flat
        dpr={[1, 1.75]}
        frameloop={active ? 'always' : 'never'}
        gl={{ antialias: true, alpha: true }}
        camera={{ fov: 30, position: [0, look + distance * 0.24, distance] }}
        onCreated={({ camera }) => camera.lookAt(0, look, 0)}
        style={{ width: '100%', height: '100%' }}>
        <hemisphereLight args={night ? ['#DDE1FF', '#4A4B80', 1.25] : ['#FFFFFF', '#C9D3B8', 1.15]} />
        <directionalLight position={[4, 6, 5]} intensity={night ? 0.9 : 1.9} color={night ? '#C9D2FF' : '#FFFFFF'} />
        <directionalLight position={[-5, 3, -4]} intensity={night ? 0.3 : 0.6} />
        <Turntable sceneKey={sceneKey} spin={spin} dragRef={dragRef}>
          {children}
        </Turntable>
      </Canvas>
    </SceneBoundary>
  );
}
