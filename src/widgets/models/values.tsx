// src/widgets/models/values.tsx
// 3D-моделі чотирьох цінностей для головної: по три варіанти на кожну (перелік і пояснення — registry.ts).
// Кожна сцена — острів-діорама з власним рухом; поворот усієї сцени робить Stage3D.
'use client';

import { useMemo, useRef } from 'react';
import type { ComponentType } from 'react';
import { useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, Quaternion, Shape, Vector3 } from 'three';
import type { Group, Mesh } from 'three';
import {
  Ball, Box, Cloud, Cone, Cyl, Fireflies, Flag, Flame, Island, Kid, Mat, Peak, Piglet, Puffs, Rock, Roof, Spruce, Torus,
  Tris, useRipples,
} from './kit';
import type { V3 } from './kit';

const UP = new Vector3(0, 1, 0);

// ───────────────────────── Вільність ─────────────────────────

function Bird() {
  const bird = useRef<Group>(null);
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const a = t * 0.9;
    bird.current?.position.set(Math.cos(a) * 1.05, 2.05 + Math.sin(t * 1.7) * 0.08, Math.sin(a) * 1.05);
    bird.current?.rotation.set(0, -a, 0);
    const flap = Math.sin(t * 9) * 0.55;
    if (left.current) left.current.rotation.z = 0.15 + flap;
    if (right.current) right.current.rotation.z = -0.15 - flap;
  });
  return (
    <group>
      <Island />
      <Piglet p={[0.05, 0, 1.14]} s={1.5} ry={0.5} />
      <Peak p={[-0.45, 0, -0.25]} r={0.82} h={1.55} />
      <Peak p={[0.5, 0, -0.45]} r={0.62} h={1.15} c="#7C8B93" ry={0.5} />
      <Peak p={[0.2, 0, 0.5]} r={0.48} h={0.6} c="#8FA98A" snow={false} ry={0.3} />
      <Spruce p={[-1.05, 0, 0.45]} s={0.7} />
      <Spruce p={[-0.75, 0, 0.8]} s={0.55} />
      <Spruce p={[1.1, 0, 0.3]} s={0.75} />
      <Spruce p={[0.85, 0, 0.75]} s={0.5} />
      <Cloud p={[-0.95, 1.7, 0.7]} s={0.75} />
      <Cloud p={[1.0, 1.45, -0.7]} s={0.6} />
      <group ref={bird}>
        <group rotation={[0, 0, 0.25]}>
          <Cone a={[0.07, 0.42, 5]} r={[Math.PI / 2, 0, 0]} c="#FFFFFF" />
          <Ball a={[0.06, 1]} p={[0, 0.02, 0.2]} c="#22313F" />
          <Cone a={[0.02, 0.09, 4]} p={[0, 0.01, 0.29]} r={[Math.PI / 2, 0, 0]} c="#F2A33A" />
          <Box a={[0.1, 0.02, 0.18]} p={[0, 0, -0.27]} c="#22313F" />
          <group ref={left}>
            <Box a={[0.44, 0.02, 0.2]} p={[0.24, 0, 0]} c="#22313F" />
          </group>
          <group ref={right}>
            <Box a={[0.44, 0.02, 0.2]} p={[-0.24, 0, 0]} c="#22313F" />
          </group>
        </group>
      </group>
    </group>
  );
}

const PLANE_POINTS: V3[] = (() => {
  const N: V3 = [0, 0, 0.55];
  const C: V3 = [0, 0.06, -0.45];
  const L: V3 = [-0.42, 0.11, -0.45];
  const R: V3 = [0.42, 0.11, -0.45];
  const K: V3 = [0, -0.15, -0.45];
  return [N, C, L, N, R, C, N, K, C];
})();

const planeAt = (a: number): V3 => [Math.cos(a) * 0.95, 1.55 + Math.sin(a * 2) * 0.28, Math.sin(a) * 0.95];

