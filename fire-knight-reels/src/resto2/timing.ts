/**
 * "Restaurant owners 2" reel (the electrical point behind the kitchen; the Sentinel) - cue sheet in SECONDS,
 * SYNCED TO THE CLIENT'S ELEVENLABS VOICEOVER (public/audio/vo-resto2.mp3, 52.43 s, 124 words).
 * Written by scripts/vo_resto2_sync.py: every pause shortened to 60% of its length. No word is cut.
 * Voice track: public/audio/vo-resto2-sync.wav (47.53 s). Reel = voice + 1.9 s logo hold = 49.43 s.
 * Phrase starts and ends are measured; the words inside a phrase were located by hand from the recording's
 * level and checked by ear-by-machine (a transcript of the audio before and from each one). Every caption
 * word and picture event has its own cue. Scenes read their beats with at(scene, cue) and ats(scene, ...cues);
 * scripts/sound_resto2.py parses this file.
 *
 *   0.08- 1.04  Restaurant owner ho?
 *   1.34- 3.70  Sabse dangerous cheez stove nahi ho...
 *   4.02- 4.19  toh?
 *   4.55- 5.28  Friday night.
 *   5.49- 6.30  Restaurant full.
 *   6.57- 7.72  Orders nonstop.
 *   7.93-11.19  Fryer, exhaust, AC, fridge, lights...
 *  11.33-12.73  sab ek saath load par.
 *  12.97-14.70  Aur peeche ek electrical point...
 *  14.92-15.64  heat ho raha hai.
 *  15.90-17.38  Na flame. Na smoke.
 *  17.52-18.02  Na smell.
 *  18.31-19.07  Notice kaun karega?
 *  19.33-20.11  Chef busy hai.
 *  20.33-21.25  Manager floor par.
 *  21.48-22.44  Customers ko pata nahi.
 *  22.69-24.25  Aur raat ko, band hone ke baad?
 *  24.51-24.95  Koi nahi.
 *  25.21-25.97  Yahin gap hai.
 *  26.22-28.04  Fire visible hone ka wait karoge...
 *  28.21-29.64  ya system ko dekhne doge?
 *  30.01-30.70  The Sentinel.
 *  30.90-32.07  Clean agent variant.
 *  32.23-34.31  Twenty-four seven flame, heat monitor.
 *  34.52-35.42  Fire detected.
 *  35.60-36.86  Alert seedha phone par.
 *  37.05-38.20  Clean agent suppression,
 *  38.34-39.00  automatically.
 *  39.23-41.17  Busy dinner ho ya empty restaurant...
 *  41.40-42.47  insaan ka wait nahi.
 *  42.70-45.23  Ek fire next day ka service bhi band kar sakti hai.
 *  45.52-46.20  The Sentinel...
 *  46.40-47.53  by The Fire Knight.
 */
export const CUE = {
  owner: 0.0,
  sabse: 1.34,
  dangerous: 1.84,
  cheez: 2.33,
  stove: 2.82,
  stoveNahi: 3.21,
  stoveHo: 3.48,
  toh2: 4.02,
  friday: 4.55,
  nightW: 4.89,
  full: 5.49,
  fullW: 6.02,
  orders: 6.57,
  nonstop: 7.03,
  fryer: 7.93,
  exhaust: 8.63,
  ac: 9.44,
  fridge: 10.03,
  lights: 10.69,
  sab: 11.33,
  sabEk: 11.88,
  saath: 12.08,
  load: 12.33,
  loadPar: 12.59,
  peeche: 13.16,
  peecheEk: 13.65,
  electrical: 13.8,
  pointW: 14.35,
  heatW: 14.92,
  heatHo: 15.18,
  raha: 15.35,
  heatHai: 15.51,
  naFlame: 15.9,
  naSmoke: 16.73,
  naSmell: 17.52,
  notice: 18.31,
  kaun: 18.61,
  karega: 18.79,
  chef: 19.33,
  chefBusy: 19.67,
  chefHai: 19.92,
  manager: 20.33,
  floor: 20.76,
  floorPar: 21.11,
  customers: 21.48,
  custKo: 21.91,
  pata: 22.03,
  pataNahi: 22.23,
  raat: 22.81,
  raatKo: 23.12,
  band: 23.45,
  hone: 23.66,
  ke: 23.92,
  baad: 24.03,
  koi: 24.51,
  koiNahi: 24.7,
  yahin: 25.21,
  gap: 25.59,
  gapHai: 25.8,
  fireV: 26.22,
  visible: 26.55,
  visHone: 26.98,
  visKa: 27.19,
  wait: 27.32,
  karoge: 27.53,
  ya: 28.21,
  system: 28.55,
  sysKo: 29.01,
  dekhne: 29.11,
  doge: 29.37,
  pname: 30.01,
  sentinel: 30.15,
  clean: 30.9,
  agent: 31.24,
  variant: 31.55,
  tw: 32.23,
  flame: 33.02,
  heat: 33.62,
  monitor: 33.94,
  fireDet: 34.52,
  detected: 34.9,
  alert: 35.6,
  seedha: 35.91,
  phone: 36.38,
  phonePar: 36.7,
  cleanSup: 37.05,
  agent2: 37.35,
  suppression: 37.61,
  autoW: 38.34,
  busy: 39.23,
  dinner: 39.57,
  ya2: 40.15,
  empty: 40.32,
  restaurantW: 40.64,
  insaan: 41.4,
  insaanKa: 41.92,
  waitNahi: 42.01,
  nahi2: 42.22,
  ekFire: 42.7,
  fire2: 42.92,
  nextDay: 43.29,
  day: 43.69,
  dayKa: 43.83,
  service: 43.91,
  bhi: 44.28,
  bandW: 44.5,
  kar: 44.71,
  sakti: 44.79,
  saktiHai: 45.12,
  tp: 45.52,
  tpSentinel: 45.64,
  logo: 46.4,
  fireKnight: 46.6,
  dm: 47.6,
  end: 49.4333,
} as const;

/** Scene cut points (seconds), each in the middle of a pause in the voice. */
const CUTS = {
  hook: 0.0,
  friday: 4.37,
  load: 7.82,
  point: 12.85,
  who: 18.17,
  night: 22.56,
  gap: 25.08,
  product: 29.82,
  system: 32.15,
  both: 39.12,
  nextday: 42.59,
  end: 45.37,
  finish: 49.4333,
} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["hook", "friday", "load", "point", "who", "night", "gap", "product", "system", "both", "nextday", "end"];
const fr = (s: number) => Math.round(s * 30);

export const Q_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const Q_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const Q_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - Q_START[scene];
