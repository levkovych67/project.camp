// src/widgets/models/kit.tsx
// Конструктор низькополігональних 3D-моделей: усі сцени сайту зібрані з цих цеглинок кодом (three.js через
// @react-three/fiber), без завантаження .glb — сторінка не чекає на файли моделей, а кожна сцена важить кілька
// кілобайтів. Одиниця — умовний метр; модель стоїть на «острові» радіусом ~1.55, верх острова на y = 0.
'use client';

import { useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, DoubleSide, Float32BufferAttribute, FrontSide } from 'three';
import type { Group, Mesh, MeshStandardMaterial } from 'three';

export type V3 = [number, number, number];

type MatProps = {
  /** колір */
  c: string;
  /** світіння та його сила */
  e?: string;
  ei?: number;
  /** прозорість 0..1 */
  o?: number;
  rough?: number;
  metal?: number;
  /** обидва боки (тканина, папір) */
  side2?: boolean;
  /** згладжені нормалі для круглих тіл; типово — грані */
  smooth?: boolean;
};

export const Mat = ({ c, e, ei = 1, o, rough = 0.85, metal = 0, side2, smooth }: MatProps) => (
  <meshStandardMaterial
    color={c}
    flatShading={!smooth}
    roughness={rough}
    metalness={metal}
    emissive={e ?? '#000000'}
    emissiveIntensity={e ? ei : 0}
    transparent={o !== undefined}
    opacity={o ?? 1}
    depthWrite={o === undefined}
    side={side2 ? DoubleSide : FrontSide}
  />
);

type Place = { p?: V3; r?: V3; s?: V3 | number };
const place = ({ p, r, s }: Place) => ({
  ...(p && { position: p }),
  ...(r && { rotation: r }),
  ...(s !== undefined && { scale: s }),
});
const split = <T extends Place & MatProps>(props: T) => {
  const { p, r, s, c, e, ei, o, rough, metal, side2, smooth, ...rest } = props;
  return { at: place({ p, r, s }), mat: { c, e, ei, o, rough, metal, side2, smooth }, rest };
};

type Shape<A> = Place & MatProps & { a: A };

export const Box = (props: Shape<V3>) => {
  const { at, mat, rest } = split(props);
  return (
    <mesh {...at}>
      <boxGeometry args={rest.a} />
      <Mat {...mat} />
    </mesh>
  );
};

/** a: [радіус верху, радіус низу, висота, сегменти, відкритий] */
export const Cyl = (props: Shape<[number, number, number, number?, boolean?]>) => {
  const { at, mat, rest } = split(props);
  const [top, bottom, height, seg = 8, open = false] = rest.a;
  return (
    <mesh {...at}>
      <cylinderGeometry args={[top, bottom, height, seg, 1, open]} />
      <Mat {...mat} />
    </mesh>
  );
};

/** a: [радіус, висота, сегменти]; вершина дивиться вгору */
export const Cone = (props: Shape<[number, number, number?]>) => {
  const { at, mat, rest } = split(props);
  const [radius, height, seg = 6] = rest.a;
  return (
    <mesh {...at}>
      <coneGeometry args={[radius, height, seg]} />
      <Mat {...mat} />
    </mesh>
  );
};

/** Куля з граней. a: [радіус, деталізація] */
export const Ball = (props: Shape<[number, number?]>) => {
  const { at, mat, rest } = split(props);
  return (
    <mesh {...at}>
      <icosahedronGeometry args={[rest.a[0], rest.a[1] ?? 1]} />
      <Mat {...mat} />
    </mesh>
  );
};

/** Камінь. a: [радіус] */
export const Rock = (props: Shape<[number]>) => {
  const { at, mat, rest } = split(props);
  return (
    <mesh {...at}>
      <dodecahedronGeometry args={[rest.a[0], 0]} />
      <Mat {...mat} />
    </mesh>
  );
};