function PaperPlane() {
  const plane = useRef<Group>(null);
  const trail = useRef<Group>(null);
  useFrame(({ clock }) => {
    const a = clock.elapsedTime * 0.8;
    const body = plane.current;
    if (body) {
      body.position.set(...planeAt(a));
      body.rotation.order = 'YXZ';
      body.rotation.set(-Math.cos(a * 2) * 0.35, -a, 0.35);
    }
    trail.current?.children.forEach((dot, i) => dot.position.set(...planeAt(a - (i + 1.5) * 0.17)));
  });
  return (
    <group>
      <Island c="#8ACB6B" />
      <Piglet p={[-0.45, 0, 0.9]} s={1.7} ry={0.5} />
      <Peak p={[-0.35, 0, -0.3]} r={0.95} h={0.4} c="#74B45C" snow={false} seg={8} />
      <Spruce p={[-0.9, 0, -0.5]} s={0.8} />
      <Spruce p={[-0.45, 0.25, -0.45]} s={0.65} />
      <Spruce p={[0.95, 0, -0.55]} s={0.7} />
      <Kid p={[0.35, 0, 0.65]} c="#F2542D" hat="#22313F" />
      <Kid p={[0.6, 0, 0.5]} s={0.85} c="#3FA66B" />
      <Cloud p={[-0.2, 0.95, 0.2]} s={0.5} />
      <group ref={plane}>
        <Tris points={PLANE_POINTS} c="#FFFFFF" />
      </group>
      <group ref={trail}>
        {Array.from({ length: 8 }, (_, i) => (
          <Ball key={i} a={[0.03 - i * 0.0025, 0]} c="#FFFFFF" />
        ))}
      </group>
    </group>
  );
}

const KITE_LEFT: V3[] = [[0, 0.38, 0], [-0.24, 0.08, 0], [0, 0.08, 0.05], [-0.24, 0.08, 0], [0, -0.34, 0], [0, 0.08, 0.05]];
const KITE_RIGHT: V3[] = [[0, 0.38, 0], [0, 0.08, 0.05], [0.24, 0.08, 0], [0, 0.08, 0.05], [0, -0.34, 0], [0.24, 0.08, 0]];
const KITE_HAND = new Vector3(0.55, 0.3, 0.5);

function Kite() {
  const kite = useRef<Group>(null);
  const tail = useRef<Group>(null);
  const rope = useRef<Mesh>(null);
  const tmp = useMemo(() => ({ at: new Vector3(), dir: new Vector3(), q: new Quaternion() }), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const body = kite.current;
    if (!body) return;
    body.position.set(-0.4 + Math.sin(t * 0.6) * 0.3, 2.15 + Math.sin(t) * 0.1, -0.35 + Math.cos(t * 0.45) * 0.15);
    body.rotation.set(-0.55, 0.4, Math.sin(t * 0.9) * 0.2);
    tail.current?.children.forEach((bow, i) => {
      bow.position.set(Math.sin(t * 3 + i * 0.9) * 0.04 * (i + 1), -0.36 - 0.13 * (i + 1), 0);
      bow.rotation.z = Math.sin(t * 3 + i) * 0.6;
    });
    const line = rope.current;
    if (line) {
      tmp.at.copy(body.position);
      tmp.dir.copy(tmp.at).sub(KITE_HAND);
      const length = tmp.dir.length();
      line.position.copy(KITE_HAND).addScaledVector(tmp.dir, 0.5);
      line.quaternion.copy(tmp.q.setFromUnitVectors(UP, tmp.dir.normalize()));
      line.scale.set(1, length, 1);
    }
  });
  return (
    <group>
      <Island c="#86C96A" />
      <Piglet p={[-0.5, 0, 0.85]} s={1.7} ry={0.5} />
      <Peak p={[0.35, 0, 0.25]} r={1.0} h={0.3} c="#73B45B" snow={false} seg={8} />
      <Spruce p={[-1.0, 0, -0.3]} s={0.85} />
      <Spruce p={[-0.7, 0, -0.8]} s={0.6} />
      <Spruce p={[1.15, 0, -0.35]} s={0.7} />
      <Kid p={[0.55, 0.02, 0.5]} c="#2F6FD6" hat="#F2C230" />
      <Cloud p={[0.95, 1.6, -0.6]} s={0.7} />
      <mesh ref={rope}>
        <cylinderGeometry args={[0.006, 0.006, 1, 4]} />
        <Mat c="#FFFFFF" />
      </mesh>
      <group ref={kite}>
        <Tris points={KITE_LEFT} c="#E5484D" />
        <Tris points={KITE_RIGHT} c="#F2C230" />
        <Box a={[0.012, 0.72, 0.012]} p={[0, 0.02, 0.03]} c="#5B4632" />
        <Box a={[0.48, 0.012, 0.012]} p={[0, 0.08, 0.03]} c="#5B4632" />
        <group ref={tail}>
          {['#2F6FD6', '#F2C230', '#E5484D', '#3FA66B', '#2F6FD6'].map((c, i) => (
            <Box key={i} a={[0.1, 0.045, 0.012]} c={c} />
          ))}
        </group>
      </group>
    </group>
  );
}

