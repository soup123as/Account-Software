import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, REAL } from "../fk/theme";
import { Grain, Vignette } from "../fk/ui";
import { Cam, CamView, Flame, Smoke } from "../shop/fx";
import { Kitchen } from "../resto/Kitchen";

/**
 * Cover for the Restaurant Owners reel (1080 x 1920 still). Everything that matters sits inside
 * Instagram's 3:4 grid crop (y 240-1680).
 *
 * The picture is the hook: the chef at the flaming kadhai on the left (the danger everyone watches) and,
 * on the right, the overloaded switchboard nobody watches - ringed in gold and shown again, magnified,
 * in a gold loupe (melting multi-plug, smoke, a first small flame). Type follows the shutter-reel cover:
 * two lead lines, one giant Anton line with a gold word, one lead line.
 */
export type RestoThumbProps = { t?: number };

// the wide kitchen; the ring sits on the real switchboard (world 1217, 1231)
const WIDE: Cam = { z: 1.1, cx: 890, cy: 1200, ay: 1142 };
const BOARD = { x: 540 + (1217 - WIDE.cx) * WIDE.z, y: 1142 + (1231 - WIDE.cy) * WIDE.z, r: 94 };
const LOUPE = { x: 582, y: 1344, r: 196 };

/** A set shot with a soft bloom over it (the same finish as the reel). */
const Shot: React.FC<{ cam: Cam; children: React.ReactNode; glow?: number }> = ({ cam, children, glow = 0.42 }) => (
  <>
    <CamView cam={cam}>{children}</CamView>
    <CamView cam={cam} style={{ filter: "contrast(2.6) brightness(0.62) saturate(1.35) blur(18px)", mixBlendMode: "screen", opacity: glow }}>
      {children}
    </CamView>
  </>
);

/**
 * The switchboard, drawn large for the loupe (local coordinates, centre 0,0, radius 196): three rocker
 * switches, a heavy plug in the first socket, and a multi-plug adapter carrying three more in the
 * second - browned, sagging and dripping, with the first small flame and its smoke. The kitchen cloth
 * hangs beside it, as in the reel. Same layout as the board in `Kitchen`, at about 2.3x.
 */
