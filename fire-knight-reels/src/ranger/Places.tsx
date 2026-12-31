import React from "react";
import { FONT, noise1, rand } from "../fk/theme";
import { Smoke } from "../shop/fx";

const cl = (x: number) => Math.max(0, Math.min(1, x));

/** Fireworks over a skyline: bursts that open, hang and fade (New Year's Eve). */
export const Fireworks: React.FC<{ t: number; amount: number; x0: number; x1: number; y0: number; y1: number; n?: number }> = ({ t, amount, x0, x1, y0, y1, n = 5 }) => {
  if (amount <= 0) return null;
  const cols = ["#ffd35a", "#ff5a7a", "#6ad1ff", "#9dff8a", "#ff9a3c", "#c79bff"];
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={amount}>
      {Array.from({ length: n }, (_, k) => {
        const period = 46 + 9 * k;
        const cyc = Math.floor((t + k * 17) / period);
        const p = ((t + k * 17) % period) / period;
        const x = x0 + (x1 - x0) * rand(k * 7 + cyc * 13);
        const y = y0 + (y1 - y0) * rand(k * 11 + cyc * 5);
        const R = 60 + 70 * rand(k + cyc * 3);
        const open = 1 - Math.pow(1 - cl(p * 2.2), 3);
        const fade = 1 - cl((p - 0.35) / 0.65);
        const c = cols[(k + cyc) % cols.length];
        return (
          <g key={k} opacity={fade}>
            <circle cx={x} cy={y} r={R * open * 1.3} fill={c} opacity={0.12} style={{ filter: "blur(18px)" }} />
            {Array.from({ length: 18 }, (_, i) => {
              const a = (i / 18) * Math.PI * 2 + k;
              const r = R * open * (0.8 + 0.2 * rand(i + k));
              return <line key={i} x1={x + Math.cos(a) * r * 0.55} y1={y + Math.sin(a) * r * 0.55 + 14 * p} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r + 26 * p * p} stroke={c} strokeWidth={2.6} strokeLinecap="round" />;
            })}
            <circle cx={x} cy={y} r={5 * (1 - p)} fill="#fff" />
          </g>
        );
      })}
    </g>
  );
};

/**
 * The plant from outside, across its yard: a long production building with a north-light roof, a taller
 * process block with two stacks, silos, a pipe bridge, floodlit loading docks with trailers, a wet yard
 * that mirrors the lights. `lit` = the night shift's lights, `dawn` = the morning sky, `fw` = fireworks,
 * `smoke` = a plume from the roof of the main building (the morning after).
 */