// ───────────────────────── Свідомість ─────────────────────────

const BENCHES = [0.6, 2.7, 4.8];

function Vatra() {
  return (
    <group>
      <Island c="#6FA85A" />
      <Piglet p={[-0.15, 0, 1.15]} s={1.35} ry={1.2} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return <Rock key={i} a={[0.075]} p={[Math.cos(a) * 0.36, 0.04, Math.sin(a) * 0.36]} c={i % 2 ? '#8D949A' : '#A7ADB2'} />;
      })}
      {Array.from({ length: 4 }, (_, i) => (
        <group key={i} rotation={[0, -(i * Math.PI) / 2 - 0.4, 0]}>
          <Cyl a={[0.035, 0.045, 0.52, 5]} p={[0.12, 0.22, 0]} r={[0, 0, 0.5]} c="#6B4A2E" />
        </group>
      ))}
      <Flame p={[0, 0.06, 0]} s={1.35} />
      <Puffs p={[0, 0.5, 0]} n={5} c="#FFD27A" e="#FF8A00" size={0.025} rise={1.3} speed={0.5} spread={0.1} />
      {BENCHES.map((a, i) => (
        <group key={i} rotation={[0, -a, 0]}>
          <Cyl a={[0.09, 0.09, 0.75, 7]} p={[1.0, 0.09, 0]} r={[Math.PI / 2, 0, 0]} c="#8A6240" />
          <Kid p={[1.0, 0.16, -0.17]} c={['#E4572E', '#2F6FD6', '#F2C230'][i]} hat={i === 1 ? '#22313F' : undefined} />
          <Kid p={[1.0, 0.16, 0.17]} s={0.9} c={['#3FA66B', '#B5342B', '#7B5CD6'][i]} />
        </group>
      ))}
      <Spruce p={[-0.35, 0, -1.2]} s={0.9} />
      <Spruce p={[0.4, 0, -1.25]} s={0.7} />
    </group>
  );
}

function Compass() {
  const body = useRef<Group>(null);
  const needle = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (needle.current) needle.current.rotation.y = Math.sin(t * 1.4) * 0.45 + Math.sin(t * 0.37) * 0.3;
    if (body.current) body.current.position.y = 1.28 + Math.sin(t * 1.2) * 0.05;
  });
  return (
    <group>
      <Island c="#86B86A" />
      <Piglet p={[0.6, 0, 1]} s={1.5} ry={-0.4} />
      <Rock a={[0.5]} p={[0, 0.16, 0]} s={[1.3, 0.55, 1.1]} c="#8D949A" />
      <Spruce p={[-1.1, 0, -0.4]} s={0.7} />
      <Spruce p={[1.1, 0, -0.5]} s={0.6} />
      <group ref={body} position={[0, 1.28, 0]} rotation={[1.05, 0, 0]}>
        <Cyl a={[0.9, 0.9, 0.2, 32]} c="#D7A53F" metal={0.25} rough={0.5} smooth />
        <Cyl a={[0.76, 0.76, 0.02, 32]} p={[0, 0.105, 0]} c="#FBF4E2" smooth />
        <Torus a={[0.83, 0.075, 8, 32]} p={[0, 0.1, 0]} r={[Math.PI / 2, 0, 0]} c="#B8862B" metal={0.25} rough={0.5} smooth />
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i} rotation={[0, (i * Math.PI) / 4, 0]}>
            <Box a={[0.035, 0.012, i % 2 ? 0.09 : 0.17]} p={[0, 0.12, -0.6]} c={i === 0 ? '#E5484D' : '#22313F'} />
          </group>
        ))}
        <group ref={needle} position={[0, 0.15, 0]}>
          <group scale={[1, 0.3, 1]}>
            <Cone a={[0.09, 0.52, 4]} p={[0, 0, -0.26]} r={[-Math.PI / 2, 0, 0]} c="#E5484D" />
            <Cone a={[0.09, 0.52, 4]} p={[0, 0, 0.26]} r={[Math.PI / 2, 0, 0]} c="#FFFFFF" />
          </group>
        </group>
        <Cyl a={[0.05, 0.05, 0.1, 10]} p={[0, 0.16, 0]} c="#B8862B" smooth />
        <Cyl a={[0.07, 0.07, 0.12, 8]} p={[0, 0, -0.95]} r={[Math.PI / 2, 0, 0]} c="#B8862B" smooth />
        <Torus a={[0.13, 0.035, 6, 16]} p={[0, 0, -1.12]} r={[Math.PI / 2, 0, 0]} c="#B8862B" smooth />
      </group>
    </group>
  );
}

