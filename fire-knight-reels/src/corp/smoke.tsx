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
