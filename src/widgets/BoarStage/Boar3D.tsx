// src/widgets/BoarStage/Boar3D.tsx
// 3D-вепр: ті самі штрихи лого, але в об'ємі. Чорнильні трубки лежать на витягнутих формах голови, рила та
// іклів, тому спереду видно точне лого, а під час повороту — справжню морду.
'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, DoubleSide, ExtrudeGeometry, Shape, TubeGeometry, Vector3 } from 'three';
import type { Group, Mesh } from 'three';
import { BOAR, BOAR_SILHOUETTE, SNOUT_SHAPE, TUSK_LEFT, TUSK_RIGHT } from '@/shared/brand/boar';
import type { InkPoint } from '@/shared/brand/boar';

const INK = '#151213';
const PINK = '#E6398B';
const PINK_SNOUT = '#FF7DB5';
const TUSK = '#FFF4D9';
const PINK_SIDE = '#A81C5E';
const TUSK_SIDE = '#D9BE8F';

const UNIT = 100;
const sx = (x: number) => (x - 126) / UNIT;
const sy = (y: number) => (194 - y) / UNIT;

const HEAD_BACK = -0.32;
const SNOUT_Z = 0.55;
const TUSK_Z = 0.34;
const LINE = 0.042;
const EARS_FROM = 89; // вище цієї лінії оригіналу починаються вуха: вони відхилені назад
const earLean = (y: number) => (y < EARS_FROM ? ((y - EARS_FROM) / UNIT) * 0.35 : 0);

type StrokeName = keyof typeof BOAR;
const depthOf = (name: StrokeName, [x, y]: InkPoint): number => {
  if (name === 'ears' || name === 'earLeft' || name === 'earRight' || name === 'earRightLine') return earLean(y) + 0.03;
  if (name === 'nostrilLeft' || name === 'nostrilLeftLine' || name === 'nostrilRight' || name === 'snoutSide') return SNOUT_Z + 0.03;
  // Штрих рила починається складкою ікла праворуч і далі обводить п'ятак
  if (name === 'snout') return x > 151 && y > 262 ? TUSK_Z + 0.03 : SNOUT_Z + 0.03;
  if (name.startsWith('tusk')) return TUSK_Z + 0.03;
  return 0.03;
};

const shapeOf = (points: readonly InkPoint[]) => {
  const shape = new Shape();
  points.forEach(([x, y], i) => (i ? shape.lineTo(sx(x), sy(y)) : shape.moveTo(sx(x), sy(y))));
  shape.closePath();
  return shape;
};

/** Форма, витягнута від back до front; вершини вух відхиляються разом зі своїми штрихами */
const slab = (points: readonly InkPoint[], back: number, front: number) => {
  const geometry = new ExtrudeGeometry(shapeOf(points), { depth: front - back, bevelEnabled: false });
  geometry.translate(0, 0, back);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + earLean(194 - pos.getY(i) * UNIT));
  geometry.computeVertexNormals();
  return geometry;
};

type Line = { geometry: TubeGeometry; ends: Vector3[]; total: number };

const buildLines = (): Line[] =>
  (Object.keys(BOAR) as StrokeName[]).map((name) => {
    const points = BOAR[name].map((p) => new Vector3(sx(p[0]), sy(p[1]), depthOf(name, p as InkPoint)));
    const curve = new CatmullRomCurve3(points, false, 'centripetal');
    const geometry = new TubeGeometry(curve, Math.max(8, points.length * 4), LINE, 6, false);
    return { geometry, ends: [points[0], points[points.length - 1]], total: geometry.index?.count ?? 0 };
  });

/** Чорнило по задньому краю голови: без нього бік під час повороту лишається без контуру */
const buildRim = () => {
  const points = BOAR_SILHOUETTE.map(([x, y]) => new Vector3(sx(x), sy(y), HEAD_BACK + earLean(y)));
  return new TubeGeometry(new CatmullRomCurve3(points, true, 'centripetal'), points.length * 3, LINE, 6, true);
};

const DRAW = 1.2; // с, як токен motion.draw

/** Лице форми світле, боки темні: на малюнку так показують товщину */
const Slab = ({ geometry, face, side }: { geometry: ExtrudeGeometry; face: string; side: string }) => (
  <mesh geometry={geometry}>
    <meshBasicMaterial attach="material-0" color={face} side={DoubleSide} />
    <meshBasicMaterial attach="material-1" color={side} side={DoubleSide} />
  </mesh>
);