function Candle() {
  const flame = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    flame.current?.scale.set(1 + Math.sin(t * 9) * 0.06, 1 + Math.sin(t * 13) * 0.1, 1);
    if (flame.current) flame.current.rotation.z = Math.sin(t * 5) * 0.06;
  });
  return (
    <group>
      <Island c="#557F4F" soil="#5E4A3A" />
      <Piglet p={[-0.6, 0, 0.85]} s={1.6} ry={0.4} />
      <Cyl a={[0.5, 0.58, 0.42, 10]} p={[0, 0.21, 0]} c="#8A6240" />
      <Cyl a={[0.44, 0.44, 0.02, 10]} p={[0, 0.43, 0]} c="#D9B48A" />
      <Cyl a={[0.24, 0.24, 0.02, 10]} p={[0, 0.435, 0]} c="#C49A6C" />
      <Cyl a={[0.17, 0.19, 0.62, 14]} p={[0, 0.75, 0]} c="#FFF6E5" smooth />
      <Ball a={[0.05, 1]} p={[0.15, 0.97, 0.06]} c="#FFF6E5" />
      <Ball a={[0.045, 1]} p={[-0.13, 0.92, 0.11]} c="#FFF6E5" />
      <Ball a={[0.04, 1]} p={[0.02, 0.86, -0.17]} c="#FFF6E5" />
      <Cyl a={[0.008, 0.008, 0.08, 4]} p={[0, 1.09, 0]} c="#2B2118" />
      <group ref={flame} position={[0, 1.12, 0]}>
        <Ball a={[0.075, 2]} p={[0, 0.1, 0]} s={[1, 1.9, 1]} c="#FF9A2E" e="#FF7A00" ei={1} smooth />
        <Ball a={[0.04, 2]} p={[0, 0.07, 0]} s={[1, 1.7, 1]} c="#FFF2A8" e="#FFE066" ei={1.2} smooth />
        <Ball a={[0.36, 2]} p={[0, 0.1, 0]} c="#FFC766" e="#FFB03A" ei={0.8} o={0.13} smooth />
      </group>
      <pointLight position={[0, 1.3, 0]} intensity={7} distance={5} color="#FFB45C" />
      <Fireflies n={7} r={1.15} y={0.7} />
      {[[-0.85, 0.3], [0.9, 0.45], [0.6, -0.8]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} scale={0.8 + i * 0.25}>
          <Cyl a={[0.025, 0.03, 0.12, 5]} p={[0, 0.06, 0]} c="#F4EAD8" />
          <Cone a={[0.08, 0.08, 7]} p={[0, 0.15, 0]} c="#C9382E" />
        </group>
      ))}
      <Rock a={[0.14]} p={[-0.6, 0.06, -0.75]} c="#7F878E" />
    </group>
  );
}

