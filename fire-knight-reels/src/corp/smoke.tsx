import React from "react";
import { REAL, noise1, rand } from "../fk/theme";

/**
 * Smoke leaving a gap: puffs come out of the rectangle `from` quickly, slow down, rise `rise` px and
 * are carried `drift` px sideways (negative = left), swelling and thinning as they go. Lighter and
 * tighter than the room-filling `Smoke` in shop/fx, so it reads as smoke against a mid-grey wall or a
 * steel door. `warm` 0..1 tints the youngest puffs with the fire behind the gap.
 */
export const Wisps: React.FC<{
  id: string;
  t: number;
  amount: number;
  from: { x: number; y: number; w: number; h?: number };
  rise?: number;
  drift?: number;
  size?: number;
  n?: number;
  tone?: string;
  warm?: number;
  curl?: number;
}> = ({ id, t, amount, from, rise = 300, drift = 0, size = 40, n = 28, tone = "#a9acb2", warm = 0, curl = 1 }) => {
  if (amount <= 0) return null;
  const a = Math.min(1.6, amount);
  const puffs: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const s = i * 5.31 + from.x * 0.013 + from.y * 0.007 + 7;
    const life = 76 + rand(s) * 56;
    const age = ((t + rand(s + 1) * life) % life) / life;
    const e = 1 - (1 - age) * (1 - age);
    const x = from.x + (rand(s + 2) - 0.5) * from.w + drift * e * (0.6 + 0.8 * rand(s + 4)) + noise1(t * 0.021 + s, 3) * 26 * age * curl;
    const y = from.y + (rand(s + 3) - 0.5) * (from.h ?? 0) - rise * e * (0.55 + 0.75 * rand(s + 5)) + noise1(t * 0.017 + s, 9) * 12 * age * curl;
    const r = size * (0.32 + 1.05 * age) * (0.8 + 0.4 * rand(s + 6));
    const o = Math.pow(Math.sin(Math.PI * Math.min(1, age * 1.12)), 0.8) * 0.34 * a;
    puffs.push(<ellipse key={i} cx={x} cy={y} rx={r * 1.12} ry={r * 0.86} fill={tone} opacity={o} />);
    if (warm > 0 && age < 0.3) puffs.push(<ellipse key={`w${i}`} cx={x} cy={y} rx={r * 1.12} ry={r * 0.86} fill={REAL.fireOrange} opacity={o * warm * (1 - age / 0.3) * 0.7} />);
  }
  return (
    <g filter={`url(#${id}B)`}>
      <defs>
        <filter id={`${id}B`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation={size * 0.3} />
        </filter>
      </defs>
      {puffs}
    </g>
  );
};

/**
 * Thin smoke as threads, the way it leaves a smoulder or creeps round a shut door: each thread starts at a
 * point of `from`, climbs `rise` px, leans `drift` px with the draught, widens to about `width` px either
 * side and thins out; a slow wave travels up it. Where `Wisps` gives puffs (smoke with a fire behind it),
 * this gives the first smoke, the kind that is smelt before it is seen. Lighter than what it crosses.
 */
export const Threads: React.FC<{
  id: string;
  t: number;
  amount: number;
  from: { x: number; y: number; w: number; h?: number };
  rise?: number;
  drift?: number;
  width?: number;
  n?: number;
  tone?: string;
  sway?: number;
}> = ({ id, t, amount, from, rise = 260, drift = 60, width = 18, n = 7, tone = "#dcdfe3", sway = 1 }) => {
  if (amount <= 0) return null;
  const a = Math.min(1.5, amount);
  const K = 20;
  const defs: React.ReactNode[] = [];
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const s = i * 7.13 + from.x * 0.011 + from.y * 0.006 + 3;
    const bx = from.x + (rand(s) - 0.5) * from.w;
    const by = from.y + (rand(s + 1) - 0.5) * (from.h ?? 0);
    const len = rise * (0.65 + 0.7 * rand(s + 2));
    const lean = drift * (0.5 + rand(s + 3));
    const ph = rand(s + 4) * 6.283;
    const wide = 0.8 + 0.4 * rand(s + 5);
    const breathe = 0.72 + 0.28 * Math.sin(t * 0.035 + ph * 2);
    const L: string[] = [];
    const R: string[] = [];
    for (let k = 0; k <= K; k++) {
      const u = k / K;
      const wob = (Math.sin(u * 4.6 + ph - t * 0.05) * (8 + 30 * u) + Math.sin(u * 9.3 + ph * 1.7 - t * 0.083) * 7 * u) * u * sway;
      const x = bx + lean * Math.pow(u, 1.25) + wob;
      const y = by - len * u;
      const hw = width * (0.08 + 0.92 * Math.pow(u, 0.8)) * wide;
      L.push(`${(x - hw).toFixed(1)} ${y.toFixed(1)}`);
      R.push(`${(x + hw).toFixed(1)} ${y.toFixed(1)}`);
    }
    defs.push(
      <linearGradient key={i} id={`${id}G${i}`} gradientUnits="userSpaceOnUse" x1={0} y1={by} x2={0} y2={by - len}>
        <stop offset="0" stopColor={tone} stopOpacity="0" />
        <stop offset="0.1" stopColor={tone} stopOpacity="1" />
        <stop offset="0.5" stopColor={tone} stopOpacity="0.5" />
        <stop offset="1" stopColor={tone} stopOpacity="0" />
      </linearGradient>,
    );
    out.push(<path key={i} d={`M${L.join(" L")} L${R.reverse().join(" L")} Z`} fill={`url(#${id}G${i})`} opacity={Math.min(1, 0.52 * a * breathe)} />);
  }
  return (
    <g filter={`url(#${id}B)`}>
      <defs>
        <filter id={`${id}B`} x="-60%" y="-30%" width="220%" height="160%">
          <feGaussianBlur stdDeviation={Math.max(1.2, width * 0.2)} />
        </filter>
        {defs}
      </defs>
      {out}
    </g>
  );
};
