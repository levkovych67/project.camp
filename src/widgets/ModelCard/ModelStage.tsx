// src/widgets/ModelCard/ModelStage.tsx
// Будь-яка 3D-сцена сайту за ключем: `house/<модель локації>` або `<цінність>/<варіант>`.
'use client';

import type { RefObject } from 'react';
import Stage3D from '@/widgets/Stage3D/Stage3D';
import type { DragState } from '@/widgets/Stage3D/Stage3D';
import { HOUSE_SCENES } from '@/widgets/models/houses';
import { VALUE_SCENES } from '@/widgets/models/values';

type Props = {
  sceneKey: string;
  spin?: 'full' | 'sway';
  night?: boolean;
  active: boolean;
  dragRef?: RefObject<DragState>;
  distance?: number;
  onReady?: () => void;
};

export default function ModelStage({ sceneKey, spin, night, active, dragRef, distance, onReady }: Props) {
  const Scene = sceneKey.startsWith('house/') ? HOUSE_SCENES[sceneKey.slice(6)] : VALUE_SCENES[sceneKey];
  if (!Scene) return null;
  return (
    <Stage3D sceneKey={sceneKey} spin={spin} night={night} active={active} dragRef={dragRef} distance={distance} onReady={onReady}>
      <Scene key={sceneKey} />
    </Stage3D>
  );
}