// ───────────────────────── Духовність ─────────────────────────

const moonGeometry = () => {
  const shape = new Shape();
  shape.absarc(0, 0, 0.42, 1.0195, Math.PI * 2 - 1.0195, false);
  shape.absarc(0.18, 0, 0.36, -1.4595, 1.4595, true);
  const geometry = new ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false, curveSegments: 20 });
  geometry.translate(0, 0, -0.045);
  return geometry;
};

const STARS: V3[] = [
  [-1.2, 2.5, 0.2], [-0.6, 2.9, -0.7], [0.1, 2.75, 0.9], [-0.9, 2.1, 0.9], [1.3, 2.7, -0.4],
  [1.0, 2.0, 1.0], [-1.4, 1.8, -0.6], [0.4, 3.0, -0.3], [-0.2, 2.2, -1.3],
];

function Stars({ at = STARS, c = '#FFF1B8' }: { at?: V3[]; c?: string }) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    group.current?.children.forEach((star, i) => {
      star.scale.setScalar(0.75 + Math.sin(clock.elapsedTime * 2.2 + i * 1.7) * 0.35);
      star.rotation.y = clock.elapsedTime + i;
    });
  });
  return (
    <group ref={group}>
      {at.map((p, i) => (
        <mesh key={i} position={p}>
          <octahedronGeometry args={[0.05 + (i % 3) * 0.015, 0]} />
          <Mat c={c} e={c} ei={1.6} />
        </mesh>
      ))}
    </group>
  );
}

function Moon() {
  const geometry = useMemo(moonGeometry, []);
  return (
    <group>
      <Island c="#2F5D50" soil="#3B3355" />
      <Piglet p={[-0.1, 0, 1.1]} s={1.5} ry={0.5} />
      <Peak p={[-0.5, 0, -0.3]} r={0.85} h={1.6} c="#55608A" snow="#E8ECFF" />
      <Peak p={[0.45, 0, -0.5]} r={0.65} h={1.2} c="#4A5480" snow="#E8ECFF" ry={0.6} />
      <Peak p={[-0.05, 0, 0.35]} r={0.5} h={0.7} c="#3F4A73" snow={false} ry={0.2} />
      <Spruce p={[-1.1, 0, 0.4]} s={0.75} c="#1F4A45" />
      <Spruce p={[1.15, 0, 0.1]} s={0.7} c="#1F4A45" />
      <Spruce p={[-0.75, 0, 0.85]} s={0.55} c="#1F4A45" />
      <Roof a={[0.42, 0.4, 0.3, 0.42]} p={[0.6, 0, 0.8]} r={[0, 1.1, 0]} c="#FFC766" e="#FFA83A" ei={0.9} />
      <pointLight position={[0.6, 0.3, 0.8]} intensity={2.5} distance={2.5} color="#FFB45C" />
      <mesh geometry={geometry} position={[0.85, 2.3, -0.2]} rotation={[0, 0, -0.35]}>
        <Mat c="#FFE9A6" e="#FFE08A" ei={1.1} />
      </mesh>
      <pointLight position={[0.85, 2.3, 0.4]} intensity={9} distance={7} color="#C9D2FF" />
      <Stars />
    </group>
  );
}

const STONES: { r: number; c: string; dx: number; dz: number; ry: number }[] = [
  { r: 0.7, c: '#8E959B', dx: 0, dz: 0, ry: 0.2 },
  { r: 0.58, c: '#A39E93', dx: 0.04, dz: -0.02, ry: 1.1 },
  { r: 0.47, c: '#7F878E', dx: -0.03, dz: 0.03, ry: 2.0 },
  { r: 0.37, c: '#B5ADA0', dx: 0.03, dz: 0.02, ry: 0.7 },
  { r: 0.27, c: '#8C9499', dx: -0.02, dz: -0.02, ry: 2.6 },
  { r: 0.18, c: '#C9BFAF', dx: 0.01, dz: 0.01, ry: 1.5 },
];

