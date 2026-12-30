// src/widgets/ValueHeroes/ValueStage.tsx
// 3D-сцена цінності. Окремий файл, щоб three.js вантажився лише в браузері й лише коли блок близько до екрана.
'use client';

import type { RefObject } from 'react';
import Stage3D from '@/widgets/Stage3D/Stage3D';
import type { DragState } from '@/widgets/Stage3D/Stage3D';
import { VALUE_SCENES } from '@/widgets/models/values';

type Props = {
  value: string;
  variant: string;
  spin?: 'full' | 'sway';
  night?: boolean;
  active: boolean;
  dragRef?: RefObject<DragState>;
};

export default function ValueStage({ value, variant, spin, night, active, dragRef }: Props) {
  const sceneKey = `${value}/${variant}`;
  const Scene = VALUE_SCENES[sceneKey];
  if (!Scene) return null;
  return (
    <Stage3D sceneKey={sceneKey} spin={spin} night={night} active={active} dragRef={dragRef}>
      <Scene key={sceneKey} />
    </Stage3D>
  );
}
