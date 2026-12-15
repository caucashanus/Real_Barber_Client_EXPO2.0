import React, { useMemo } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  FeGaussianBlur,
  Filter,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function ClassicArt({ id }: { id: string }) {
  return (
    <Svg
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      width="100%"
      height="100%"
      viewBox="0 0 317 200"
      preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={`${id}a`} x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor="#a855f7" stopOpacity="0" />
          <Stop offset="0.45" stopColor="#c084fc" stopOpacity="0.85" />
          <Stop offset="1" stopColor="#f5e8ff" stopOpacity="0.95" />
        </LinearGradient>
        <LinearGradient id={`${id}b`} x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor="#7c3aed" stopOpacity="0" />
          <Stop offset="1" stopColor="#7c3aed" stopOpacity="0.7" />
        </LinearGradient>
        <Filter id={`${id}g`} x="-20%" y="-20%" width="140%" height="140%">
          <FeGaussianBlur stdDeviation="6" />
        </Filter>
      </Defs>
      <Path d="M90 210 C 170 170, 230 120, 330 20 L 330 210 Z" fill={`url(#${id}b)`} opacity="0.55" />
      <Path
        d="M110 215 C 190 175, 250 110, 330 50"
        stroke={`url(#${id}a)`}
        strokeWidth="18"
        fill="none"
        opacity="0.7"
      />
      <Path d="M110 215 C 190 175, 250 110, 330 50" stroke={`url(#${id}a)`} strokeWidth="3" fill="none" />
      <Path
        d="M150 215 C 220 185, 270 135, 330 95"
        stroke={`url(#${id}a)`}
        strokeWidth="1.2"
        fill="none"
        opacity="0.6"
      />
      <Path
        d="M60 215 C 160 160, 220 90, 300 -10"
        stroke="#c084fc"
        strokeWidth="0.8"
        fill="none"
        opacity="0.35"
      />
    </Svg>
  );
}

export function ChristmasArt({ id }: { id: string }) {
  const { needles, lights } = useMemo(() => {
    const rnd = seeded(42);
    const branches = [
      { p0: [330, 40], p1: [250, 80], p2: [175, 150], len: 15 },
      { p0: [270, 72], p1: [250, 30], p2: [215, 20], len: 11 },
      { p0: [225, 112], p1: [235, 165], p2: [205, 210], len: 11 },
      { p0: [300, 55], p1: [310, 120], p2: [290, 175], len: 10 },
    ];
    const needles: { x1: number; y1: number; x2: number; y2: number; o: number }[] = [];
    for (const b of branches) {
      const steps = 46;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const x = (1 - t) ** 2 * b.p0[0] + 2 * (1 - t) * t * b.p1[0] + t ** 2 * b.p2[0];
        const y = (1 - t) ** 2 * b.p0[1] + 2 * (1 - t) * t * b.p1[1] + t ** 2 * b.p2[1];
        const dx = 2 * (1 - t) * (b.p1[0] - b.p0[0]) + 2 * t * (b.p2[0] - b.p1[0]);
        const dy = 2 * (1 - t) * (b.p1[1] - b.p0[1]) + 2 * t * (b.p2[1] - b.p1[1]);
        const ang = Math.atan2(dy, dx);
        const len = b.len * (1 - t * 0.45) * (0.8 + rnd() * 0.4);
        for (const side of [-1, 1]) {
          const a = ang + side * (0.75 + rnd() * 0.25);
          needles.push({
            x1: x,
            y1: y,
            x2: x + Math.cos(a) * len,
            y2: y + Math.sin(a) * len,
            o: 0.55 + rnd() * 0.45,
          });
        }
      }
    }
    const lights = Array.from({ length: 14 }, () => ({
      x: 150 + rnd() * 170,
      y: 5 + rnd() * 190,
      r: 1.2 + rnd() * 2,
    }));
    return { needles, lights };
  }, []);

  return (
    <Svg
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      width="100%"
      height="100%"
      viewBox="0 0 317 200"
      preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={`${id}n`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#5f9a5c" />
          <Stop offset="1" stopColor="#1f5132" />
        </LinearGradient>
        <RadialGradient id={`${id}l`}>
          <Stop offset="0" stopColor="#fff4c2" />
          <Stop offset="0.35" stopColor="#ffc861" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#ff9f1c" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <G stroke={`url(#${id}n)`} strokeWidth="1.1" strokeLinecap="round">
        {needles.map((n, i) => (
          <Line key={i} x1={n.x1} y1={n.y1} x2={n.x2} y2={n.y2} opacity={n.o} />
        ))}
      </G>
      <Path d="M330 40 Q250 80 175 150" stroke="#4a3220" strokeWidth="1.6" fill="none" opacity="0.8" />
      {lights.map((l, i) => (
        <G key={i}>
          <Circle cx={l.x} cy={l.y} r={l.r * 2.8} fill={`url(#${id}l)`} />
          <Circle cx={l.x} cy={l.y} r={l.r * 0.6} fill="#fff8dc" />
        </G>
      ))}
    </Svg>
  );
}