type BoarProps = { still: boolean; /** Пласке лого вже було на екрані: домальовувати нічого */ drawn: RefObject<boolean> };

function Boar({ still, drawn }: BoarProps) {
  const head = useRef<Group>(null);
  const ink = useRef<Group>(null);
  const fills = useRef<Group>(null);
  const look = useRef({ x: 0, y: 0 });
  const born = useRef<number | null>(null);
  const parts = useMemo(
    () => ({
      lines: buildLines(),
      rim: buildRim(),
      face: slab(BOAR_SILHOUETTE, HEAD_BACK, 0),
      snout: slab(SNOUT_SHAPE, 0, SNOUT_Z),
      tuskLeft: slab(TUSK_LEFT, 0.02, TUSK_Z),
      tuskRight: slab(TUSK_RIGHT, 0.02, TUSK_Z),
    }),
    []
  );
  useEffect(
    () => () => {
      parts.lines.forEach((l) => l.geometry.dispose());
      [parts.rim, parts.face, parts.snout, parts.tuskLeft, parts.tuskRight].forEach((g) => g.dispose());
    },
    [parts]
  );

  // Морда дивиться на вказівник по всій сторінці, а не лише над полотном
  useEffect(() => {
    if (still) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      look.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      look.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [still]);

  useFrame(({ clock }, delta) => {
    const group = head.current;
    if (!group) return;
    if (still) {
      group.rotation.set(0.04, -0.3, 0);
      return;
    }
    const t = clock.elapsedTime;
    born.current ??= drawn.current ? t - DRAW * 2 : t;
    const age = t - born.current;
    // Лінії домальовуються одна за одною, далі проступає колір
    ink.current?.children.forEach((child, i) => {
      const line = parts.lines[i];
      const start = (i / parts.lines.length) * DRAW * 0.6;
      const k = 1 - Math.pow(1 - Math.min(1, Math.max(0, (age - start) / (DRAW * 0.4))), 3);
      const [tube, first, last] = child.children as Mesh[];
      tube.geometry.setDrawRange(0, Math.floor((line.total * k) / 36) * 36);
      first.visible = k > 0;
      last.visible = k === 1;
    });
    if (fills.current) {
      const k = Math.min(1, Math.max(0, (age - DRAW * 0.75) / 0.5));
      fills.current.visible = k > 0;
      fills.current.scale.z = Math.max(0.001, 1 - Math.pow(1 - k, 3));
    }
    const ease = 1 - Math.pow(0.02, Math.min(delta, 1 / 30));
    // Далі ±0.55 рад лого вже не впізнати, тому поворот обмежений
    const yaw = Math.max(-0.55, Math.min(0.55, -0.12 + look.current.x * 0.4 + Math.sin(t * 0.7) * 0.16));
    const pitch = look.current.y * 0.22 + Math.sin(t * 0.9) * 0.04;
    group.rotation.y += (yaw - group.rotation.y) * ease;
    group.rotation.x += (pitch - group.rotation.x) * ease;
    group.rotation.z = Math.sin(t * 1.1) * 0.03;
  });

  return (
    <group ref={head}>
      <group ref={fills}>
        <mesh geometry={parts.rim}>
          <meshBasicMaterial color={INK} />
        </mesh>
        <Slab geometry={parts.face} face={PINK} side={PINK_SIDE} />
        <Slab geometry={parts.snout} face={PINK_SNOUT} side={PINK_SIDE} />
        <Slab geometry={parts.tuskLeft} face={TUSK} side={TUSK_SIDE} />
        <Slab geometry={parts.tuskRight} face={TUSK} side={TUSK_SIDE} />
      </group>
      <group ref={ink}>
        {parts.lines.map(({ geometry, ends }, i) => (
          <group key={i}>
            <mesh geometry={geometry}>
              <meshBasicMaterial color={INK} />
            </mesh>
            {ends.map((end, j) => (
              <mesh key={j} position={end}>
                <sphereGeometry args={[LINE, 8, 6]} />
                <meshBasicMaterial color={INK} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

type Props = { active: boolean; still: boolean; drawn: RefObject<boolean>; onReady: () => void };

export default function Boar3D({ active, still, drawn, onReady }: Props) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={still ? 'demand' : active ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 28, position: [0, 0, 9.4] }}
      onCreated={onReady}
      style={{ width: '100%', height: '100%' }}>
      <Boar still={still} drawn={drawn} />
    </Canvas>
  );
}