export const Exterior: React.FC<{ t: number; lit?: number; dawn?: number; fw?: number; smoke?: number; uid?: string }> = ({ t, lit = 1, dawn = 0, fw = 0, smoke = 0, uid = "ex" }) => {
  const id = (s: string) => `${uid}${s}`;
  const G = 1360; // ground line
  const win = (k: number) => (rand(k * 3.7) < 0.82 ? lit : lit * 0.15);
  return (
    <g>
      <defs>
        <linearGradient id={id("Sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn > 0.5 ? "#0f1c3a" : "#03061a"} />
          <stop offset="0.55" stopColor={dawn > 0.5 ? "#4a4a7a" : "#0b1a4a"} />
          <stop offset="0.85" stopColor={dawn > 0.5 ? "#f08a5a" : "#1c3a7a"} />
          <stop offset="1" stopColor={dawn > 0.5 ? "#ffd08a" : "#2a4f8f"} />
        </linearGradient>
        <linearGradient id={id("Shed")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn > 0.5 ? "#5b6f86" : "#27405f"} />
          <stop offset="1" stopColor={dawn > 0.5 ? "#2c3a4c" : "#101d33"} />
        </linearGradient>
        <linearGradient id={id("Yard")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn > 0.5 ? "#3a3f52" : "#0f1a33"} />
          <stop offset="1" stopColor="#03050b" />
        </linearGradient>
        <radialGradient id={id("Flood")}>
          <stop offset="0" stopColor="#ffe2a6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffb84a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("Silo")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a5273" />
          <stop offset="0.35" stopColor="#8fa6c2" />
          <stop offset="1" stopColor="#1a2a44" />
        </linearGradient>
      </defs>
      <rect x={-600} y={300} width={2300} height={G - 300} fill={`url(#${id("Sky")})`} />
      {/* stars, far city */}
      {dawn < 0.5 && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-200 + rand(i) * 1500} cy={720 + rand(i + 90) * 300} r={0.8 + rand(i + 7) * 1.2} fill="#cfe0ff" opacity={0.3 + 0.6 * rand(i + 40)} />)}
      <Fireworks t={t} amount={fw} x0={60} x1={1020} y0={800} y1={960} />
      {Array.from({ length: 26 }, (_, i) => {
        const h = 30 + rand(i + 3) * 70;
        return <rect key={i} x={-300 + i * 66} y={1150 - h} width={58} height={h + 40} fill={dawn > 0.5 ? "#3a3d63" : "#0a1433"} />;
      })}
      {/* process block and stacks */}
      {[150, 230].map((x, i) => (
        <g key={x}>
          <rect x={x} y={860 - i * 40} width={34} height={330 + i * 40} fill={`url(#${id("Silo")})`} />
          {[0, 1].map((b) => (
            <rect key={b} x={x} y={890 - i * 40 + b * 46} width={34} height={14} fill="#d3322a" />
          ))}
          <circle cx={x + 17} cy={856 - i * 40} r={4} fill="#ff4a3a" style={{ filter: "drop-shadow(0 0 8px #ff4a3a)" }} opacity={0.5 + 0.5 * Math.sin(t * 0.2 + i)} />
        </g>
      ))}
      <rect x={90} y={1060} width={250} height={G - 1060} fill={`url(#${id("Shed")})`} />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={106 + c * 38} y={1082 + r * 46} width={24} height={26} fill="#ffd27a" opacity={0.12 + 0.88 * win(r * 6 + c)} />))}
      {/* silos */}
      {[800, 872, 944].map((x, i) => (
        <g key={x}>
          <rect x={x} y={980} width={62} height={G - 980} fill={`url(#${id("Silo")})`} />
          <path d={`M${x} 980 Q ${x + 31} 944 ${x + 62} 980 Z`} fill="#7f97b5" />
          <rect x={x} y={1040 + i * 8} width={62} height={5} fill="#13233b" opacity={0.6} />
        </g>
      ))}
      <rect x={340} y={1010} width={470} height={16} fill="#40577a" />
      {Array.from({ length: 10 }, (_, i) => (
        <line key={i} x1={352 + i * 48} y1={1026} x2={376 + i * 48} y2={1060} stroke="#40577a" strokeWidth={4} />
      ))}
      {/* main building: north-light roof */}
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${-140 + i * 150} 1150 L${-140 + i * 150} 1096 L${10 + i * 150} 1150 Z`} fill={dawn > 0.5 ? "#6f85a0" : "#2f4c73"} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={-138 + i * 150} y={1100} width={6} height={50} fill="#bfe2ff" opacity={0.2 + 0.7 * lit} style={lit > 0.5 ? { filter: "drop-shadow(0 0 10px #bfe2ff)" } : undefined} />
      ))}
      <rect x={-200} y={1150} width={1500} height={G - 1150} fill={`url(#${id("Shed")})`} />
      <rect x={-200} y={1150} width={1500} height={8} fill="#9fb6d2" opacity={0.5} />
      <rect x={-200} y={1206} width={1500} height={34} fill="#bfe2ff" opacity={0.08 + 0.72 * lit} />
      {Array.from({ length: 40 }, (_, i) => (
        <rect key={i} x={-200 + i * 38} y={1206} width={3} height={34} fill="#13233b" />
      ))}
      <rect x={-200} y={1262} width={1500} height={6} fill="#f08a1c" />
      {/* loading docks with trailers */}
      {[180, 420, 660, 900].map((x, i) => (
        <g key={x}>
          <rect x={x} y={1280} width={120} height={G - 1280} fill="#0c1526" />
          <rect x={x + 8} y={1288} width={104} height={G - 1296} fill="#ffe9bd" opacity={0.06 + 0.5 * lit * (i === 2 ? 0.2 : 1)} />
          <rect x={x + 20} y={1296} width={80} height={G - 1300} fill={["#e9eef2", "#1e6fb8", "#e9eef2", "#c0392b"][i]} />
          <rect x={x + 20} y={1296} width={80} height={6} fill="#fff" opacity={0.5} />
          <circle cx={x + 60} cy={1272} r={90} fill={`url(#${id("Flood")})`} opacity={0.55 * lit} style={{ mixBlendMode: "screen" }} />
          <circle cx={x + 60} cy={1272} r={5} fill="#fff3d0" opacity={0.3 + 0.7 * lit} />
        </g>
      ))}
      {smoke > 0 && <ellipse cx={560} cy={1160} rx={170} ry={40} fill="#050505" opacity={0.8 * smoke} style={{ filter: "blur(12px)" }} />}
      {/* yard: wet tarmac, reflections, fence */}
      <rect x={-600} y={G} width={2300} height={700} fill={`url(#${id("Yard")})`} />
      <g opacity={0.5} style={{ filter: "blur(7px)" }}>
        {[180, 420, 660, 900].map((x) => (
          <rect key={x} x={x + 30} y={G + 6} width={60} height={260} fill="#ffcf7a" opacity={0.5 * lit} />
        ))}
        <rect x={-200} y={G + 30} width={1500} height={50} fill="#bfe2ff" opacity={0.25 * lit} />
        {dawn > 0.5 && <rect x={-200} y={G} width={1500} height={300} fill="#f08a5a" opacity={0.18} />}
      </g>
      {Array.from({ length: 30 }, (_, i) => (
        <line key={i} x1={-120 + i * 46} y1={G + 150} x2={-120 + i * 46} y2={G + 236} stroke="#2b3a52" strokeWidth={4} />
      ))}
      <rect x={-200} y={G + 150} width={1500} height={4} fill="#3a4c69" />
      <rect x={-200} y={G + 190} width={1500} height={3} fill="#3a4c69" />
      {smoke > 0 && <Smoke id={id("Sm")} t={t} amount={smoke} emit={[{ x: 560, y: 1150, w: 220 }]} rise={520} size={110} tone="#2a2c33" />}
      <rect x={-600} y={300} width={2300} height={1800} fill="#02040a" opacity={0.25 * (1 - lit) * (1 - dawn)} />
    </g>
  );
};

