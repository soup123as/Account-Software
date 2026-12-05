import React from "react";
import { REAL, noise1, rand } from "../fk/theme";

/**
 * The office tower from the street, before and just after sunrise (world = frame coordinates).
 * A twelve-storey curtain-wall block (bays 70 px, storeys 62 px) between a lower neighbour and a slim
 * tower, with a lobby and street trees at its foot. `day` 0 = blue hour, 1 = early morning sun;
 * `lit` 0..1 switches the office floors on; `hot` 0..1 is an unexplained warm glow behind the louvres
 * of a service room low on the right (GLOW). CONF is the meeting room's window.
 */
const X0 = 330;
const Y0 = 822;
const BAY = 70;
const FLR = 62;
const NB = 6;
const NF = 12;
export const GLOW = { x: X0 + 5 * BAY + 35, y: Y0 + 9 * FLR + 34 };
export const CONF = { x: X0 + 2 * BAY + 35, y: Y0 + 3 * FLR + 34 };

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** Blend two hex colours. */
export const mix = (a: string, b: string, p: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, p)))).join(",")})`;
};

export const Tower: React.FC<{ t: number; day?: number; lit?: number; hot?: number }> = ({ t, day = 0, lit = 0.15, hot = 0 }) => {
  const d = day;
  const pulse = 0.72 + 0.28 * Math.sin(t * 0.21) + 0.08 * noise1(t * 0.5, 4);
  const cells: React.ReactNode[] = [];
  const glows: React.ReactNode[] = [];
  for (let fl = 0; fl < NF; fl++) {
    for (let b = 0; b < NB; b++) {
      const x = X0 + b * BAY + 4;
      const y = Y0 + fl * FLR + 12;
      const s = fl * 17 + b * 5.3;
      const isGlow = fl === 9 && b === 5;
      const conf = fl === 3 && b >= 1 && b <= 3;
      // floors come on from the lobby up, the meeting room first of all
      const on = isGlow ? 0 : Math.max(0, Math.min(1, (lit * 1.5 - rand(s) * 0.9 - (NF - fl) * 0.022 + (conf ? 0.6 : 0)) * 5));
      const warm = rand(s + 2) > 0.45;
      cells.push(
        <g key={`${fl}-${b}`}>
          <rect x={x} y={y} width={62} height={44} fill="url(#twGlass)" />
          <rect x={x} y={y} width={62} height={44} fill={mix("#0a1220", "#f0c08a", 0.5)} opacity={0.05 + d * 0.16 * rand(s + 7)} />
          {isGlow ? (
            <g>
              <rect x={x} y={y} width={62} height={44} fill="#14161a" />
              <rect x={x} y={y} width={62} height={44} fill={REAL.fireOrange} opacity={hot * 0.55 * pulse} />
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <g key={i}>
                  <rect x={x} y={y + 2 + i * 6.2} width={62} height={3.6} fill="#23262b" />
                  <rect x={x} y={y + 2 + i * 6.2} width={62} height={1} fill={hot > 0.05 ? REAL.fireYellow : "#fff"} opacity={hot > 0.05 ? 0.5 * hot * pulse : 0.14} />
                </g>
              ))}
            </g>
          ) : (
            on > 0 && (
              <g opacity={on}>
                <rect x={x} y={y} width={62} height={44} fill={warm ? "#f3d9a6" : "#d9e7f5"} opacity={0.82} />
                <rect x={x} y={y + 5} width={62} height={3} fill="#fff" opacity={0.75} />
                <rect x={x + 8 + rand(s + 4) * 30} y={y + 24} width={14} height={20} fill="#3a2f26" opacity={0.5} />
                <rect x={x} y={y + 34} width={62} height={10} fill="#5a4a3a" opacity={0.35} />
              </g>
            )
          )}
          <rect x={x} y={y} width={62} height={44} fill="url(#twSheen)" opacity={0.5 + 0.5 * d} />
        </g>,
      );
      if (on > 0.5 && !isGlow) glows.push(<rect key={`g${fl}-${b}`} x={x - 6} y={y - 6} width={74} height={56} fill={warm ? "#ffd9a0" : "#cfe4ff"} opacity={0.1 * on} />);
    }
  }
  const skyTop = mix("#03050a", "#0a1626", d);
  const skyMid = mix("#0a1424", "#1f4666", d);
  const skyLow = mix("#2b2233", "#d8935a", d);
  return (
    <g>
      <defs>
        <linearGradient id="twSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="0.55" stopColor={skyMid} />
          <stop offset="1" stopColor={skyLow} />
        </linearGradient>
        <linearGradient id="twGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix("#0c1622", "#1a3247", d)} />
          <stop offset="1" stopColor={mix("#070b12", "#0f1c2a", d)} />
        </linearGradient>
        <linearGradient id="twSheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cfe6ff" stopOpacity="0.16" />
          <stop offset="0.45" stopColor="#cfe6ff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#cfe6ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="twBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1c2026" />
          <stop offset="0.8" stopColor="#252a31" />
          <stop offset="1" stopColor={mix("#2a2f36", "#8a6a4a", d)} />
        </linearGradient>
        <radialGradient id="twSun" gradientUnits="userSpaceOnUse" cx={960} cy={1600} r={900}>
          <stop offset="0" stopColor="#ffd9a0" stopOpacity={0.15 + 0.6 * d} />
          <stop offset="0.4" stopColor="#f0a060" stopOpacity={0.05 + 0.22 * d} />
          <stop offset="1" stopColor="#f0a060" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="twNight" gradientUnits="userSpaceOnUse" cx={560} cy={1260} r={1000}>
          <stop offset="0" stopColor="#020308" stopOpacity={0.1 - 0.08 * d} />
          <stop offset="0.5" stopColor="#020308" stopOpacity={0.42 - 0.2 * d} />
          <stop offset="1" stopColor="#020308" stopOpacity={0.92 - 0.2 * d} />
        </radialGradient>
        <radialGradient id="twHot">
          <stop offset="0" stopColor={REAL.fireYellow} stopOpacity="0.85" />
          <stop offset="0.4" stopColor={REAL.fireOrange} stopOpacity="0.4" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="twLobby">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <filter id="twSoft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <pattern id="twRib" width="56" height="46" patternUnits="userSpaceOnUse">
          <rect width="56" height="46" fill="#15181d" />
          <rect x="3" y="8" width="50" height="22" fill="#0b111a" />
          <rect x="3" y="8" width="50" height="2" fill="#cfe6ff" opacity="0.1" />
        </pattern>
        <pattern id="twFin" width="25" height="52" patternUnits="userSpaceOnUse">
          <rect width="25" height="52" fill="#0d131c" />
          <rect x="0" y="0" width="5" height="52" fill="#1f242b" />
          <rect x="0" y="44" width="25" height="8" fill="#191d23" />
        </pattern>
      </defs>
      {/* sky, sun on the horizon, far skyline */}
      <rect x={-400} y={200} width={1880} height={1500} fill="url(#twSky)" />
      <rect x={-400} y={200} width={1880} height={1500} fill="url(#twSun)" />
      <g fill={mix("#0c1220", "#3a4a5c", d)} opacity={0.9}>
        <rect x={-120} y={1260} width={150} height={400} />
        <rect x={40} y={1180} width={90} height={480} />
        <rect x={150} y={1320} width={130} height={340} />
        <rect x={770} y={1240} width={70} height={420} />
        <rect x={1000} y={1150} width={120} height={520} />
        <rect x={1130} y={1300} width={180} height={360} />
        <polygon points="1000,1150 1060,1090 1120,1150" />
      </g>
      {/* the lower neighbour and the slim tower */}
      <rect x={40} y={1090} width={250} height={560} fill="url(#twRib)" />
      <rect x={40} y={1090} width={250} height={7} fill="#2a2f36" />
      <rect x={284} y={1090} width={6} height={560} fill={mix("#20252b", "#7a6048", d)} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const on = Math.max(0, Math.min(1, (lit * 1.4 - rand(i * 9.1) * 0.9) * 4));
        return <rect key={i} x={43 + (i % 4) * 56 + 3} y={1098 + (2 + Math.floor(i / 4) * 4 + (i % 3)) * 46 + 8} width={50} height={22} fill="#f3d9a6" opacity={0.7 * on} />;
      })}
      <rect x={805} y={950} width={200} height={700} fill="url(#twFin)" />
      <rect x={805} y={950} width={200} height={8} fill="#2a2f36" />
      <rect x={999} y={950} width={6} height={700} fill={mix("#20252b", "#b08a5e", d)} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const on = Math.max(0, Math.min(1, (lit * 1.4 - rand(i * 5.7 + 3) * 0.9) * 4));
        return <rect key={i} x={810 + ((i * 3) % 7) * 25} y={966 + (1 + ((i * 5) % 11)) * 52} width={20} height={44} fill="#d9e7f5" opacity={0.6 * on} />;
      })}

      {/* the tower: roof plant and mast, frame, glass */}
      <rect x={430} y={770} width={150} height={36} fill="#14171c" />
      <rect x={430} y={770} width={150} height={3} fill="#fff" opacity={0.12} />
      <rect x={600} y={716} width={4} height={90} fill="#2a2f36" />
      <circle cx={602} cy={714} r={4} fill={REAL.lampRed} opacity={t % 54 < 8 ? 1 : 0.15} />
      <circle cx={602} cy={714} r={14} fill={REAL.lampRed} opacity={t % 54 < 8 ? 0.3 : 0} />
      <rect x={X0 - 10} y={Y0 - 22} width={NB * BAY + 20} height={1650 - Y0 + 22} fill="url(#twBody)" />
      <rect x={X0 - 10} y={Y0 - 22} width={NB * BAY + 20} height={5} fill="#fff" opacity={0.18} />
      {cells}
      {/* the sun catching the right-hand corner */}
      <rect x={X0 + NB * BAY + 6} y={Y0 - 22} width={4} height={1650 - Y0} fill="#ffd9a0" opacity={0.75 * d} />
      <g filter="url(#twSoft)" style={{ mixBlendMode: "screen" }}>
        {glows}
      </g>
      {/* lobby: double-height glass, canopy, revolving door */}
      <rect x={X0 - 10} y={Y0 + NF * FLR} width={NB * BAY + 20} height={86} fill="#101318" />
      <rect x={X0 + 6} y={Y0 + NF * FLR + 10} width={NB * BAY - 12} height={76} fill="#1a1510" />
      <rect x={X0 + 6} y={Y0 + NF * FLR + 10} width={NB * BAY - 12} height={76} fill="#f0c88a" opacity={0.3 + 0.25 * lit} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={X0 + 4 + i * 68.6} y={Y0 + NF * FLR + 10} width={4} height={76} fill="#15181d" />
      ))}
      <rect x={470} y={Y0 + NF * FLR + 2} width={140} height={10} fill="#2a2f36" />
      <rect x={470} y={Y0 + NF * FLR + 2} width={140} height={2} fill="#fff" opacity={0.3} />
      <rect x={516} y={Y0 + NF * FLR + 30} width={48} height={56} fill="#0b0d10" opacity={0.6} />
      {/* street: kerb, road, trees, lamp posts */}
      <rect x={-400} y={1650} width={1880} height={300} fill="#0b0c0e" />
      <rect x={-400} y={1650} width={1880} height={5} fill="#3a3d42" opacity={0.7} />
      {[-40, 250, 840, 1060].map((x, i) => (
        <g key={x}>
          <rect x={x - 4} y={1560} width={8} height={92} fill="#15120f" />
          {[0, 1, 2, 3, 4].map((j) => (
            <ellipse key={j} cx={x - 34 + rand(i * 7 + j) * 68} cy={1560 - rand(i * 3 + j * 5) * 56} rx={34} ry={28} fill={mix("#0d1410", "#22301f", d)} />
          ))}
        </g>
      ))}
      {[190, 900].map((x) => (
        <g key={x}>
          <rect x={x - 3} y={1470} width={6} height={182} fill="#1a1c20" />
          <rect x={x - 3} y={1470} width={40} height={5} fill="#1a1c20" />
          <ellipse cx={x + 34} cy={1479} rx={9} ry={4} fill="#ffd9a0" opacity={0.9 * (1 - d)} />
          <ellipse cx={x + 34} cy={1560} rx={90} ry={120} fill="url(#twLobby)" opacity={0.45 * (1 - d)} style={{ mixBlendMode: "screen" }} />
        </g>
      ))}
      <ellipse cx={540} cy={1680} rx={320} ry={60} fill="url(#twLobby)" opacity={0.5} style={{ mixBlendMode: "screen" }} />
      {/* the night that is left, then the one warm thing nobody has explained */}
      <rect x={-400} y={200} width={1880} height={1800} fill="url(#twNight)" />
      {hot > 0 && (
        <g style={{ mixBlendMode: "screen" }}>
          <ellipse cx={GLOW.x} cy={GLOW.y} rx={150} ry={120} fill="url(#twHot)" opacity={hot * pulse * 0.9} />
          <ellipse cx={GLOW.x} cy={GLOW.y} rx={46} ry={34} fill="url(#twHot)" opacity={hot * pulse} />
        </g>
      )}
    </g>
  );
};
