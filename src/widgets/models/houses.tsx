// src/widgets/models/houses.tsx
// 3D-будиночки локацій: дев'ять різних карпатських садиб, по одній на кожну базу табору.
// Форми взято з описів і підписів до фото баз на старому сайті (білий корпус на галявині, А-подібний будиночок,
// котеджі на схилі, намети на помостах…) і з типів карпатської хати: зруб, ґонтовий дах, ґанок, вориння.
'use client';

import { useRef } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Ball, Box, Cone, Cyl, Flag, Flame, Island, Kid, Puffs, Rock, Roof, Spruce } from './kit';
import type { V3 } from './kit';

const WOOD = '#B07A4A';
const WOOD_DARK = '#9A6A3E';
const SHINGLE = '#5B4636';
const STONE = '#9A9FA3';
const GLASS = '#FFE6A3';
const GLOW = '#FFC64A';
const WATER = '#49B6E8';
const HALF = Math.PI / 2;

/** Зруб: ряди колод двох відтінків */
const Logs = ({ w, h, d, p = [0, 0, 0], rows = 5 }: { w: number; h: number; d: number; p?: V3; rows?: number }) => (
  <group position={p}>
    {Array.from({ length: rows }, (_, i) => (
      <Box
        key={i}
        a={[w + (i % 2 ? 0.03 : 0), h / rows, d + (i % 2 ? 0 : 0.03)]}
        p={[0, (h / rows) * (i + 0.5), 0]}
        c={i % 2 ? WOOD_DARK : WOOD}
      />
    ))}
  </group>
);

/** Вікно зі світлом; типово дивиться на +Z, side — на бічній стіні */
const Win = ({ p, side, w = 0.14, h = 0.16 }: { p: V3; side?: boolean; w?: number; h?: number }) => (
  <group position={p} rotation={[0, side ? HALF : 0, 0]}>
    <Box a={[w + 0.04, h + 0.04, 0.02]} c="#4A3626" />
    <Box a={[w, h, 0.035]} c={GLASS} e={GLOW} ei={0.55} />
  </group>
);

const Door = ({ p, w = 0.16, h = 0.3 }: { p: V3; w?: number; h?: number }) => <Box a={[w, h, 0.03]} p={p} c="#4A3020" />;

const Chimney = ({ p, smoke = true }: { p: V3; smoke?: boolean }) => (
  <group position={p}>
    <Box a={[0.12, 0.3, 0.12]} c={STONE} />
    {smoke && <Puffs p={[0, 0.2, 0]} n={4} size={0.07} rise={0.6} c="#F4F4F4" />}
  </group>
);

