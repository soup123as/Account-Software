import React from "react";
import { FONT, noise1 } from "../fk/theme";

/**
 * The owner's desk from above, late on 31 December (about 14 px = 1 cm): an open planner under a desk
 * lamp, a pen, a glass of chai and a calculator. The left page is December with the 31st ringed; the
 * right page is whatever is being planned. `lines` write themselves one after another (`n` = how many
 * are written, fractions write the next one), `chart` draws the sales bars, `mark` runs a highlighter
 * over the last line. Top view, because everything here lies flat. The handwriting is illustrative.
 */
export const PAGE = { x: 735, y: 1060 };
export type PlannerProps = { t: number; title: string; lines: string[]; n: number; chart?: number; mark?: number; uid?: string };

const INK = "#1f3f8c";
export const Planner: React.FC<PlannerProps> = ({ t, title, lines, n, chart = 0, mark = 0, uid = "pl" }) => {
  const id = (s: string) => `${uid}${s}`;
  const L = 150;
  const T = 800;
  const PW = 390;
  const PH = 540;
  const RX = L + PW + 10; // right page x
  const lamp = 0.94 + 0.06 * noise1(t * 0.05, 4);
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  return (
    <g>
      <defs>
        <linearGradient id={id("Wood")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a2416" />
          <stop offset="1" stopColor="#20130b" />
        </linearGradient>
        <radialGradient id={id("Lamp")} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0.25" />
          <stop offset="1" stopColor="#000" stopOpacity="0.9" />
        </radialGradient>
        <linearGradient id={id("Page")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f4efe2" />
          <stop offset="1" stopColor="#e6dfcd" />
        </linearGradient>
      </defs>
      <rect x={-400} y={300} width={1900} height={1900} fill={`url(#${id("Wood")})`} />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M-400 ${420 + i * 110} C 200 ${400 + i * 110 + 20 * noise1(i, 1)}, 800 ${440 + i * 110}, 1500 ${415 + i * 110}`} fill="none" stroke="#150c06" strokeWidth={2} opacity={0.5} />
      ))}

      {/* planner */}
      <rect x={L - 14} y={T - 12} width={PW * 2 + 38} height={PH + 26} rx={14} fill="#1b2a44" />
      <rect x={L - 6} y={T + 8} width={PW * 2 + 26} height={PH + 6} rx={8} fill="#000" opacity={0.35} />
      <rect x={L} y={T} width={PW} height={PH} rx={6} fill={`url(#${id("Page")})`} />
      <rect x={RX} y={T} width={PW} height={PH} rx={6} fill="#f4efe2" />
      <rect x={L + PW - 4} y={T} width={18} height={PH} fill="#b9b19c" opacity={0.7} />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={L + PW + 5} cy={T + 40 + i * 58} r={7} fill="#30343a" />
      ))}

      {/* left page: December */}
      <text x={L + 30} y={T + 62} fontFamily={FONT.sans} fontWeight={700} fontSize={30} letterSpacing={3} fill="#b3261e">
        DECEMBER 2026
      </text>
      {days.map((d) => {
        const c = (d + 1) % 7;
        const r = Math.floor((d + 1) / 7);
        const x = L + 52 + c * 48;
        const y = T + 130 + r * 72;
        return (
          <text key={d} x={x} y={y} textAnchor="middle" fontFamily={FONT.sans} fontWeight={d === 31 ? 700 : 500} fontSize={28} fill={d === 31 ? "#b3261e" : "#4a4640"}>
            {d}
          </text>
        );
      })}
      <ellipse cx={L + 52 + 4 * 48} cy={T + 120 + 4 * 72} rx={30} ry={26} fill="none" stroke="#b3261e" strokeWidth={4} transform={`rotate(-8 ${L + 52 + 4 * 48} ${T + 120 + 4 * 72})`} />

      {/* right page */}
      <text x={RX + 34} y={T + 66} fontFamily={FONT.sans} fontWeight={700} fontSize={34} letterSpacing={2} fill="#1b1b1b">
        {title}
      </text>
      <line x1={RX + 34} y1={T + 82} x2={RX + PW - 34} y2={T + 82} stroke="#1b1b1b" strokeWidth={3} />
      {Array.from({ length: 6 }, (_, i) => (
        <line key={i} x1={RX + 34} y1={T + 160 + i * 66} x2={RX + PW - 34} y2={T + 160 + i * 66} stroke="#b9b19c" strokeWidth={1.5} />
      ))}
      {lines.map((ln, i) => {
        const p = Math.max(0, Math.min(1, n - i));
        if (p <= 0) return null;
        const y = T + 150 + i * 66;
        const last = i === lines.length - 1;
        return (
          <g key={i}>
            <clipPath id={id(`L${i}`)}>
              <rect x={RX + 30} y={y - 50} width={(PW - 60) * p} height={64} />
            </clipPath>
            {last && mark > 0 && <rect x={RX + 60} y={y - 36} width={(PW - 120) * mark} height={44} rx={6} fill="#f7dc4a" opacity={0.75} />}
            <g clipPath={`url(#${id(`L${i}`)})`}>
              <circle cx={RX + 46} cy={y - 12} r={5} fill={INK} />
              <text x={RX + 66} y={y} fontFamily={FONT.sans} fontWeight={600} fontStyle="italic" fontSize={31} fill={INK} transform={`rotate(-1.2 ${RX + 66} ${y})`}>
                {ln}
              </text>
            </g>
          </g>
        );
      })}
      {chart > 0 && (
        <g>
          {[0, 1, 2, 3].map((i) => {
            const h = (46 + i * 34) * Math.max(0, Math.min(1, chart * 4 - i));
            return <rect key={i} x={RX + 60 + i * 66} y={T + PH - 44 - h} width={42} height={h} fill={INK} opacity={0.85} />;
          })}
          <line x1={RX + 44} y1={T + PH - 44} x2={RX + PW - 50} y2={T + PH - 44} stroke={INK} strokeWidth={3} />
          {chart > 0.8 && <path d={`M${RX + 60} ${T + PH - 110} L${RX + 300} ${T + PH - 215} M${RX + 300} ${T + PH - 215} l-26 2 M${RX + 300} ${T + PH - 215} l-8 24`} fill="none" stroke="#b3261e" strokeWidth={5} strokeLinecap="round" opacity={(chart - 0.8) * 5} />}
        </g>
      )}

      {/* pen, chai, calculator */}
      <g transform="rotate(-24 880 1420)">
        <rect x={760} y={1410} width={230} height={18} rx={9} fill="#11161c" />
        <rect x={760} y={1410} width={46} height={18} rx={9} fill="#c9a23a" />
        <path d="M990 1412 L1016 1419 L990 1426 Z" fill="#c9ced3" />
      </g>
      <g>
        <circle cx={228} cy={1500} r={66} fill="#000" opacity={0.35} />
        <circle cx={220} cy={1490} r={62} fill="#d9e2e6" opacity={0.35} />
        <circle cx={220} cy={1490} r={52} fill="#a4642e" />
        <circle cx={220} cy={1490} r={52} fill="none" stroke="#e9eef0" strokeWidth={5} opacity={0.7} />
        <ellipse cx={204} cy={1474} rx={18} ry={9} fill="#d79a5c" opacity={0.6} />
      </g>
      <g>
        <rect x={420} y={1420} width={210} height={300} rx={16} fill="#22262b" />
        <rect x={438} y={1438} width={174} height={62} rx={6} fill="#9fb59a" />
        <text x={600} y={1484} textAnchor="end" fontFamily={FONT.sans} fontWeight={700} fontSize={40} fill="#1c2a1a">
          2027
        </text>
        {[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={440 + c * 44} y={1518 + r * 48} width={36} height={38} rx={6} fill={c === 3 ? "#c9741e" : "#4a5058"} />))}
      </g>

      <rect x={-400} y={300} width={1900} height={1900} fill={`url(#${id("Lamp")})`} opacity={lamp} />
    </g>
  );
};
