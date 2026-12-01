import React from "react";
import { C, FONT, REAL, noise1 } from "../fk/theme";

/**
 * The manager's tablet on a Friday night (HTML, 820 x 620): a table map that fills up and an orders
 * ticker that never stops. Everything shown is illustrative; no real POS is copied.
 * `fill` 0..1 = how many of the 18 tables are taken, `rush` 0..1 = how fast orders come in, `t` = frame.
 */
export const PosScreen: React.FC<{ t: number; fill: number; rush: number; hl?: number }> = ({ t, fill, rush, hl = -1 }) => {
  const N = 18;
  const taken = Math.round(8 + fill * (N - 8));
  const order = [4, 11, 0, 15, 7, 2, 13, 9, 17, 5, 1, 10, 14, 3, 16, 8, 12, 6];
  const count = 196 + Math.floor((t * (0.06 + rush * 0.28)) % 400);
  const scroll = (t * (1.2 + rush * 6)) % 204;
  return (
    <div style={{ position: "relative", width: 820, height: 620, borderRadius: 38, background: "linear-gradient(135deg, #3a3d42 0%, #15171a 40%, #0b0c0e 100%)", boxShadow: "0 40px 110px rgba(0,0,0,0.75), inset 0 0 0 2px rgba(255,255,255,0.08)" }}>
      <div style={{ position: "absolute", inset: 14, borderRadius: 26, overflow: "hidden", background: "linear-gradient(180deg, #12151a 0%, #090a0c 100%)", fontFamily: FONT.sans, color: "#fff" }}>
        {/* header */}
        <div style={{ position: "absolute", left: 26, right: 26, top: 20, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ padding: "7px 18px", borderRadius: 999, fontWeight: 700, fontSize: 26, background: hl === 0 ? C.gold : "rgba(255,255,255,0.12)", color: hl === 0 ? "#0b0b0b" : "#fff" }}>FRI</div>
          <div style={{ fontWeight: 600, fontSize: 30, opacity: 0.9 }}>9:14 PM</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontWeight: 600, fontSize: 24, letterSpacing: "0.12em", opacity: 0.6 }}>TABLES</div>
          <div style={{ fontWeight: 700, fontSize: 34, color: taken >= N ? REAL.fireYellow : "#fff" }}>
            {taken}/{N}
          </div>
        </div>
        {/* table map */}
        <div style={{ position: "absolute", left: 26, top: 92, width: 740, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
          {Array.from({ length: N }).map((_, i) => {
            const on = order.indexOf(i) < taken;
            return (
              <div
                key={i}
                style={{
                  height: 92,
                  borderRadius: 16,
                  background: on ? "rgba(255,179,58,0.2)" : "rgba(255,255,255,0.05)",
                  border: `1.5px solid ${on ? "rgba(255,179,58,0.85)" : "rgba(255,255,255,0.12)"}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 26, color: on ? REAL.fireYellow : "rgba(255,255,255,0.4)" }}>T{i + 1}</div>
                <div style={{ display: "flex", gap: 5 }}>
                  {[0, 1, 2, 3].map((k) => (
                    <div key={k} style={{ width: 9, height: 9, borderRadius: "50%", background: on ? REAL.fireYellow : "rgba(255,255,255,0.18)", opacity: on ? 0.9 : 1 }} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {/* orders */}
        <div style={{ position: "absolute", left: 26, right: 26, top: 416, height: 2, background: "rgba(255,255,255,0.1)" }} />
        <div style={{ position: "absolute", left: 26, top: 436, fontWeight: 600, fontSize: 24, letterSpacing: "0.12em", opacity: 0.6 }}>ORDERS TONIGHT</div>
        <div style={{ position: "absolute", right: 26, top: 424, fontWeight: 700, fontSize: 46, color: hl === 2 ? C.gold : "#fff" }}>{count}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 500, height: 70, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 26 - scroll, top: 0, display: "flex", gap: 12 }}>
            {Array.from({ length: 9 }).map((_, i) => {
              const id = count - 4 + i + Math.floor((t * (1.2 + rush * 6)) / 204);
              return (
                <div key={i} style={{ width: 192, height: 64, flex: "none", borderRadius: 14, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", gap: 12, padding: "0 16px", boxSizing: "border-box" }}>
                  <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#3BEA6A" }} />
                  <div style={{ fontWeight: 600, fontSize: 24 }}>#{id}</div>
                  <div style={{ fontWeight: 500, fontSize: 22, opacity: 0.55 }}>T{((id * 7) % N) + 1}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * The restaurant's front door the morning after: glass door, dark dining room behind it with the chairs
 * up on the tables, and the CLOSED sign swinging on its chain. World = frame coordinates.
 */
export const ClosedDoor: React.FC<{ t: number }> = ({ t }) => {
  const swing = Math.sin(t * 0.06) * 3.2 * (0.6 + 0.4 * noise1(t * 0.02, 2));
  return (
    <g>
      <defs>
        <linearGradient id="cdWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2622" />
          <stop offset="1" stopColor="#1a1714" />
        </linearGradient>
        <linearGradient id="cdGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b232b" />
          <stop offset="1" stopColor="#0a0d10" />
        </linearGradient>
        <linearGradient id="cdSheen" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#cfe6ff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#cfe6ff" stopOpacity="0.1" />
          <stop offset="0.55" stopColor="#cfe6ff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#cfe6ff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="cdNight" gradientUnits="userSpaceOnUse" cx={540} cy={1080} r={900}>
          <stop offset="0" stopColor="#03050a" stopOpacity="0.05" />
          <stop offset="0.5" stopColor="#03050a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#03050a" stopOpacity="0.94" />
        </radialGradient>
        <radialGradient id="cdLamp">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* facade */}
      <rect x={-300} y={500} width={1680} height={1100} fill="url(#cdWall)" />
      <rect x={-300} y={1560} width={1680} height={400} fill="#121110" />
      <rect x={-300} y={1556} width={1680} height={8} fill="#3a352f" />
      {/* side windows */}
      {[30, 800].map((x) => (
        <g key={x}>
          <rect x={x} y={900} width={250} height={520} fill="url(#cdGlass)" stroke="#3d3a36" strokeWidth={10} />
          <rect x={x} y={900} width={250} height={520} fill="url(#cdSheen)" />
        </g>
      ))}
      {/* the door */}
      <rect x={316} y={826} width={448} height={734} fill="#23201c" />
      <rect x={336} y={846} width={408} height={714} fill="url(#cdGlass)" stroke="#5a544c" strokeWidth={8} />
      {/* the dark dining room through the glass: chairs up on the tables */}
      <g opacity={0.8}>
        {[420, 600].map((x, i) => (
          <g key={x} transform={`translate(0 ${i * 26})`}>
            <rect x={x - 74} y={1330} width={148} height={10} rx={3} fill="#3d3027" />
            <rect x={x - 6} y={1340} width={12} height={150} fill="#2a211b" />
            <rect x={x - 40} y={1486} width={80} height={8} rx={3} fill="#2a211b" />
            {[-36, 36].map((d) => (
              <g key={d} stroke="#4a4038" strokeWidth={7} strokeLinecap="round" fill="none">
                <path d={`M${x + d - 22} 1330 V1262 M${x + d + 22} 1330 V1262`} />
                <rect x={x + d - 26} y={1318} width={52} height={10} rx={3} fill="#4a4038" stroke="none" />
              </g>
            ))}
          </g>
        ))}
      </g>
      <rect x={336} y={846} width={408} height={714} fill="url(#cdSheen)" />
      <rect x={700} y={1160} width={12} height={130} rx={6} fill="#b9b4aa" />
      {/* the sign */}
      <g transform={`rotate(${swing} 540 900)`}>
        <path d="M540 900 L440 1010 M540 900 L640 1010" stroke="#c9c4b8" strokeWidth={3} />
        <circle cx={540} cy={900} r={7} fill="#d9d4c8" />
        <rect x={404} y={1010} width={272} height={124} rx={12} fill="#f4f2ea" />
        <rect x={414} y={1020} width={252} height={104} rx={8} fill="none" stroke={REAL.lampRed} strokeWidth={4} />
        <text x={540} y={1100} textAnchor="middle" fontFamily="FK Anton" fontSize={84} letterSpacing="0.06em" fill={REAL.lampRed}>
          CLOSED
        </text>
      </g>
      {/* night, one street lamp */}
      <rect x={-300} y={400} width={1680} height={1600} fill="url(#cdNight)" />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={540} cy={1010} rx={420} ry={360} fill="url(#cdLamp)" />
      </g>
    </g>
  );
};