/** Вориння: стовпчики й дві жердини між двома точками на землі */
const Fence = ({ from, to, n = 4 }: { from: [number, number]; to: [number, number]; n?: number }) => {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const mid: V3 = [(from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2];
  return (
    <group>
      {Array.from({ length: n + 1 }, (_, i) => (
        <Box key={i} a={[0.03, 0.24, 0.03]} p={[from[0] + (dx * i) / n, 0.12, from[1] + (dz * i) / n]} c="#8A6A4A" />
      ))}
      <group position={mid} rotation={[0, -Math.atan2(dz, dx), 0]}>
        <Box a={[length, 0.025, 0.02]} p={[0, 0.11, 0]} c="#A07C55" />
        <Box a={[length, 0.025, 0.02]} p={[0, 0.2, 0]} c="#A07C55" />
      </group>
    </group>
  );
};

const Pool = ({ p, w, d }: { p: V3; w: number; d: number }) => (
  <group position={p}>
    <Box a={[w + 0.1, 0.03, d + 0.1]} p={[0, 0.015, 0]} c="#E9EEF0" />
    <Box a={[w, 0.035, d]} p={[0, 0.02, 0]} c={WATER} />
  </group>
);

/** Чан: дерев'яна діжка з гарячою водою і парою */
const Chan = ({ p }: { p: V3 }) => (
  <group position={p}>
    <Cyl a={[0.22, 0.2, 0.22, 10]} p={[0, 0.11, 0]} c="#8A5A35" />
    <Cyl a={[0.185, 0.185, 0.02, 10]} p={[0, 0.215, 0]} c={WATER} />
    <Puffs p={[0, 0.25, 0]} n={3} size={0.06} rise={0.4} c="#FFFFFF" />
  </group>
);

/** Гойдалка, що гойдається */
const Swing = ({ p, ry = 0 }: { p: V3; ry?: number }) => {
  const seat = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (seat.current) seat.current.rotation.x = Math.sin(clock.elapsedTime * 2) * 0.45;
  });
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box a={[0.03, 0.5, 0.03]} p={[-0.22, 0.25, 0]} c="#8A6A4A" />
      <Box a={[0.03, 0.5, 0.03]} p={[0.22, 0.25, 0]} c="#8A6A4A" />
      <Box a={[0.5, 0.03, 0.03]} p={[0, 0.5, 0]} c="#8A6A4A" />
      <group ref={seat} position={[0, 0.5, 0]}>
        <Box a={[0.008, 0.3, 0.008]} p={[-0.07, -0.15, 0]} c="#FFFFFF" />
        <Box a={[0.008, 0.3, 0.008]} p={[0.07, -0.15, 0]} c="#FFFFFF" />
        <Box a={[0.18, 0.02, 0.07]} p={[0, -0.3, 0]} c="#E5484D" />
      </group>
    </group>
  );
};

const Campfire = ({ p, s = 0.6 }: { p: V3; s?: number }) => (
  <group position={p}>
    {Array.from({ length: 6 }, (_, i) => (
      <Rock key={i} a={[0.05]} p={[Math.cos(i * 1.05) * 0.17, 0.03, Math.sin(i * 1.05) * 0.17]} c="#8D949A" />
    ))}
    <Flame p={[0, 0.02, 0]} s={s} light={2.5} />
  </group>
);

/**
 * Хата з двосхилим дахом. front = false — гребінь уздовж фасаду (схил даху дивиться на глядача),
 * front = true — щипець на фасаді. Щипець зашито деревом: у дах вкладено меншу призму кольору стін.
 */
const GableHouse = ({
  p = [0, 0, 0],
  ry = 0,
  w,
  d,
  wallH,
  roofH,
  over = 0.12,
  front = false,
  roof = SHINGLE,
  wall,
  children,
}: {
  p?: V3;
  ry?: number;
  w: number;
  d: number;
  wallH: number;
  roofH: number;
  over?: number;
  front?: boolean;
  roof?: string;
  /** колір тинькованих стін; без нього — зруб */
  wall?: string;
  children?: ReactNode;
}) => {
  const span = front ? w : d; // розмір упоперек гребеня
  const along = front ? d : w; // розмір уздовж гребеня
  const turn: V3 = [0, front ? HALF : 0, 0];
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {wall ? <Box a={[w, wallH, d]} p={[0, wallH / 2, 0]} c={wall} /> : <Logs w={w} h={wallH} d={d} />}
      <Roof a={[along + over * 2, span + over * 2, roofH, along + over * 2]} p={[0, wallH, 0]} r={turn} c={roof} />
      <Roof
        a={[along + over * 2 + 0.012, span, (roofH * span) / (span + over * 2), along + over * 2 + 0.012]}
        p={[0, wallH, 0]}
        r={turn}
        c={wall ?? WOOD}
      />
      {children}
    </group>
  );
};

