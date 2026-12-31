/**
 * New Year reel "The last photo of the year" x The Protector (the client's own script of 31 Dec 2026)
 * - cue sheet in SECONDS.
 * ESTIMATED at speaking pace by scripts/photo_estimate.py: no voiceover exists yet (146 words,
 * 246 syllables; voice 55.74 s + 2.6 s end frame = 58.33 s). A cue is its line's letter and
 * the word's number in the line. Scenes read their beats with at(scene, cue) and w(scene, line, from, to);
 * scripts/sound_photo.py parses this file.
 *
 *   0.10- 4.04  New Year ki raat ghar se nikalne se pehle ek photo le lena. Kyun?
 *   4.64- 5.47  Imagine karo.
 *   5.87-10.67  Naye kapde pehne, mirror selfie li, ghar lock kiya aur party ke liye nikal gaye.
 *  11.17-14.43  Raat ke 12 baje, poora mohalla celebrate kar raha hai.
 *  14.93-18.07  Lekin ek jalta hua patakha aapki balcony mein gir gaya.
 *  18.52-21.39  Kapdon mein aag lagi aur ghar ke andar phailne lagi.
 *  21.89-24.49  Aap bahar naye saal ki memories bana rahe ho.
 *  24.89-27.92  Aur ghar ke andar? Purani memories jal rahi hain.
 *  28.42-31.81  Family photographs. Bachpan ki cheezein. Parents ke gifts.
 *  32.36-34.55  Kuch cheezein dobara khareedi ja sakti hain.
 *  34.95-36.07  Lekin sab kuch nahi.
 *  36.72-40.63  Agar aap ghar par nahi ho, toh unhe protect karne ke liye kaun hai?
 *  41.73-47.47  The Protector detects indoor fire threats, sends alerts and automatically activates suppression.
 *  48.17-52.76  Iss New Year, nayi memories banao. Purani memories ko risk mein mat daalo.
 *  53.36-55.74  Happy and Safe New Year from The Fire Knight.
 */
export const CUE = {
  a1: 0.1,
  a2: 0.3,
  a3: 0.51,
  a4: 0.71,
  a5: 0.91,
  a6: 1.12,
  a7: 1.32,
  a8: 1.75,
  a9: 1.95,
  a10: 2.27,
  a11: 2.47,
  a12: 2.79,
  a13: 2.99,
  a14: 3.74,
  b1: 4.64,
  b2: 5.07,
  c1: 5.87,
  c2: 6.19,
  c3: 6.5,
  c4: 7.06,
  c5: 7.38,
  c6: 7.69,
  c7: 8.18,
  c8: 8.39,
  c9: 8.59,
  c10: 8.91,
  c11: 9.11,
  c12: 9.43,
  c13: 9.63,
  c14: 9.94,
  c15: 10.26,
  d1: 11.17,
  d2: 11.37,
  d3: 11.57,
  d4: 11.89,
  d5: 12.45,
  d6: 12.76,
  d7: 13.19,
  d8: 13.62,
  d9: 13.82,
  d10: 14.14,
  e1: 14.93,
  e2: 15.25,
  e3: 15.45,
  e4: 15.77,
  e5: 16.08,
  e6: 16.51,
  e7: 16.83,
  e8: 17.26,
  e9: 17.46,
  e10: 17.66,
  f1: 18.52,
  f2: 18.83,
  f3: 19.04,
  f4: 19.24,
  f5: 19.75,
  f6: 19.95,
  f7: 20.15,
  f8: 20.35,
  f9: 20.67,
  f10: 20.99,
  g1: 21.89,
  g2: 22.1,
  g3: 22.41,
  g4: 22.73,
  g5: 22.93,
  g6: 23.13,
  g7: 23.56,
  g8: 23.88,
  g9: 24.19,
  h1: 24.89,
  h2: 25.09,
  h3: 25.29,
  h4: 25.5,
  h5: 26.25,
  h6: 26.68,
  h7: 27.11,
  h8: 27.31,
  h9: 27.63,
  i1: 28.42,
  i2: 28.85,
  i3: 29.72,
  i4: 30.04,
  i5: 30.24,
  i6: 31.0,
  i7: 31.31,
  i8: 31.51,
  j1: 32.36,
  j2: 32.56,
  j3: 32.88,
  j4: 33.31,
  j5: 33.73,
  j6: 33.94,
  j7: 34.25,
  k1: 34.95,
  k2: 35.26,
  k3: 35.47,
  k4: 35.67,
  l1: 36.72,
  l2: 37.04,
  l3: 37.24,
  l4: 37.45,
  l5: 37.65,
  l6: 37.97,
  l7: 38.46,
  l8: 38.66,
  l9: 38.98,
  l10: 39.29,
  l11: 39.61,
  l12: 39.81,
  l13: 40.13,
  l14: 40.33,
  m1: 41.73,
  m2: 41.93,
  m3: 43.0,
  m4: 43.31,
  m5: 43.63,
  m6: 43.95,
  m7: 44.49,
  m8: 44.69,
  m9: 45.55,
  m10: 45.75,
  m11: 46.52,
  m12: 46.95,
  n1: 48.17,
  n2: 48.37,
  n3: 48.57,
  n4: 49.07,
  n5: 49.38,
  n6: 49.81,
  n7: 50.68,
  n8: 51.11,
  n9: 51.54,
  n10: 51.74,
  n11: 51.94,
  n12: 52.15,
  n13: 52.35,
  o1: 53.36,
  o2: 53.67,
  o3: 53.87,
  o4: 54.08,
  o5: 54.28,
  o6: 54.72,
  o7: 54.93,
  o8: 55.13,
  o9: 55.45,
  tag: 56.03,
  num: 56.53,
  end: 58.3333,
} as const;

/** Scene cut points (seconds), each in a pause in the voice or just before its word. */
const CUTS = {
  hook: 0.0,
  imagine: 4.34,
  lock: 8.04,
  street: 10.92,
  balcony: 14.68,
  spread: 19.65,
  party: 21.64,
  inside: 24.69,
  photos: 28.17,
  toys: 29.5,
  gifts: 30.78,
  shop: 32.08,
  empty: 36.4,
  product: 41.18,
  detect: 42.68,
  alert: 44.32,
  spray: 45.28,
  newmem: 47.82,
  wall: 50.46,
  end: 53.06,
  finish: 58.3333,
} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["hook", "imagine", "lock", "street", "balcony", "spread", "party", "inside", "photos", "toys", "gifts", "shop", "empty", "product", "detect", "alert", "spray", "newmem", "wall", "end"];
const fr = (s: number) => Math.round(s * 30);

export const P_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const P_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const P_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - P_START[scene];
/** The frames of words from..to of a line, local to a scene. */
export const w = (scene: K, line: string, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => at(scene, `${line}${from + i}` as keyof typeof CUE));