/** a: [радіус, товщина, сегменти перерізу, сегменти кола, дуга] */
export const Torus = (props: Shape<[number, number, number?, number?, number?]>) => {
  const { at, mat, rest } = split(props);
  const [radius, tube, radial = 6, tubular = 16, arc = Math.PI * 2] = rest.a;
  return (
    <mesh {...at}>
      <torusGeometry args={[radius, tube, radial, tubular, arc]} />
      <Mat {...mat} />
    </mesh>
  );
};

/** Геометрія з трикутників: кожні три точки — одна грань */
export const trianglesGeometry = (points: V3[]): BufferGeometry => {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
  geometry.computeVertexNormals();
  return geometry;
};

/** Довільна фігура з трикутників (папір, тканина) */
export const Tris = ({ points, ...props }: Place & MatProps & { points: V3[] }) => {
  const { at, mat } = split(props);
  const geometry = useMemo(() => trianglesGeometry(points), [points]);
  return (
    <mesh {...at} geometry={geometry}>
      <Mat {...mat} side2 />
    </mesh>
  );
};

/**
 * Дах: основа w×d на y = 0, гребінь довжиною ridge уздовж X на висоті h.
 * ridge = w — двосхилий (щипці на ±X), 0 < ridge < w — чотирисхилий гуцульський, ridge = 0 — шатро.
 */
export const roofGeometry = (w: number, d: number, h: number, ridge: number): BufferGeometry => {
  const A: V3 = [-w / 2, 0, -d / 2];
  const B: V3 = [w / 2, 0, -d / 2];
  const C: V3 = [w / 2, 0, d / 2];
  const D: V3 = [-w / 2, 0, d / 2];
  const L: V3 = [-ridge / 2, h, 0];
  const R: V3 = [ridge / 2, h, 0];
  return trianglesGeometry([D, C, R, D, R, L, B, A, L, B, L, R, A, D, L, C, B, R, A, B, C, A, C, D]);
};

/** a: [ширина X, глибина Z, висота, довжина гребеня] */
export const Roof = (props: Shape<[number, number, number, number]>) => {
  const { at, mat, rest } = split(props);
  const [w, d, h, ridge] = rest.a;
  const geometry = useMemo(() => roofGeometry(w, d, h, ridge), [w, d, h, ridge]);
  return (
    <mesh {...at} geometry={geometry}>
      <Mat {...mat} side2 />
    </mesh>
  );
};

/** Острів-підставка: трава зверху, ґрунт знизу */
export const Island = ({ c = '#7DBE5F', soil = '#8A6A4A', r = 1.55 }: { c?: string; soil?: string; r?: number }) => (
  <group>
    <Cyl a={[r, r, 0.14, 22]} p={[0, -0.07, 0]} c={c} />
    <Cyl a={[r, r * 0.35, 0.8, 9]} p={[0, -0.54, 0]} c={soil} />
  </group>
);

export const Spruce = ({ p = [0, 0, 0], s = 1, c = '#2F6B3F' }: { p?: V3; s?: number; c?: string }) => (
  <group position={p} scale={s}>
    <Cyl a={[0.04, 0.05, 0.2, 5]} p={[0, 0.1, 0]} c="#6B4A2E" />
    <Cone a={[0.26, 0.4, 6]} p={[0, 0.36, 0]} c={c} />
    <Cone a={[0.2, 0.36, 6]} p={[0, 0.6, 0]} c={c} />
    <Cone a={[0.13, 0.3, 6]} p={[0, 0.82, 0]} c={c} />
  </group>
);

/** Гора з основою на y = 0 і сніговою шапкою */
export const Peak = ({
  p = [0, 0, 0],
  r,
  h,
  c = '#6F7F8C',
  snow = '#FFFFFF',
  seg = 6,
  ry = 0,
}: {
  p?: V3;
  r: number;
  h: number;
  c?: string;
  snow?: string | false;
  seg?: number;
  ry?: number;
}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cone a={[r, h, seg]} p={[0, h / 2, 0]} c={c} />
    {snow && <Cone a={[r * 0.4, h * 0.385, seg]} p={[0, h * 0.815, 0]} c={snow} />}
  </group>
);

