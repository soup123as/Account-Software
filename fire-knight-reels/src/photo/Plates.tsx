import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, noise1, rand } from "../fk/theme";
import { Cam } from "../shop/fx";
import anchors from "./anchors.json";

/**
 * The 3D pictures of this reel and what is laid over them. The sets are modelled and path-traced in Blender
 * (scene3d/home.py), each camera in several lights; flames and smoke are a fluid simulation
 * (scene3d/fire_sim.py) laid over with 'screen'. A picture is 1296 x 1800 and stands at x 0..1080,
 * y TOP..TOP+1500 in frame coordinates; `pt` gives where a named 3D point falls in it.
 */
export const TOP = 420;
const PH = 1500;
type Shot3D = keyof typeof anchors;
export const pt = (shot: Shot3D, key: string) => {
  const a = (anchors[shot] as Record<string, number[]>)[key];
  if (!a) throw new Error(`no point ${key} in ${String(shot)}`);
  return { x: a[0] * 1080, y: TOP + a[1] * PH };
};
const cl = (x: number) => Math.max(0, Math.min(1, x));
const abs: React.CSSProperties = { position: "absolute" };

export const World: React.FC<{ cam?: Cam; children: React.ReactNode; blur?: number; dim?: number }> = ({ cam = { z: 1, cx: 540, cy: 960 }, children, blur = 0, dim = 1 }) => {
  const tx = (cam.ax ?? 540) - cam.cx * cam.z;
  const ty = (cam.ay ?? 960) - cam.cy * cam.z;
  return (
    <AbsoluteFill style={{ filter: blur > 0.05 || dim < 1 ? `blur(${blur.toFixed(2)}px) brightness(${dim.toFixed(3)})` : undefined }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${cam.z})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Plate: React.FC<{ s: string; o?: number; b?: number; mask?: React.ReactNode; id?: string }> = ({ s, o = 1, b = 1, mask, id = "pm" }) => {
  if (o <= 0) return null;
  const im = <Img src={staticFile(`photo3d/${s}.webp`)} style={{ ...(mask ? {} : abs), left: 0, top: TOP, width: 1080, height: PH, display: "block", opacity: mask ? 1 : o, filter: b !== 1 ? `brightness(${b.toFixed(3)})` : undefined }} />;
  if (!mask) return im;
  return (
    <svg width={1080} height={1920} style={{ ...abs, inset: 0, overflow: "visible", opacity: o }}>
      <defs>
        <filter id={`${id}r`} x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={4} seed={6} />
          <feDisplacementMap in="SourceGraphic" scale={70} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={TOP} width={1080} height={PH}>
          <rect x={0} y={TOP} width={1080} height={PH} fill="#fff" />
          <g filter={`url(#${id}r)`}>{mask}</g>
        </mask>
      </defs>
      <foreignObject x={0} y={TOP} width={1080} height={PH} mask={`url(#${id})`}>
        {im}
      </foreignObject>
    </svg>
  );
};

/** A flame standing at (x, y), `h` tall. `k` picks the clip's phase so that no two burn alike. */
export const Fire: React.FC<{ t: number; x: number; y: number; h: number; w?: number; kind?: "wide" | "tall"; k?: number; o?: number; blur?: number }> = ({ t, x, y, h, w, kind = "wide", k = 0, o = 1, blur = 0 }) => {
  if (o <= 0 || h < 4) return null;
  const W = w ?? h * (kind === "wide" ? 0.8 : 0.42);
  const i = Math.floor(t + k * 37) % 96;
  return <Img src={staticFile(`photo3d/fire/${kind}/${String(i).padStart(3, "0")}.jpg`)} style={{ ...abs, left: x - W / 2, top: y - h * 0.985, width: W, height: h, opacity: o, mixBlendMode: "screen", scale: k % 2 ? "-1 1" : undefined, filter: blur ? `blur(${blur}px)` : undefined }} />;
};

/** Smoke rising from (x, y); `down` turns it over, which is the mist from a nozzle. */
export const Fume: React.FC<{ t: number; x: number; y: number; h: number; w?: number; k?: number; o?: number; down?: boolean; turn?: number; blur?: number }> = ({ t, x, y, h, w = h * 0.66, k = 0, o = 0.3, down, turn = 0, blur = 0 }) => {
  if (o <= 0) return null;
  const i = Math.floor(t * (down ? 2 : 1) + k * 29) % 96;
  return <Img src={staticFile(`photo3d/fire/smoke/${String(i).padStart(3, "0")}.jpg`)} style={{ ...abs, left: x - w / 2, top: down ? y : y - h, width: w, height: h, opacity: o, mixBlendMode: "screen", maskImage: `linear-gradient(to top, transparent 0%, #000 ${down ? 5 : 30}%, #000 70%, transparent 97%), linear-gradient(to right, transparent 2%, #000 28%, #000 72%, transparent 98%)`, maskComposite: "intersect", transformOrigin: down ? "50% 0%" : "50% 100%", transform: `rotate(${turn}deg) scale(${k % 2 ? -1 : 1}, ${down ? -1 : 1})${down ? " translateY(-100%)" : ""}`, filter: blur ? `blur(${blur}px)` : undefined }} />;
};

export const Glow: React.FC<{ x: number; y: number; r: number; o: number; c?: string }> = ({ x, y, r, o, c = "255,122,34" }) =>
  o <= 0 ? null : <div style={{ ...abs, left: x - r, top: y - r, width: 2 * r, height: 2 * r, background: `radial-gradient(circle, rgba(${c},${0.85 * o}) 0%, rgba(${c},${0.3 * o}) 38%, rgba(${c},0) 70%)`, mixBlendMode: "screen" }} />;

/** Sparks carried up by a fire. */
export const Embers: React.FC<{ t: number; x: number; y: number; w: number; h: number; n?: number; o?: number }> = ({ t, x, y, w, h, n = 26, o = 1 }) =>
  o <= 0 ? null : (
    <svg width={1080} height={1920} style={{ ...abs, inset: 0, overflow: "visible", opacity: o, mixBlendMode: "screen" }}>
      {Array.from({ length: n }, (_, i) => {
        const life = 38 + rand(i * 5.1) * 40;
        const a = ((t + rand(i * 2.3) * life) % life) / life;
        return <circle key={i} cx={x + (rand(i + 1) - 0.5) * w + noise1(t * 0.04 + i * 3, i) * 46 * a} cy={y - a * h * (0.6 + 0.4 * rand(i + 9))} r={(1.2 + rand(i) * 2.2) * (1 - a * 0.6)} fill={i % 3 ? "#ffb347" : "#ff7a2a"} opacity={(1 - a) * Math.min(1, a * 6)} />;
      })}
    </svg>
  );

/** The night sky behind the pictures that are cut out against it, with fireworks. */
const COLS = ["#ffd35a", "#ff5a7a", "#6ad1ff", "#9dff8a", "#ff9a3c", "#d0a0ff"];
export const Sky: React.FC<{ t: number; fw?: number; x0?: number; x1?: number; y0?: number; y1?: number; n?: number; size?: number; haze?: string }> = ({ t, fw = 1, x0 = 90, x1 = 990, y0 = 720, y1 = 960, n = 5, size = 1, haze = "#3a3f86" }) => (
  <svg width={1080} height={1920} style={{ ...abs, inset: 0, overflow: "visible" }}>
    <defs>
      <linearGradient id="skG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.12" stopColor="#040717" />
        <stop offset="0.45" stopColor="#111b4a" />
        <stop offset="0.75" stopColor={haze} />
        <stop offset="1" stopColor="#0a0d22" />
      </linearGradient>
    </defs>
    <rect x={-300} y={300} width={1700} height={1700} fill="url(#skG)" />
    {Array.from({ length: 50 }, (_, i) => (
      <circle key={i} cx={rand(i) * 1080} cy={640 + rand(i + 90) * 420} r={0.7 + rand(i + 7)} fill="#dfe8ff" opacity={0.25 + 0.5 * rand(i + 40)} />
    ))}
    {fw > 0 &&
      Array.from({ length: n }, (_, k) => {
        const per = 52 + 11 * k;
        const tt = t + ((k * 0.618 + 0.12) % 1) * per;
        const cyc = Math.floor(tt / per);
        const p = (tt % per) / per;
        const x = x0 + (x1 - x0) * ((k + 0.2 + 0.6 * rand(k * 7 + cyc * 13)) / n);
        const y = y0 + (y1 - y0) * rand(k * 11 + cyc * 5);
        const R = (90 + 90 * rand(k + cyc * 3)) * size;
        const open = 1 - Math.pow(1 - cl(p * 1.9), 3);
        const tail = 1 - Math.pow(1 - cl(p * 1.9 - 0.16), 3);
        const fade = cl(1.25 - p * 1.35);
        const c = COLS[(k + cyc) % 6];
        const c2 = COLS[(k + cyc + 2) % 6];
        return (
          <g key={k} opacity={fade * fw} style={{ mixBlendMode: "screen" }}>
            <circle cx={x} cy={y} r={R * 1.5} fill={c} opacity={0.2 * (1 - p)} style={{ filter: "blur(34px)" }} />
            <g style={{ filter: `drop-shadow(0 0 ${5 * size}px ${c})` }}>
              {Array.from({ length: 58 }, (_, i) => {
                const a = i * 2.39996 + k;
                const q = Math.sqrt(1 - Math.pow(((i + 0.5) / 58) * 2 - 1, 2) * 0.86) * (0.92 + 0.16 * rand(i + k));
                const g = 40 * p * p * size;
                return (
                  <g key={i}>
                    <line x1={x + Math.cos(a) * R * q * tail} y1={y + Math.sin(a) * R * q * tail + g * 0.7} x2={x + Math.cos(a) * R * q * open} y2={y + Math.sin(a) * R * q * open + g} stroke={i % 3 ? c : c2} strokeWidth={2.4 * size} strokeLinecap="round" opacity={0.95} />
                    <circle cx={x + Math.cos(a) * R * q * open} cy={y + Math.sin(a) * R * q * open + g} r={2.4 * size * (1 - 0.6 * p)} fill="#fff6e0" opacity={0.6 + 0.4 * Math.sin(t * 0.9 + i)} />
                  </g>
                );
              })}
            </g>
          </g>
        );
      })}
  </svg>
);

/** A phone held up with its camera open; the children are what it sees, in the screen's own pixels. */
export const PHONE = { x: 296, y: 748, w: 488, h: 800, view: 640 };
export const PhoneCam: React.FC<{ children: React.ReactNode; p?: number; shutter?: number; flash?: number; turn?: number; y?: number }> = ({ children, p = 1, shutter = 0, flash = 0, turn = 0, y = 0 }) =>
  p <= 0 ? null : (
    <div style={{ ...abs, left: PHONE.x, top: PHONE.y + y + (1 - p) * 500, width: PHONE.w, height: PHONE.h, opacity: Math.min(1, p * 2), rotate: `${turn}deg`, borderRadius: 66, background: "linear-gradient(120deg, #e9edf2 0%, #7d858f 18%, #23262b 40%, #8f98a3 78%, #dfe4ea 100%)", boxShadow: "0 50px 110px rgba(0,0,0,0.85), 0 0 0 1px rgba(0,0,0,0.8)" }}>
      <div style={{ ...abs, inset: 5, borderRadius: 61, background: "#050608" }} />
      <div style={{ ...abs, inset: 15, borderRadius: 52, overflow: "hidden", background: "#000" }}>
        <div style={{ ...abs, left: 0, top: 0, width: PHONE.w - 30, height: PHONE.view, overflow: "hidden" }}>
          {children}
          {flash > 0 && <div style={{ ...abs, inset: 0, background: "#fff", opacity: flash }} />}
        </div>
        <svg width={PHONE.w - 30} height={PHONE.h - 30} style={{ ...abs, inset: 0 }}>
          {[1, 2].map((k) => (
            <g key={k} stroke="#fff" strokeOpacity={0.32} strokeWidth={1.3}>
              <path d={`M${((PHONE.w - 30) * k) / 3} 0 V${PHONE.view}`} />
              <path d={`M0 ${(PHONE.view * k) / 3} H${PHONE.w - 30}`} />
            </g>
          ))}
          <circle cx={(PHONE.w - 30) / 2} cy={PHONE.view + 66} r={43} fill="none" stroke="#fff" strokeWidth={5} />
          <circle cx={(PHONE.w - 30) / 2} cy={PHONE.view + 66} r={35 - 8 * shutter} fill="#fff" />
          <circle cx={PHONE.w - 112} cy={PHONE.view + 66} r={27} fill="#24272d" />
          <path d={`M${PHONE.w - 124} ${PHONE.view + 66} a12 12 0 1 1 6 10`} stroke="#fff" strokeWidth={3.6} fill="none" strokeLinecap="round" />
          <rect x={50} y={PHONE.view + 39} width={54} height={54} rx={12} fill={C.fa} opacity={0.16} />
        </svg>
        <div style={{ ...abs, left: 0, top: 0, right: 0, bottom: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 30%)" }} />
      </div>
      <div style={{ ...abs, left: PHONE.w / 2 - 50, top: 32, width: 100, height: 27, borderRadius: 14, background: "#000" }} />
    </div>
  );
/** What a phone sees of a picture: the plate scaled so that (cx, cy), in frame coordinates, is in the middle of the viewfinder. */
export const See: React.FC<{ cx: number; cy: number; z: number; children: React.ReactNode }> = ({ cx, cy, z, children }) => (
  <div style={{ ...abs, left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${(PHONE.w - 30) / 2 - cx * z}px, ${PHONE.view / 2 - cy * z}px) scale(${z})` }}>{children}</div>
);