/** Білий кінь, що пасеться біля корпусу */
const Horse = ({ p, ry = 0, s = 1 }: { p: V3; ry?: number; s?: number }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <Box a={[0.42, 0.2, 0.16]} p={[0, 0.36, 0]} c="#FFFFFF" />
    {[[-0.15, -0.05], [-0.15, 0.05], [0.15, -0.05], [0.15, 0.05]].map(([x, z], i) => (
      <Box key={i} a={[0.05, 0.27, 0.05]} p={[x, 0.135, z]} c="#F4F1EA" />
    ))}
    <Box a={[0.1, 0.27, 0.1]} p={[0.2, 0.52, 0]} r={[0, 0, -0.5]} c="#FFFFFF" />
    <Box a={[0.2, 0.1, 0.1]} p={[0.34, 0.64, 0]} r={[0, 0, -0.25]} c="#FFFFFF" />
    <Box a={[0.04, 0.25, 0.03]} p={[0.13, 0.55, 0]} r={[0, 0, -0.5]} c="#CFC7B8" />
    <Box a={[0.05, 0.2, 0.05]} p={[-0.25, 0.36, 0]} r={[0, 0, -0.4]} c="#CFC7B8" />
  </group>
);

// 1. «Білий кінь» (Біла кобила, Криворівня): білий корпус на галявині, басейн, чани
function BilyiKin() {
  const front = 0.2; // z фасаду
  return (
    <group>
      <Island c="#8CC56B" />
      <Box a={[1.56, 0.1, 0.96]} p={[-0.1, 0.05, -0.25]} c={STONE} />
      <Box a={[1.5, 0.85, 0.9]} p={[-0.1, 0.525, -0.25]} c="#FBFAF5" />
      <Roof a={[1.85, 1.25, 0.55, 0.75]} p={[-0.1, 0.95, -0.25]} c="#3F3A3A" />
      <Box a={[1.5, 0.04, 0.18]} p={[-0.1, 0.55, front + 0.09]} c={WOOD} />
      <Box a={[1.5, 0.03, 0.02]} p={[-0.1, 0.68, front + 0.17]} c={WOOD_DARK} />
      {[-0.85, -0.475, -0.1, 0.275, 0.65].map((x) => (
        <Box key={x} a={[0.03, 0.6, 0.03]} p={[x, 0.38, front + 0.17]} c={WOOD_DARK} />
      ))}
      {[-0.67, -0.29, 0.09, 0.47].map((x) => (
        <Win key={x} p={[x, 0.78, front + 0.005]} />
      ))}
      {[-0.67, -0.29, 0.47].map((x) => (
        <Win key={x} p={[x, 0.33, front + 0.005]} />
      ))}
      <Door p={[0.09, 0.25, front + 0.005]} />
      <Chimney p={[0.3, 1.45, -0.3]} />
      <Horse p={[0.95, 0, 0.6]} ry={-0.5} s={0.95} />
      <Pool p={[-0.7, 0, 0.9]} w={0.55} d={0.3} />
      <Chan p={[0.25, 0, 1.0]} />
      <Spruce p={[-1.2, 0, -0.55]} />
      <Spruce p={[1.1, 0, -0.75]} s={1.2} />
    </group>
  );
}