const BoardHero: React.FC<{ t: number }> = ({ t }) => {
  const R = LOUPE.r;
  const rows = [-170, -60, 50, 160];
  return (
    <svg width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="lpWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b1b5b2" />
          <stop offset="1" stopColor="#8b8f8c" />
        </linearGradient>
        <linearGradient id="lpPlate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f6f1" />
          <stop offset="1" stopColor="#d6d6cf" />
        </linearGradient>
        <linearGradient id="lpPlug" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#33373d" />
          <stop offset="1" stopColor="#111214" />
        </linearGradient>
        <linearGradient id="lpBrown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a4514" stopOpacity="0.25" />
          <stop offset="1" stopColor="#4a2a0c" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="lpCloth" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.4" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#ff9a4a" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id="lpNight" gradientUnits="userSpaceOnUse" cx={14} cy={0} r={280}>
          <stop offset="0" stopColor="#03050a" stopOpacity="0" />
          <stop offset="0.55" stopColor="#03050a" stopOpacity="0.2" />
          <stop offset="1" stopColor="#03050a" stopOpacity="0.66" />
        </radialGradient>
        <radialGradient id="lpWarm">
          <stop offset="0" stopColor={REAL.fireYellow} stopOpacity="0.5" />
          <stop offset="0.5" stopColor={REAL.fireOrange} stopOpacity="0.22" />
          <stop offset="1" stopColor={REAL.fireOrange} stopOpacity="0" />
        </radialGradient>
        <filter id="lpSoft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      {/* the tiled wall, at the loupe's magnification */}
      <rect x={-R} y={-R} width={R * 2} height={R * 2} fill="url(#lpWall)" />
      {rows.map((y) => (
        <g key={y}>
          <line x1={-R} y1={y} x2={R} y2={y} stroke="#6c716e" strokeWidth={3.4} />
          <line x1={-R} y1={y + 3.4} x2={R} y2={y + 3.4} stroke="#ffffff" strokeWidth={1.6} opacity={0.3} />
        </g>
      ))}
      {[-280, -170, -60, 50, 160].map((y, k) =>
        [-331, -110, 111, 332].map((x) => (
          <line key={`${y}${x}`} x1={x + (k % 2) * 110} y1={y} x2={x + (k % 2) * 110} y2={y + 110} stroke="#6c716e" strokeWidth={3.4} />
        )),
      )}

      {/* the kitchen cloth on its hook, beside the board */}
      <path d="M-150 -116 q10 -14 22 -4 v14" stroke="#aab1b8" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M-214 -98 C -196 -104 -116 -104 -100 -98 L -94 176 C -130 190 -190 188 -216 178 Z" fill="#f1ede3" />
      {[-196, -168, -140, -112].map((x) => (
        <path key={x} d={`M${x} -100 L ${x + 3} 184`} stroke="#c9301f" strokeWidth={8} opacity={0.75} />
      ))}
      {[-62, -22, 18, 58, 98, 138].map((y) => (
        <path key={y} d={`M-216 ${y} H-96`} stroke="#c9301f" strokeWidth={8} opacity={0.45} />
      ))}
      <path d="M-214 -98 C -196 -104 -116 -104 -100 -98 L -94 176 C -130 190 -190 188 -216 178 Z" fill="url(#lpCloth)" />

      {/* cables leaving the plugs, behind them */}
      <g fill="none" strokeLinecap="round">
        <path d="M78 -28 C 126 -28 150 0 150 60 S 138 190 152 250" stroke="#141518" strokeWidth={12} />
        <path d="M76 -31 C 124 -31 147 -2 147 60" stroke="#3d4249" strokeWidth={2.4} />
      </g>

      {/* the plate */}
      <rect x={-56} y={-152} width={174} height={296} rx={16} fill="#000" opacity={0.45} transform="translate(9 11)" filter="url(#lpSoft)" />
      <rect x={-56} y={-152} width={174} height={296} rx={16} fill="url(#lpPlate)" stroke="#8f8f88" strokeWidth={1.6} />
      <rect x={-56} y={-152} width={174} height={11} rx={5.5} fill="#ffffff" />
      <rect x={-45} y={-140} width={152} height={272} rx={10} fill="none" stroke="#bdbdb6" strokeWidth={1.6} />
      {/* three rocker switches, two of them on */}
      {[-36, 12, 60].map((x, i) => (
        <g key={x}>
          <rect x={x} y={-130} width={40} height={56} rx={7} fill="#fbfbf8" stroke="#b5b5ae" strokeWidth={1.4} />
          <rect x={x + 1} y={-102} width={38} height={27} rx={6} fill="#e2e2db" />
          {i < 2 && <circle cx={x + 20} cy={-118} r={13} fill={REAL.lampRed} opacity={0.3} />}
          <rect x={x + 13} y={-123} width={14} height={9} rx={2.5} fill={i < 2 ? REAL.lampRed : "#b9b9b2"} />
        </g>
      ))}
      {/* socket 1: one heavy plug */}
      <rect x={-36} y={-60} width={134} height={64} rx={10} fill="#e3e3dc" stroke="#b5b5ae" strokeWidth={1.4} />
      <rect x={-24} y={-56} width={104} height={56} rx={12} fill="url(#lpPlug)" />
      <rect x={-15} y={-51} width={86} height={5} rx={2.5} fill="#4d525a" />
      {[10, 22, 34, 46].map((x) => (
        <line key={x} x1={x} y1={-38} x2={x} y2={-14} stroke="#3d4249" strokeWidth={3.4} strokeLinecap="round" />
      ))}
      {/* the scorch creeping up the plate from the adapter */}
      <ellipse cx={26} cy={16} rx={92} ry={34} fill="#1a0c04" opacity={0.5} filter="url(#lpSoft)" />
      {/* socket 2: a multi-plug adapter carrying three more plugs - browned, sagging, dripping */}
      <rect x={-50} y={18} width={150} height={88} rx={14} fill="#f4f3ed" stroke="#b5b5ae" strokeWidth={1.4} />
      <rect x={-50} y={18} width={150} height={88} rx={14} fill="url(#lpBrown)" />
      <path d="M-50 92 Q -22 118 8 102 Q 38 124 70 104 Q 90 116 100 92 V98 Q 100 106 86 106 H-36 Q -50 106 -50 92 Z" fill="#3a2410" />
      <path d="M-12 108 q5 20 0 34 q-8 -8 -5 -34 Z M58 110 q4 14 0 24 q-7 -6 -4 -24 Z" fill="#2a1a0c" />
      {[-40, 6, 52].map((x) => (
        <g key={x}>
          <rect x={x} y={30} width={38} height={56} rx={8} fill="url(#lpPlug)" />
          <rect x={x + 6} y={35} width={26} height={4} rx={2} fill="#4d525a" />
        </g>
      ))}
      <g fill="none" strokeLinecap="round">
        <path d="M-21 84 C -21 130 -48 150 -54 240" stroke="#141518" strokeWidth={11} />
        <path d="M25 84 C 25 140 12 170 14 240" stroke="#141518" strokeWidth={11} />
        <path d="M71 84 C 71 130 100 160 106 240" stroke="#141518" strokeWidth={11} />
        <path d="M-24 90 C -24 130 -50 150 -57 220 M22 90 C 22 140 9 170 11 230 M68 90 C 68 130 97 160 103 230" stroke="#3d4249" strokeWidth={2.2} />
      </g>

      {/* night, then what the flame lights */}
      <rect x={-R} y={-R} width={R * 2} height={R * 2} fill="url(#lpNight)" />
      <ellipse cx={10} cy={-10} rx={190} ry={170} fill="url(#lpWarm)" style={{ mixBlendMode: "screen" }} />
      {/* the first smoke and the first flame */}
      <Smoke id="lpSmoke" t={t + 12} amount={1} emit={[{ x: 6, y: -58, w: 50 }]} rise={150} size={28} tone="#c2c5c9" />
      <Flame id="lpFlame" x={8} y={34} h={84} t={t + 7} w={0.46} />
    </svg>
  );
};