/** Людина табору: куртка, голова, за бажанням шапка */
export const Kid = ({
  p = [0, 0, 0],
  s = 1,
  c = '#E4572E',
  hat,
}: {
  p?: V3;
  s?: number;
  c?: string;
  hat?: string;
}) => (
  <group position={p} scale={s}>
    <Cyl a={[0.06, 0.085, 0.24, 6]} p={[0, 0.12, 0]} c={c} />
    <Ball a={[0.075, 1]} p={[0, 0.31, 0]} c="#F2C9A0" />
    {hat && <Cone a={[0.085, 0.1, 6]} p={[0, 0.41, 0]} c={hat} />}
  </group>
);

/** Рожевий веприк, знак табору: стоїть мордою до +Z */
export const Piglet = ({ p = [0, 0, 0], s = 1, ry = 0 }: { p?: V3; s?: number; ry?: number }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    {[[-0.07, 0.1], [0.07, 0.1], [-0.07, -0.12], [0.07, -0.12]].map(([x, z]) => (
      <Cyl key={`${x}/${z}`} a={[0.032, 0.026, 0.13, 5]} p={[x, 0.065, z]} c="#B81E66" />
    ))}
    <Ball a={[0.17, 1]} p={[0, 0.22, -0.02]} s={[0.95, 0.9, 1.35]} c="#E6398B" />
    <Ball a={[0.125, 1]} p={[0, 0.31, 0.22]} c="#EE5A9F" />
    <Cyl a={[0.062, 0.07, 0.09, 7]} p={[0, 0.28, 0.35]} r={[Math.PI / 2, 0, 0]} c="#FF9CC6" />
    {[-1, 1].map((side) => (
      <group key={side}>
        <Ball a={[0.014, 0]} p={[side * 0.024, 0.285, 0.397]} c="#7A1244" />
        <Ball a={[0.019, 0]} p={[side * 0.062, 0.355, 0.318]} c="#151213" />
        <Cone a={[0.05, 0.14, 4]} p={[side * 0.085, 0.45, 0.18]} r={[-0.15, 0, side * -0.3]} c="#E6398B" />
        <Cone a={[0.017, 0.085, 5]} p={[side * 0.075, 0.275, 0.35]} r={[0.25, 0, side * -0.25]} c="#FFF4D9" />
      </group>
    ))}
    <Torus a={[0.035, 0.011, 5, 10, 5]} p={[0, 0.27, -0.26]} r={[0, Math.PI / 2, 0]} c="#B81E66" />
  </group>
);

export const Cloud = ({ p, s = 1 }: { p: V3; s?: number }) => (
  <group position={p} scale={s}>
    <Ball a={[0.22, 1]} c="#FFFFFF" />
    <Ball a={[0.16, 1]} p={[0.24, -0.03, 0.04]} c="#FFFFFF" />
    <Ball a={[0.14, 1]} p={[-0.22, -0.04, -0.03]} c="#F3F7FB" />
  </group>
);

/** Прапор на щоглі, полотнище ходить хвилею */
export const Flag = ({
  p,
  c,
  pole = 0.9,
  w = 0.5,
  h = 0.3,
}: {
  p: V3;
  c: string;
  pole?: number;
  w?: number;
  h?: number;
}) => {
  const cloth = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const geometry = cloth.current?.geometry;
    if (!geometry) return;
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + w / 2;
      pos.setZ(i, Math.sin(x * 10 - clock.elapsedTime * 5) * 0.06 * (x / w));
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });
  return (
    <group position={p}>
      <Cyl a={[0.013, 0.013, pole, 5]} p={[0, pole / 2, 0]} c="#5B4632" />
      <mesh ref={cloth} position={[w / 2, pole - h / 2, 0]}>
        <planeGeometry args={[w, h, 10, 3]} />
        <Mat c={c} side2 />
      </mesh>
    </group>
  );
};