function Cairn() {
  const top = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (top.current) top.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.035;
  });
  let y = 0;
  const placed = STONES.map((stone) => {
    const half = stone.r * 0.42;
    y += half;
    const at: V3 = [stone.dx, y, stone.dz];
    y += half * 0.86;
    return { ...stone, at };
  });
  const stone = (s: (typeof placed)[number], i: number, base: V3 = [0, 0, 0]) => (
    <Rock key={i} a={[s.r]} p={[s.at[0] - base[0], s.at[1] - base[1], s.at[2] - base[2]]} r={[0, s.ry, 0]} s={[1, 0.46, 0.86]} c={s.c} />
  );
  const pivot = placed[3].at;
  return (
    <group>
      <Island c="#4E7F6A" soil="#4A4266" />
      <Piglet p={[0.55, 0, 1]} s={1.5} ry={-0.4} />
      {placed.slice(0, 3).map((s, i) => stone(s, i))}
      <group ref={top} position={pivot}>
        {placed.slice(3).map((s, i) => stone(s, i, pivot))}
      </group>
      {Array.from({ length: 7 }, (_, i) => {
        const a = i * 0.9 + 0.3;
        return <Rock key={i} a={[0.06 + (i % 3) * 0.02]} p={[Math.cos(a) * 0.95, 0.03, Math.sin(a) * 0.95]} s={[1, 0.5, 1]} c="#9AA1A6" />;
      })}
      <Spruce p={[-1.05, 0, -0.65]} s={0.9} c="#24564C" />
      <Spruce p={[1.0, 0, -0.75]} s={0.7} c="#24564C" />
      <Fireflies n={8} r={1.2} y={0.9} c="#E9E0FF" />
    </group>
  );
}

function Trembita() {
  const rings = useRipples(3, (mesh, k) => {
    mesh.position.x = 1.5 + k * 0.8;
    mesh.scale.setScalar(0.5 + k * 1.3);
  });
  return (
    <group>
      <Island c="#5F9A63" soil="#4A4266" />
      <Piglet p={[0.05, 0, 0.95]} s={1.7} ry={0.4} />
      <Peak p={[0.2, 0, -0.75]} r={0.75} h={0.9} c="#55608A" snow="#E8ECFF" />
      <Spruce p={[-0.5, 0, -1.0]} s={0.9} c="#24564C" />
      <Spruce p={[1.05, 0, -0.5]} s={0.7} c="#24564C" />
      <Kid p={[-1.05, 0, 0]} s={1.5} c="#B5342B" hat="#2B2B2B" />
      <Box a={[0.035, 1.3, 0.035]} p={[0.5, 0.56, 0]} r={[0.3, 0, 0]} c="#6B4A2E" />
      <Box a={[0.035, 1.3, 0.035]} p={[0.5, 0.56, 0]} r={[-0.3, 0, 0]} c="#6B4A2E" />
      <group position={[0.164, 0.945, 0]} rotation={[0, 0, 0.38]}>
        <Cyl a={[0.15, 0.035, 2.4, 10]} r={[0, 0, -Math.PI / 2]} c="#E7D3A8" e="#8A6A3A" ei={0.5} smooth />
        <Cyl a={[0.25, 0.15, 0.17, 10]} p={[1.28, 0, 0]} r={[0, 0, -Math.PI / 2]} c="#E7D3A8" e="#8A6A3A" ei={0.5} smooth />
        {[-0.8, -0.4, 0, 0.4, 0.8].map((x) => (
          <Torus key={x} a={[0.04 + ((x + 1.2) / 2.4) * 0.115, 0.013, 5, 12]} p={[x, 0, 0]} r={[0, Math.PI / 2, 0]} c="#7A5A3A" />
        ))}
        <group ref={rings}>
          {[0, 1, 2].map((i) => (
            <Torus key={i} a={[0.3, 0.02, 5, 20]} r={[0, Math.PI / 2, 0]} c="#FFE9A6" e="#FFE08A" ei={0.8} o={0.8} />
          ))}
        </group>
      </group>
      <Fireflies n={5} r={1.2} y={1.0} c="#E9E0FF" />
    </group>
  );
}

// ───────────────────────── Проактивність ─────────────────────────