export function BirthdayArt({ id }: { id: string }) {
  const confetti = useMemo(() => {
    const rnd = seeded(7);
    const colors = ['#f9a8d4', '#c084fc', '#fde68a', '#67e8f9', '#f0abfc'];
    return Array.from({ length: 34 }, () => ({
      x: 120 + rnd() * 200,
      y: rnd() * 200,
      w: 2 + rnd() * 4,
      h: 4 + rnd() * 6,
      rot: rnd() * 180,
      c: colors[Math.floor(rnd() * colors.length)] ?? '#f9a8d4',
      round: rnd() > 0.65,
    }));
  }, []);

  return (
    <Svg
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      width="100%"
      height="100%"
      viewBox="0 0 317 200"
      preserveAspectRatio="xMidYMid slice">
      <Defs>
        <RadialGradient id={`${id}b1`} cx="0.35" cy="0.3">
          <Stop offset="0" stopColor="#fbcfe8" />
          <Stop offset="0.5" stopColor="#ec4899" />
          <Stop offset="1" stopColor="#831843" />
        </RadialGradient>
        <RadialGradient id={`${id}b2`} cx="0.35" cy="0.3">
          <Stop offset="0" stopColor="#ede9fe" />
          <Stop offset="0.5" stopColor="#a855f7" />
          <Stop offset="1" stopColor="#4c1d95" />
        </RadialGradient>
        <LinearGradient id={`${id}s`} x1="0" x2="1">
          <Stop offset="0" stopColor="#f0abfc" stopOpacity="0" />
          <Stop offset="1" stopColor="#f0abfc" />
        </LinearGradient>
      </Defs>
      <Path
        d="M140 210 C 170 150, 230 190, 250 130 S 300 90, 330 110"
        stroke={`url(#${id}s)`}
        strokeWidth="2"
        fill="none"
        opacity="0.7"
      />
      <Path
        d="M170 -5 C 200 40, 250 10, 270 50 S 320 70, 330 40"
        stroke="#fde68a"
        strokeWidth="1.3"
        fill="none"
        opacity="0.45"
      />
      <G opacity="0.95">
        <Path d="M262 112 q -4 30 6 60" stroke="#fbcfe8" strokeWidth="0.8" fill="none" opacity="0.6" />
        <Ellipse cx="262" cy="88" rx="20" ry="24" fill={`url(#${id}b1)`} />
        <Path d="M259 111 l3 4 3 -4 z" fill="#9d174d" />
        <Path d="M296 128 q 3 28 -6 55" stroke="#ddd6fe" strokeWidth="0.8" fill="none" opacity="0.6" />
        <Ellipse cx="296" cy="106" rx="17" ry="21" fill={`url(#${id}b2)`} />
        <Path d="M293 126 l3 4 3 -4 z" fill="#5b21b6" />
        <Ellipse cx="255" cy="78" rx="5" ry="8" fill="#fff" opacity="0.35" />
        <Ellipse cx="290" cy="97" rx="4" ry="6.5" fill="#fff" opacity="0.3" />
      </G>
      {confetti.map((c, i) =>
        c.round ? (
          <Circle key={i} cx={c.x} cy={c.y} r={c.w / 1.6} fill={c.c} opacity="0.8" />
        ) : (
          <Rect
            key={i}
            x={c.x}
            y={c.y}
            width={c.w}
            height={c.h}
            rx="0.8"
            fill={c.c}
            opacity="0.8"
            rotation={c.rot}
            origin={`${c.x}, ${c.y}`}
          />
        )
      )}
    </Svg>
  );
}