export const RestaurantThumbnail: React.FC<RestoThumbProps> = ({ t: t0 = 5 }) => {
  const t = t0 + useCurrentFrame();
  // the short gold link between the ring on the board and the loupe
  const dx = LOUPE.x - BOARD.x;
  const dy = LOUPE.y - BOARD.y;
  const d = Math.hypot(dx, dy);
  const ux = dx / d;
  const uy = dy / d;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={WIDE}>
        <Kitchen t={t} lights={1} gas={1} fryer={1} tandoor={1} flare={0.88} steam={1} tickets={8} chef={1} ac={1} hot={1} ignite={0.41} spread={0} corner={0.5} />
      </Shot>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.95) 0px, rgba(0,0,0,0.9) 720px, rgba(0,0,0,0) 900px)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.94) 0px, rgba(0,0,0,0.6) 300px, rgba(0,0,0,0) 440px)" }} />

      {/* the ring on the switchboard, and the link to its magnified view */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={BOARD.x} cy={BOARD.y} r={BOARD.r} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={10} />
        <circle cx={BOARD.x} cy={BOARD.y} r={BOARD.r} fill="none" stroke={C.gold} strokeWidth={5} />
        <line x1={BOARD.x + ux * BOARD.r} y1={BOARD.y + uy * BOARD.r} x2={LOUPE.x - ux * LOUPE.r} y2={LOUPE.y - uy * LOUPE.r} stroke={C.gold} strokeWidth={5} strokeLinecap="round" />
      </svg>

      {/* the loupe: the same switchboard, close */}
      <div style={{ position: "absolute", left: LOUPE.x - LOUPE.r, top: LOUPE.y - LOUPE.r, width: LOUPE.r * 2, height: LOUPE.r * 2, borderRadius: "50%", overflow: "hidden", background: C.black }}>
        <BoardHero t={t} />
      </div>
      <div
        style={{
          position: "absolute",
          left: LOUPE.x - LOUPE.r,
          top: LOUPE.y - LOUPE.r,
          width: LOUPE.r * 2,
          height: LOUPE.r * 2,
          borderRadius: "50%",
          boxShadow: `0 0 0 7px ${C.gold}, 0 30px 90px 16px rgba(0,0,0,0.85), inset 0 0 60px 8px rgba(0,0,0,0.45)`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* a line of light on the glass */}
        <path d={`M${LOUPE.x - 158} ${LOUPE.y - 72} A 174 174 0 0 1 ${LOUPE.x - 44} ${LOUPE.y - 168}`} stroke="#ffffff" strokeOpacity={0.2} strokeWidth={5} fill="none" strokeLinecap="round" />
      </svg>

      {/* the hook */}
      <div style={{ position: "absolute", left: 120, top: 320, width: 840 }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" }}>
          Restaurant owner ho?
          <br />
          Sabse dangerous cheez
        </div>
        <div style={{ fontFamily: FONT.display, fontSize: 190, lineHeight: 1.0, letterSpacing: "0.01em", color: C.white, marginTop: 8, whiteSpace: "nowrap" }}>
          <span style={{ color: C.gold }}>STOVE</span> NAHI
        </div>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, marginTop: 6 }}>ho… toh?</div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1570, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Img src={staticFile("brand/emblem.png")} style={{ height: 84 }} />
        <Img src={staticFile("brand/wordmark-light.png")} style={{ height: 34 }} />
      </div>
      <Vignette strength={0.6} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};
