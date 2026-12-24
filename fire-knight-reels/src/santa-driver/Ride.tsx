import React from "react";
import { REAL, noise1, rand } from "../fk/theme";
import { Mirror, StreetDefs } from "./Street";
import { GROUND, Taxi, TaxiProps } from "./Taxi";

/**
 * The taxi driving through the city at night, from the side (world = frame coordinates, the taxi's scale;
 * it stands still in the picture and the road runs past to the right). `s` is the distance in px: what is
 * near goes by as streaks, the lit city far behind almost stands. Every 1900 px a street lamp passes and its
 * light crosses the car. `near` 0..1 is how close the camera is: the city and its lights are far away and must
 * not grow with the zoom, so they give way to the dark.
 */
const mod = (a: number, n: number) => ((a % n) + n) % n;
const LAMP = 1900;

export const Ride: React.FC<{ t: number; s: number; taxi: Omit<TaxiProps, "t">; reflect?: number; near?: number; children?: React.ReactNode }> = ({ t, s, taxi, reflect = 1, near = 0, children }) => {
  const lampX = [0, 1].map((i) => mod(i * LAMP + s, 2 * LAMP) - 1100);
  const pass = Math.max(...lampX.map((x) => Math.max(0, 1 - Math.abs(x - 540) / 620)));
  return (
    <g>
      <StreetDefs />
      <defs>
        <linearGradient id="rdSky" gradientUnits="userSpaceOnUse" x1={0} y1={760} x2={0} y2={1260}>
          <stop offset="0" stopColor="#000" />
          <stop offset="0.6" stopColor="#060a12" />
          <stop offset="1" stopColor="#141b26" />
        </linearGradient>
        <linearGradient id="rdRail" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#565c63" />
          <stop offset="0.12" stopColor="#23272c" />
          <stop offset="1" stopColor="#0c0e10" />
        </linearGradient>
        <linearGradient id="rdFloor" gradientUnits="userSpaceOnUse" x1={0} y1={GROUND + 60} x2={0} y2={GROUND + 360}>
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id="rdPool">
          <stop offset="0" stopColor={REAL.sodium} stopOpacity="0.5" />
          <stop offset="1" stopColor={REAL.sodium} stopOpacity="0" />
        </radialGradient>
        <filter id="rdRun" x="-60%" y="-20%" width="220%" height="140%">
          <feGaussianBlur stdDeviation="46 1.6" />
        </filter>
      </defs>
      <rect x={-900} y={300} width={2900} height={990} fill="url(#rdSky)" />
      {/* the city, far off and out of focus */}
      <g filter="url(#stFocus)" opacity={1 - 0.94 * near}>
        {Array.from({ length: 34 }, (_, i) => {
          const w = 60 + 70 * rand(i + 5);
          const h = 60 + 150 * rand(i + 40) * rand(i + 77);
          const x = mod(i * 92 + s * 0.035, 3100) - 950;
          return (
            <g key={i}>
              <rect x={x} y={1226 - h} width={w} height={h} fill="#0a0e15" />
              {Array.from({ length: 7 }, (_, q) => (rand(i * 9 + q) > 0.5 ? <rect key={q} x={x + 8 + (q % 4) * 15} y={1236 - h + 14 * Math.floor(q / 4) + 10 * rand(i + q)} width={6} height={8} fill="#ffcb7c" opacity={0.4 + 0.4 * rand(i + q * 3)} /> : null))}
            </g>
          );
        })}
      </g>
      {/* the lights between: soft discs that drift */}
      <g style={{ mixBlendMode: "screen" }} opacity={1 - 0.72 * near}>
        {Array.from({ length: 22 }, (_, i) => {
          const x = mod(i * 171 + s * (0.1 + 0.05 * rand(i)), 3300) - 1000;
          const c = ["#ffb85a", "#ffd9a0", "#ff6a4a", "#ffc46e", "#9cc4ff"][i % 5];
          return <circle key={i} cx={x} cy={1120 + 90 * rand(i + 11)} r={8 + 15 * rand(i + 31)} fill={c} opacity={0.2 + 0.16 * rand(i + 60)} />;
        })}
      </g>
      {/* the median: a dark rail whose marks have become streaks */}
      <rect x={-900} y={1206} width={2900} height={74} fill="url(#rdRail)" />
      <g filter="url(#rdRun)">
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={mod(i * 620 + s, 3720) - 1300} y={1226} width={240} height={20} fill="#c9a64a" opacity={0.42} />
        ))}
      </g>
      <rect x={-900} y={1280} width={2900} height={900} fill="url(#stRoad)" />
      {/* the lamp's light on the road, and the lane line */}
      <g style={{ mixBlendMode: "screen" }}>
        {lampX.map((x, i) => (
          <g key={i}>
            <ellipse cx={x} cy={1318} rx={520} ry={92} fill="url(#rdPool)" />
            <ellipse cx={x} cy={1130} rx={330} ry={230} fill="url(#rdPool)" opacity={0.32} />
          </g>
        ))}
      </g>
      <g filter="url(#rdRun)">
        {Array.from({ length: 4 }, (_, i) => (
          <rect key={i} x={mod(i * 1150 + s * 1.12, 4600) - 1700} y={1438} width={520} height={11} fill="#f2f2ee" opacity={0.6} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={`w${i}`} x={mod(i * 540 + s * 1.05, 3780) - 1300} y={1330 + 60 * rand(i)} width={200} height={4} fill="#ffdba6" opacity={0.18} />
        ))}
      </g>
      {reflect > 0 && (
        <Mirror id="mrR" t={t * 5} x0={40} x1={1040} ripple={1.5} o={0.38 * reflect}>
          <Taxi t={t} {...taxi} inner={0} beam={0} xf={0} xb={0} />
        </Mirror>
      )}
      <Taxi t={t} wheel={(-s / 58) * (180 / Math.PI) * 0.21} bob={1} {...taxi} />
      {/* the lamp's light crossing the roof */}
      {pass > 0 && !(taxi.xf || taxi.xb) && <ellipse cx={540} cy={1010 + 3 * noise1(t * 0.2, 3)} rx={400} ry={70} fill="url(#rdPool)" opacity={0.5 * pass} style={{ mixBlendMode: "screen" }} />}
      {/* the road falls off to dark towards the viewer (a gradient: a flat overlay left a step across the road) */}
      <rect x={-900} y={GROUND + 60} width={2900} height={940} fill="url(#rdFloor)" />
      {children}
    </g>
  );
};