// 2. «Галицьке подвір'я» (Гуцульський двір, Криворівня): подвір'я з хатою, стайнею, брамою, криницею й шатром
function HalytskePodviria() {
  return (
    <group>
      <Island c="#86C06A" />
      <GableHouse p={[0.05, 0, -0.65]} w={1.3} d={0.6} wallH={0.5} roofH={0.5}>
        {[-0.42, 0.42].map((x) => (
          <Win key={x} p={[x, 0.3, 0.32]} />
        ))}
        <Door p={[0, 0.17, 0.32]} />
        <Box a={[0.5, 0.03, 0.2]} p={[0, 0.015, 0.4]} c={WOOD_DARK} />
        <Chimney p={[0.35, 0.85, 0]} />
      </GableHouse>
      <GableHouse p={[-0.9, 0, 0.15]} w={0.5} d={0.8} wallH={0.42} roofH={0.4} front>
        <Door p={[0.26, 0.15, 0.1]} w={0.03} h={0.26} />
      </GableHouse>
      <Box a={[0.08, 0.55, 0.08]} p={[0.1, 0.275, 1.0]} c={WOOD_DARK} />
      <Box a={[0.08, 0.55, 0.08]} p={[0.6, 0.275, 1.0]} c={WOOD_DARK} />
      <Roof a={[0.8, 0.32, 0.17, 0.8]} p={[0.35, 0.55, 1.0]} c={SHINGLE} />
      <Fence from={[-0.85, 0.7]} to={[0.1, 1.0]} />
      <Fence from={[0.6, 1.0]} to={[1.2, 0.55]} n={3} />
      <Cyl a={[0.14, 0.14, 0.18, 8]} p={[0.35, 0.09, 0.3]} c={STONE} />
      <Box a={[0.025, 0.4, 0.025]} p={[0.22, 0.2, 0.3]} c={WOOD_DARK} />
      <Box a={[0.025, 0.4, 0.025]} p={[0.48, 0.2, 0.3]} c={WOOD_DARK} />
      <Roof a={[0.42, 0.3, 0.13, 0.42]} p={[0.35, 0.4, 0.3]} c={SHINGLE} />
      <Cone a={[0.3, 0.42, 8]} p={[1.05, 0.21, -0.05]} c="#FFFFFF" />
      <Spruce p={[-0.75, 0, -1.0]} s={1.1} />
      <Spruce p={[1.0, 0, -0.9]} />
    </group>
  );
}

// 3. «Смерекова хата» (Іхтіс, Криворівня): корпус під лісом, тераса, басейн
function SmerekovaKhata() {
  return (
    <group>
      <Island c="#6FAE5E" />
      <Box a={[1.3, 0.08, 1.25]} p={[-0.1, 0.04, 0.05]} c="#C49A6C" />
      <GableHouse p={[-0.1, 0.08, -0.15]} w={1.0} d={0.8} wallH={0.55} roofH={0.95} front>
        <Win p={[0, 0.95, 0.52]} w={0.2} h={0.24} />
        {[-0.3, 0.3].map((x) => (
          <Win key={x} p={[x, 0.3, 0.42]} />
        ))}
        <Door p={[0, 0.17, 0.42]} />
        <Chimney p={[0.28, 1.15, -0.2]} />
      </GableHouse>
      {[-0.7, 0.5].map((x) => (
        <Box key={x} a={[0.04, 0.3, 0.04]} p={[x, 0.23, 0.62]} c={WOOD_DARK} />
      ))}
      <Box a={[1.24, 0.03, 0.03]} p={[-0.1, 0.36, 0.62]} c={WOOD_DARK} />
      <Pool p={[1.0, 0, 0.75]} w={0.45} d={0.3} />
      <Spruce p={[-1.15, 0, -0.55]} s={1.3} />
      <Spruce p={[-0.65, 0, -1.1]} s={1.55} />
      <Spruce p={[0.15, 0, -1.25]} s={1.2} />
      <Spruce p={[0.85, 0, -0.9]} s={1.5} />
      <Spruce p={[1.25, 0, -0.25]} s={1.1} />
    </group>
  );
}