function Rocket() {
  const rocket = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    rocket.current?.position.set(0, 0.55 + Math.sin(t * 2.2) * 0.07, 0);
    if (rocket.current) rocket.current.rotation.z = Math.sin(t * 1.1) * 0.05;
  });
  return (
    <group>
      <Island c="#7CC46A" />
      <Piglet p={[-0.6, 0, 0.95]} s={1.7} ry={0.4} />
      <Cyl a={[0.55, 0.6, 0.08, 12]} p={[0, 0.04, 0]} c="#9AA3A8" />
      <Puffs p={[0, 0.12, 0]} n={7} size={0.17} rise={0.3} spread={0.3} speed={0.3} />
      <group ref={rocket}>
        <Cyl a={[0.3, 0.34, 1.0, 12]} p={[0, 0.75, 0]} c="#F6F1E7" smooth />
        <Cone a={[0.3, 0.5, 12]} p={[0, 1.5, 0]} c="#E5484D" smooth />
        <Cyl a={[0.345, 0.35, 0.1, 12]} p={[0, 0.42, 0]} c="#E5484D" smooth />
        <Torus a={[0.115, 0.032, 6, 16]} p={[0, 0.95, 0.3]} c="#2F6FD6" smooth />
        <Cyl a={[0.1, 0.1, 0.03, 14]} p={[0, 0.95, 0.295]} r={[Math.PI / 2, 0, 0]} c="#BFE3FF" e="#8FCBFF" ei={0.5} smooth />
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 3 + Math.PI / 3, 0]}>
            <Box a={[0.05, 0.4, 0.26]} p={[0, 0.36, 0.42]} r={[-0.3, 0, 0]} c="#E5484D" />
          </group>
        ))}
        <Cyl a={[0.16, 0.22, 0.14, 8]} p={[0, 0.2, 0]} c="#555C62" />
        <group position={[0, 0.14, 0]} rotation={[Math.PI, 0, 0]}>
          <Flame s={1.05} light={4} />
        </group>
      </group>
      <Spruce p={[-1.1, 0, -0.5]} s={0.7} />
      <Kid p={[1.0, 0, 0.5]} c="#2F6FD6" />
      <Kid p={[0.8, 0, 0.8]} s={0.85} c="#F2C230" />
      <Stars c="#FFFFFF" at={[[-0.9, 2.3, 0.4], [0.9, 2.6, -0.3], [0.5, 2.1, 0.9], [-0.5, 2.75, -0.6]]} />
    </group>
  );
}

const SUMMIT_R = 1.15;
const SUMMIT_H = 2.0;
/** Точка на схилі гори: i — крок стежки вгору по спіралі */
const onSlope = (i: number): V3 => {
  const y = 0.15 + i * 0.185;
  const radius = SUMMIT_R * (1 - y / SUMMIT_H) + 0.03;
  const a = i * 0.6 + 0.9;
  return [Math.cos(a) * radius, y, Math.sin(a) * radius];
};

function Summit() {
  return (
    <group>
      <Island c="#8CC56B" />
      <Piglet p={[-0.25, 0, 1.25]} s={1.4} ry={0.6} />
      <Peak p={[0, 0, 0]} r={SUMMIT_R} h={SUMMIT_H} seg={7} c="#7F8C96" />
      <Peak p={[0.95, 0, 0.3]} r={0.5} h={0.7} c="#93A892" snow={false} />
      <Flag p={[0, SUMMIT_H - 0.05, 0]} c="#E5484D" pole={0.6} w={0.44} h={0.27} />
      {Array.from({ length: 9 }, (_, i) => (
        <Ball key={i} a={[0.035, 0]} p={onSlope(i)} c="#F7E9C3" />
      ))}
      <Kid p={onSlope(8.7)} s={0.8} c="#2F6FD6" hat="#F2C230" />
      <Kid p={onSlope(5.4)} s={0.8} c="#F2542D" />
      <Kid p={onSlope(2.2)} s={0.8} c="#3FA66B" />
      <Spruce p={[-1.15, 0, 0.5]} s={0.7} />
      <Spruce p={[-0.9, 0, 0.95]} s={0.55} />
      <Spruce p={[0.4, 0, 1.25]} s={0.6} />
      <Cloud p={[-1.0, 1.5, -0.4]} s={0.6} />
    </group>
  );
}