/** Клуби диму, пари чи іскри: піднімаються й тануть по колу */
export const Puffs = ({
  p = [0, 0, 0],
  n = 4,
  c = '#FFFFFF',
  e,
  size = 0.09,
  rise = 0.7,
  spread = 0.08,
  speed = 0.35,
}: {
  p?: V3;
  n?: number;
  c?: string;
  e?: string;
  size?: number;
  rise?: number;
  spread?: number;
  speed?: number;
}) => {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    group.current?.children.forEach((puff, i) => {
      const k = (clock.elapsedTime * speed + i / n) % 1;
      const wide = spread * (1 + k * 2);
      puff.position.set(Math.sin(i * 2.4 + k * 3) * wide, k * rise, Math.cos(i * 1.7 + k * 2) * wide);
      puff.scale.setScalar(Math.sin(k * Math.PI) * (0.6 + k * 0.8));
    });
  });
  return (
    <group ref={group} position={p}>
      {Array.from({ length: n }, (_, i) => (
        <Ball key={i} a={[size, 1]} c={c} e={e} />
      ))}
    </group>
  );
};

/** Вогонь: три язики, що тремтять, і тепле світло */
export const Flame = ({ p = [0, 0, 0], s = 1, light = 6 }: { p?: V3; s?: number; light?: number }) => {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current?.children.forEach((tongue, i) => {
      tongue.scale.set(1 + Math.sin(t * 7 + i) * 0.08, 1 + Math.sin(t * 11 + i * 1.7) * 0.18, 1);
    });
  });
  return (
    <group position={p} scale={s}>
      <group ref={group}>
        <group>
          <Cone a={[0.17, 0.44, 6]} p={[0, 0.22, 0]} c="#FF6A1A" e="#FF4D00" ei={0.9} />
        </group>
        <group>
          <Cone a={[0.115, 0.32, 6]} p={[0.02, 0.17, 0.03]} c="#FFB31A" e="#FF9D00" ei={0.9} />
        </group>
        <group>
          <Cone a={[0.06, 0.2, 5]} p={[-0.01, 0.12, 0.05]} c="#FFF2A8" e="#FFE066" ei={1} />
        </group>
      </group>
      {light > 0 && <pointLight position={[0, 0.35, 0]} intensity={light} distance={5} color="#FF9A3D" />}
    </group>
  );
};

/** Світлячки, що кружляють довкола сцени */
export const Fireflies = ({ n = 6, r = 1, y = 0.8, c = '#FFF3A0' }: { n?: number; r?: number; y?: number; c?: string }) => {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current?.children.forEach((fly, i) => {
      const angle = t * (0.3 + i * 0.07) + i * 1.9;
      const radius = r * (0.5 + (i % 3) * 0.25);
      fly.position.set(Math.cos(angle) * radius, y + Math.sin(t * 1.3 + i) * 0.25 + (i % 2) * 0.3, Math.sin(angle) * radius);
      fly.scale.setScalar(0.7 + Math.sin(t * 4 + i * 2) * 0.3);
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: n }, (_, i) => (
        <Ball key={i} a={[0.03, 0]} c={c} e={c} ei={1.5} />
      ))}
    </group>
  );
};

/** Кільця, що розходяться й тануть (звук трембіти, мегафона). Діти групи — меші з прозорим матеріалом */
export const useRipples = (count: number, step: (mesh: Mesh, k: number) => void, speed = 0.6) => {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    group.current?.children.forEach((child, i) => {
      const mesh = child as Mesh;
      const k = (clock.elapsedTime * speed + i / count) % 1;
      step(mesh, k);
      (mesh.material as MeshStandardMaterial).opacity = (1 - k) * 0.85;
    });
  });
  return group;
};

export const Group3 = ({ children, ...at }: Place & { children: ReactNode }) => <group {...place(at)}>{children}</group>;