// 4. «Кривопільська хижа» (Патмос, Кривопілля): кам'яний низ, дерев'яний поверх, чан і багаття
function KryvopilskaKhyzha() {
  const front = 0.225;
  return (
    <group>
      <Island c="#7DBE5F" />
      <Box a={[1.3, 0.42, 0.85]} p={[-0.15, 0.21, -0.2]} c="#8F979C" />
      <Logs w={1.42} h={0.42} d={0.97} p={[-0.15, 0.42, -0.2]} rows={4} />
      <Roof a={[1.85, 1.4, 0.45, 1.85]} p={[-0.15, 0.84, -0.2]} c="#4A3A30" />
      <Roof a={[1.862, 0.97, 0.31, 1.862]} p={[-0.15, 0.84, -0.2]} c={WOOD} />
      <Box a={[1.42, 0.03, 0.16]} p={[-0.15, 0.435, front + 0.14]} c={WOOD_DARK} />
      <Box a={[1.42, 0.025, 0.02]} p={[-0.15, 0.56, front + 0.21]} c={WOOD_DARK} />
      {[-0.62, -0.15, 0.32].map((x) => (
        <Win key={x} p={[x, 0.66, front + 0.065]} />
      ))}
      {[-0.55, 0.25].map((x) => (
        <Win key={x} p={[x, 0.24, front + 0.005]} />
      ))}
      <Door p={[-0.15, 0.16, front + 0.005]} />
      <Chimney p={[0.25, 1.2, -0.2]} />
      <Chan p={[0.95, 0, 0.55]} />
      <Campfire p={[0.2, 0, 1.0]} />
      <Cyl a={[0.06, 0.06, 0.45, 6]} p={[-0.25, 0.06, 1.05]} r={[HALF, 0, 0.9]} c="#8A6240" />
      <Spruce p={[-1.2, 0, -0.5]} s={1.2} />
      <Spruce p={[0.9, 0, -0.85]} s={1.35} />
    </group>
  );
}

/** А-подібний будиночок зі скляним щипцем */
const AFrame = ({ p, s = 1, ry = 0 }: { p: V3; s?: number; ry?: number }) => (
  <group position={p} scale={s} rotation={[0, ry, 0]}>
    <Box a={[1.0, 0.06, 1.25]} p={[0, 0.03, 0]} c="#C49A6C" />
    <Roof a={[1.15, 0.95, 1.15, 1.15]} p={[0, 0.06, 0]} r={[0, HALF, 0]} c="#6B4A32" />
    <Roof a={[1.165, 0.74, 0.9, 1.165]} p={[0, 0.06, 0]} r={[0, HALF, 0]} c={GLASS} e={GLOW} ei={0.5} />
    <Door p={[0, 0.2, 0.59]} h={0.28} />
  </group>
);

// 5. «Колиба» (Паула, Путила): А-подібні будиночки, ставок під скелею, гойдалка
function Kolyba() {
  return (
    <group>
      <Island c="#79B765" />
      <AFrame p={[-0.4, 0, -0.1]} />
      <AFrame p={[0.75, 0, -0.75]} s={0.6} ry={-0.5} />
      <Cyl a={[0.42, 0.42, 0.02, 14]} p={[0.65, 0.012, 0.6]} c={WATER} />
      <Rock a={[0.38]} p={[1.1, 0.3, 0.05]} s={[1, 1.3, 0.9]} c="#8D949A" />
      <Rock a={[0.2]} p={[1.15, 0.12, 0.5]} c="#A7ADB2" />
      <Swing p={[-0.75, 0, 1.0]} ry={0.3} />
      <Spruce p={[-1.25, 0, -0.5]} s={1.1} />
      <Spruce p={[0.1, 0, -1.25]} s={1.3} />
    </group>
  );
}