/**
 * The owner's desk on New Year's Eve, from their chair: a wide monitor with the plan for 2027, a window
 * behind it with the city and its fireworks, a desk lamp, a keyboard, a cup.
 * `lines` are the rows of the plan; `n` = how many are written (fractions type the next one);
 * `chart` grows the bars; `mark` highlights the last row in gold.
 */
export const Office: React.FC<{ t: number; title: string; lines: string[]; n: number; chart?: number; mark?: number; fw?: number; uid?: string }> = ({ t, title, lines, n, chart = 0, mark = 0, fw = 1, uid = "of" }) => {
  const id = (s: string) => `${uid}${s}`;
  const SX = 170;
  const SY = 880;
  const SW = 740;
  const SH = 392;
  const rowW = chart > 0 ? 380 : SW - 80;
  const acc = ["#3ddc97", "#4aa8ff", "#b58cff", "#F0B242"];
  return (
    <g>
      <defs>
        <linearGradient id={id("Sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#040823" />
          <stop offset="1" stopColor="#1b3f8a" />
        </linearGradient>
        <linearGradient id={id("Desk")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3a22" />
          <stop offset="1" stopColor="#1c110a" />
        </linearGradient>
        <linearGradient id={id("Scr")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0d1830" />
          <stop offset="1" stopColor="#081020" />
        </linearGradient>
        <radialGradient id={id("Lamp")}>
          <stop offset="0" stopColor="#ffd08a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffb04a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("Bar")} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#1f7bff" />
          <stop offset="1" stopColor="#3ddc97" />
        </linearGradient>
      </defs>
      {/* window wall: sky, towers, fireworks, mullions */}
      <rect x={-300} y={560} width={1700} height={760} fill={`url(#${id("Sky")})`} />
      <Fireworks t={t} amount={fw} x0={40} x1={1040} y0={790} y1={900} n={4} />
      {Array.from({ length: 16 }, (_, i) => {
        const h = 90 + rand(i * 2 + 1) * 260;
        const x = -120 + i * 84;
        return (
          <g key={i}>
            <rect x={x} y={1290 - h} width={72} height={h} fill="#070d24" />
            {Array.from({ length: Math.floor(h / 22) }, (_, r) => [0, 1, 2].map((c) => (rand(i * 31 + r * 7 + c) > 0.5 ? <rect key={`${r}${c}`} x={x + 10 + c * 20} y={1290 - h + 10 + r * 22} width={10} height={9} fill={rand(i + r + c) > 0.5 ? "#ffd27a" : "#9fd0ff"} opacity={0.75} /> : null)))}
          </g>
        );
      })}
      {[-20, 350, 720, 1090].map((x) => (
        <rect key={x} x={x} y={560} width={12} height={760} fill="#05070c" />
      ))}
      <rect x={-300} y={1270} width={1700} height={60} fill="#0a0d14" />
      {/* desk */}
      <rect x={-300} y={1320} width={1700} height={700} fill={`url(#${id("Desk")})`} />
      <rect x={-300} y={1320} width={1700} height={5} fill="#a87a4a" opacity={0.6} />
      {/* monitor */}
      <rect x={SX + SW / 2 - 26} y={SY + SH} width={52} height={70} fill="#1a1d22" />
      <rect x={SX + SW / 2 - 150} y={SY + SH + 62} width={300} height={16} rx={8} fill="#23272d" />
      <rect x={SX - 12} y={SY - 12} width={SW + 24} height={SH + 24} rx={18} fill="#0a0b0d" stroke="#2c3138" strokeWidth={2} />
      <rect x={SX} y={SY} width={SW} height={SH} rx={8} fill={`url(#${id("Scr")})`} />
      <text x={SX + 40} y={SY + 62} fontFamily={FONT.sans} fontWeight={700} fontSize={34} letterSpacing={1} fill="#f4f7fb">
        {title}
      </text>
      <rect x={SX + 40} y={SY + 78} width={70} height={5} rx={2} fill="#F0B242" />
      <circle cx={SX + SW - 46} cy={SY + 46} r={7} fill="#3ddc97" />
      {lines.map((ln, i) => {
        const p = cl(n - i);
        if (p <= 0) return null;
        const y = SY + 112 + i * (lines.length > 3 ? 66 : 82);
        const last = i === lines.length - 1 ? mark : 0;
        const c = last > 0 ? "#F0B242" : acc[i % 3];
        const shown = ln.slice(0, Math.ceil(ln.length * cl(p * 1.6)));
        return (
          <g key={i} opacity={cl(p * 4)}>
            <rect x={SX + 40} y={y} width={rowW} height={lines.length > 3 ? 54 : 66} rx={12} fill={last > 0 ? "rgba(240,178,66,0.16)" : "rgba(255,255,255,0.06)"} stroke={last > 0 ? "#F0B242" : "rgba(255,255,255,0.1)"} strokeWidth={last > 0 ? 2.5 : 1} />
            <circle cx={SX + 72} cy={y + (lines.length > 3 ? 27 : 33)} r={13} fill="none" stroke={c} strokeWidth={3} />
            {p > 0.8 && <path d={`M${SX + 65} ${y + (lines.length > 3 ? 27 : 33)} l5 6 l9 -11`} fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />}
            <text x={SX + 100} y={y + (lines.length > 3 ? 37 : 43)} fontFamily={FONT.sans} fontWeight={600} fontSize={lines.length > 3 ? 27 : 30} fill="#eef2f7">
              {shown}
            </text>
            <rect x={SX + 40 + rowW - 130} y={y + (lines.length > 3 ? 23 : 29)} width={104} height={8} rx={4} fill="rgba(255,255,255,0.1)" />
            <rect x={SX + 40 + rowW - 130} y={y + (lines.length > 3 ? 23 : 29)} width={104 * cl((p - 0.4) * 1.7)} height={8} rx={4} fill={c} />
          </g>
        );
      })}
      {chart > 0 && (
        <g>
          <rect x={SX + 450} y={SY + 112} width={250} height={248} rx={12} fill="rgba(255,255,255,0.05)" />
          {[0.3, 0.42, 0.55, 0.72, 0.95].map((h, i) => (
            <rect key={i} x={SX + 474 + i * 43} y={SY + 336 - 180 * h * cl(chart * 1.6 - i * 0.12)} width={28} height={180 * h * cl(chart * 1.6 - i * 0.12)} rx={5} fill={`url(#${id("Bar")})`} />
          ))}
          <path d={`M${SX + 480} ${SY + 290} L${SX + 540} ${SY + 262} L${SX + 590} ${SY + 240} L${SX + 640} ${SY + 196} L${SX + 684} ${SY + 146}`} fill="none" stroke="#F0B242" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cl(chart * 1.3 - 0.3)} />
        </g>
      )}
      <rect x={SX} y={SY} width={SW} height={SH} rx={8} fill="#6aa8ff" opacity={0.05 + 0.02 * noise1(t * 0.3, 2)} />
      {/* screen light on the desk, keyboard, mouse, cup, lamp */}
      <ellipse cx={540} cy={1420} rx={520} ry={110} fill="#4a8cff" opacity={0.16} style={{ filter: "blur(30px)" }} />
      <rect x={330} y={1392} width={420} height={78} rx={12} fill="#15181d" stroke="#2f343b" strokeWidth={2} />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 13 }, (_, c) => <rect key={`${r}${c}`} x={342 + c * 31} y={1401 + r * 16} width={25} height={11} rx={3} fill="#2a2f37" />))}
      <rect x={790} y={1400} width={50} height={78} rx={24} fill="#1b1f25" stroke="#343a42" strokeWidth={2} />
      <ellipse cx={220} cy={1452} rx={46} ry={14} fill="#0a0604" opacity={0.6} />
      <rect x={180} y={1380} width={80} height={70} rx={10} fill="#e9e4da" />
      <ellipse cx={220} cy={1382} rx={40} ry={11} fill="#3a2414" />
      <path d="M260 1396 q 30 6 0 38" fill="none" stroke="#e9e4da" strokeWidth={9} />
      {[0, 1].map((k) => (
        <path key={k} d={`M${208 + k * 22} 1368 q ${8 * Math.sin(t * 0.08 + k)} -22 0 -44`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.18} strokeLinecap="round" />
      ))}
      <ellipse cx={960} cy={1300} rx={260} ry={200} fill={`url(#${id("Lamp")})`} opacity={0.5} style={{ mixBlendMode: "screen" }} />
    </g>
  );
};