const CONFETTI = ['#E5484D', '#2F6FD6', '#FFFFFF', '#3FA66B', '#7B5CD6', '#F2542D'];

function Megaphone() {
  const horn = useRef<Group>(null);
  const confetti = useRef<Group>(null);
  const waves = useRipples(
    3,
    (mesh, k) => {
      mesh.position.x = 0.75 + k * 0.75;
      mesh.scale.setScalar(0.5 + k * 1.1);
    },
    0.7
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    horn.current?.position.set(-0.25, 1.2 + Math.sin(t * 1.6) * 0.06, 0);
    if (horn.current) horn.current.rotation.z = 0.28 + Math.sin(t * 1.3) * 0.05;
    confetti.current?.children.forEach((bit, i) => {
      const k = (t * 0.45 + i / 14) % 1;
      const fan = 1 + k * 2.2;
      bit.position.set(0.7 + k * 1.2, ((i % 5) - 2) * 0.11 * fan + (k - k * k) * 0.5 - k * 0.25, (((i * 7) % 5) - 2) * 0.11 * fan);
      bit.rotation.set(t * 3 + i, t * 2 + i * 2, 0);
      bit.scale.setScalar(Math.sin(k * Math.PI));
    });
  });
  return (
    <group>
      <Island c="#7CC46A" />
      <Piglet p={[-0.1, 0, 1]} s={1.7} ry={0.6} />
      <Box a={[1.0, 0.1, 0.7]} p={[-0.25, 0.05, 0.1]} c="#B98D5E" />
      <Kid p={[-0.45, 0.1, 0.15]} s={1.2} c="#2F6FD6" hat="#22313F" />
      <Kid p={[0.75, 0, 0.75]} s={0.85} c="#F2C230" />
      <Kid p={[1.0, 0, 0.45]} s={0.9} c="#3FA66B" />
      <Kid p={[0.95, 0, 0.05]} s={0.8} c="#E5484D" />
      <Spruce p={[-0.9, 0, -0.85]} s={0.8} />
      <group ref={horn}>
        <Cyl a={[0.5, 0.13, 0.95, 18, true]} p={[0.1, 0, 0]} r={[0, 0, -Math.PI / 2]} c="#F2542D" side2 smooth />
        <Torus a={[0.5, 0.045, 8, 24]} p={[0.575, 0, 0]} r={[0, Math.PI / 2, 0]} c="#FFFFFF" smooth />
        <Cyl a={[0.13, 0.17, 0.3, 12]} p={[-0.52, 0, 0]} r={[0, 0, -Math.PI / 2]} c="#22313F" smooth />
        <Box a={[0.1, 0.4, 0.12]} p={[-0.3, -0.32, 0]} r={[0, 0, 0.2]} c="#22313F" />
        <group ref={waves}>
          {[0, 1, 2].map((i) => (
            <Torus key={i} a={[0.3, 0.028, 5, 14, Math.PI * 0.7]} r={[0, 0, -Math.PI * 0.35]} c="#FFFFFF" o={0.85} />
          ))}
        </group>
        <group ref={confetti}>
          {Array.from({ length: 14 }, (_, i) => (
            <Box key={i} a={[0.07, 0.07, 0.015]} c={CONFETTI[i % CONFETTI.length]} />
          ))}
        </group>
      </group>
    </group>
  );
}

/** Сцена за ключем `${цінність}/${варіант}` з registry.ts */
export const VALUE_SCENES: Record<string, ComponentType> = {
  'vilnist/bird': Bird,
  'vilnist/plane': PaperPlane,
  'vilnist/kite': Kite,
  'svidomist/vatra': Vatra,
  'svidomist/compass': Compass,
  'svidomist/candle': Candle,
  'dukhovnist/moon': Moon,
  'dukhovnist/cairn': Cairn,
  'dukhovnist/trembita': Trembita,
  'proaktyvnist/rocket': Rocket,
  'proaktyvnist/summit': Summit,
  'proaktyvnist/megaphone': Megaphone,
};