// 6. «Припочівок» (Верховина): дерев'яні корпуси на схилі, балкони
function Prypochivok() {
  const lodge = (
    <>
      {[-0.3, 0.05, 0.4].map((x) => (
        <Win key={x} p={[x, 0.3, 0.29]} w={0.12} />
      ))}
      <Box a={[1.0, 0.03, 0.14]} p={[0, 0.16, 0.35]} c={WOOD_DARK} />
      <Box a={[1.0, 0.025, 0.02]} p={[0, 0.27, 0.41]} c={WOOD_DARK} />
    </>
  );
  return (
    <group>
      <Island c="#84BF68" />
      <Box a={[1.7, 0.4, 0.95]} p={[-0.05, 0.2, -0.6]} c="#74B05C" />
      <Box a={[1.3, 0.2, 0.5]} p={[-0.2, 0.1, 0.05]} c="#7CB862" />
      <GableHouse p={[-0.15, 0.4, -0.65]} w={1.0} d={0.55} wallH={0.45} roofH={0.4}>
        {lodge}
        <Chimney p={[0.3, 0.75, 0]} />
      </GableHouse>
      <GableHouse p={[0.4, 0, 0.6]} w={1.0} d={0.55} wallH={0.45} roofH={0.4}>
        {lodge}
      </GableHouse>
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} a={[0.26, 0.05, 0.12]} p={[-0.85, 0.36 - i * 0.1, -0.02 + i * 0.13]} c="#C49A6C" />
      ))}
      <Spruce p={[1.15, 0.4, -0.75]} s={0.9} />
      <Spruce p={[-1.2, 0, 0.6]} s={1.1} />
      <Spruce p={[-0.75, 0.4, -1.0]} s={0.8} />
    </group>
  );
}

const Cottage = ({ p, ry = 0 }: { p: V3; ry?: number }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box a={[0.5, 0.42, 0.5]} p={[0, 0.21, 0]} c="#C99B66" />
    <Box a={[0.64, 0.05, 0.7]} p={[0, 0.48, 0.02]} r={[0.22, 0, 0]} c="#30343A" />
    <Box a={[0.32, 0.26, 0.02]} p={[0, 0.2, 0.255]} c={GLASS} e={GLOW} ei={0.5} />
    <Box a={[0.5, 0.03, 0.22]} p={[0, 0.015, 0.36]} c="#A07C55" />
  </group>
);

// 7. «Кичера» (Рудницьких, Валя Кузьміна): нові котеджі на схилі, басейн у дворі, гойдалка
function Kychera() {
  return (
    <group>
      <Island c="#86C06A" />
      <Box a={[0.9, 0.3, 0.9]} p={[-0.75, 0.15, -0.5]} c="#74B05C" />
      <Box a={[0.9, 0.15, 0.9]} p={[0.1, 0.075, -0.45]} c="#7CB862" />
      <Cottage p={[-0.75, 0.3, -0.55]} ry={0.25} />
      <Cottage p={[0.1, 0.15, -0.5]} />
      <Cottage p={[0.95, 0, -0.35]} ry={-0.3} />
      <Cyl a={[0.3, 0.3, 0.14, 14]} p={[0.45, 0.07, 0.8]} c="#3E7FC1" />
      <Cyl a={[0.27, 0.27, 0.02, 14]} p={[0.45, 0.145, 0.8]} c="#8ADBFA" />
      <Swing p={[-0.6, 0, 0.75]} ry={-0.3} />
      <Spruce p={[-1.3, 0, 0.1]} s={1.1} />
      <Spruce p={[0.5, 0, -1.25]} s={1.2} />
    </group>
  );
}

// 8. «Черемош» (Вижниця): найбільший корпус, басейн просто неба, спорт, річка
function Cheremosh() {
  const front = 0.05;
  return (
    <group>
      <Island c="#84BF68" />
      <Box a={[1.9, 0.47, 0.8]} p={[0, 0.235, -0.35]} c="#FBFAF5" />
      <Box a={[1.94, 0.33, 0.84]} p={[0, 0.635, -0.35]} c="#C08A55" />
      <Roof a={[2.15, 1.1, 0.45, 1.3]} p={[0, 0.8, -0.35]} c="#8E3B2E" />
      {[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((x) => (
        <group key={x}>
          <Win p={[x, 0.65, front + 0.025]} w={0.11} h={0.13} />
          <Win p={[x, 0.36, front + 0.005]} w={0.11} h={0.13} />
          {Math.abs(x) > 0.2 && <Win p={[x, 0.14, front + 0.005]} w={0.11} h={0.13} />}
        </group>
      ))}
      <Door p={[0, 0.15, front + 0.005]} w={0.3} h={0.28} />
      <Pool p={[-0.45, 0, 0.6]} w={0.85} d={0.38} />
      <Box a={[0.025, 0.32, 0.025]} p={[0.45, 0.16, 0.45]} c="#FFFFFF" />
      <Box a={[0.025, 0.32, 0.025]} p={[0.45, 0.16, 0.95]} c="#FFFFFF" />
      <Box a={[0.012, 0.12, 0.5]} p={[0.45, 0.25, 0.7]} c="#FFFFFF" o={0.7} />
      <Ball a={[0.05, 1]} p={[0.6, 0.38, 0.7]} c="#F2C230" />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = -0.15 + i * 0.26;
        return (
          <Box key={i} a={[0.42, 0.02, 0.17]} p={[Math.cos(a) * 1.3, 0.011, Math.sin(a) * 1.3]} r={[0, -a + HALF, 0]} c={WATER} />
        );
      })}
      <Flag p={[-1.15, 0, -0.1]} c="#F2C230" pole={0.95} w={0.34} h={0.22} />
      <Spruce p={[1.15, 0, -0.75]} s={1.1} />
    </group>
  );
}

const Tent = ({ p, ry, c }: { p: V3; ry: number; c: string }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box a={[0.62, 0.06, 0.74]} p={[0, 0.03, 0]} c="#B98D5E" />
    <Roof a={[0.62, 0.5, 0.36, 0.62]} p={[0, 0.06, 0]} r={[0, HALF, 0]} c={c} />
    <Roof a={[0.632, 0.2, 0.25, 0.632]} p={[0, 0.06, 0]} r={[0, HALF, 0]} c="#2B2B2B" />
  </group>
);

// 9. «Полонина» (Наметова, Киселиця): намети на помостах, польова кухня під навісом, багаття
function Polonyna() {
  return (
    <group>
      <Island c="#7FBE62" />
      <Tent p={[-0.8, 0, -0.25]} ry={0.5} c="#F28C28" />
      <Tent p={[0.05, 0, -0.75]} ry={-0.05} c="#3FA66B" />
      <Tent p={[0.9, 0, -0.25]} ry={-0.6} c="#F2C230" />
      <group position={[0.65, 0, 0.8]}>
        {[[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]].map(([x, z], i) => (
          <Box key={i} a={[0.03, 0.42, 0.03]} p={[x, 0.21, z]} c="#8A6A4A" />
        ))}
        <Box a={[0.76, 0.03, 0.56]} p={[0, 0.44, 0]} r={[0.12, 0, 0]} c="#6B7F8C" />
        <Box a={[0.42, 0.03, 0.2]} p={[0, 0.2, 0]} c="#C49A6C" />
        <Cyl a={[0.07, 0.06, 0.09, 8]} p={[0.08, 0.26, 0]} c="#555C62" />
      </group>
      <Campfire p={[-0.25, 0, 0.45]} s={0.7} />
      <Kid p={[-0.6, 0, 0.6]} c="#2F6FD6" />
      <Kid p={[-0.2, 0, 0.85]} s={0.9} c="#E5484D" hat="#22313F" />
      <Spruce p={[-1.3, 0, 0.3]} s={1.1} />
      <Spruce p={[-0.55, 0, -1.2]} s={1.4} />
      <Spruce p={[0.65, 0, -1.2]} s={1.2} />
      <Spruce p={[1.35, 0, 0.35]} />
    </group>
  );
}

/** Сцена будиночка за ключем locations.json → model */
export const HOUSE_SCENES: Record<string, ComponentType> = {
  'bilyi-kin': BilyiKin,
  'halytske-podviria': HalytskePodviria,
  'smerekova-khata': SmerekovaKhata,
  'kryvopilska-khyzha': KryvopilskaKhyzha,
  kolyba: Kolyba,
  prypochivok: Prypochivok,
  kychera: Kychera,
  cheremosh: Cheremosh,
  polonyna: Polonyna,
};
