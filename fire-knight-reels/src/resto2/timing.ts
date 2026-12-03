/**
 * "Restaurant owners 2" reel (the electrical point behind the kitchen; the Sentinel) - cue sheet in SECONDS,
 * SYNCED TO THE CLIENT'S ELEVENLABS VOICEOVER (public/audio/vo-resto2.mp3, 52.48 s, 122 words).
 * Written by scripts/vo_resto2_sync.py: every pause shortened to 60% of its length. No word is cut.
 * Voice track: public/audio/vo-resto2-sync.wav (47.86 s). Reel = voice + 1.9 s logo hold = 49.77 s.
 * Phrase starts and ends are measured; the words inside the longer phrases were located by hand from the
 * recording's level. Scenes read their beats with at(scene, cue); scripts/sound_resto2.py parses this file.
 * THE PRODUCT IS NOW THE SENTINEL: the lines marked [silent] below are what this recording says, they
 * are silenced in the voice track and keep their time, and the picture shows the Sentinel lines in their
 * place (see scenes.tsx). Record a new take from VO_ELEVENLABS_40s.txt, then drop --mute.
 *
 *   0.08- 1.06  Restaurant owner ho?
 *   1.35- 4.00  Sabse dangerous cheez stove nahi ho...
 *   4.24- 4.45  toh?
 *   4.82- 5.54  Friday night.
 *   5.75- 6.57  Restaurant full.
 *   6.78- 7.92  Orders nonstop.
 *   8.13-13.14  Fryer, exhaust, AC, fridge, lights... sab ek saath load par.
 *  13.43-15.06  Aur peeche ek electrical point...
 *  15.27-15.99  heat ho raha hai.
 *  16.28-18.39  Na flame. Na smoke. Na smell.
 *  18.72-19.45  Notice kaun karega?
 *  19.72-20.53  Chef busy hai.
 *  20.72-21.58  Manager floor par.
 *  21.80-22.77  Customers ko pata nahi.
 *  23.08-23.68  Aur raat ko,
 *  23.82-24.57  band hone ke baad?
 *  24.87-25.31  Koi nahi.
 *  25.57-26.38  Yahin gap hai.
 *  26.65-30.03  Fire visible hone ka wait karoge... ya system ko dekhne doge?
 *  30.35-31.08  The Protector.   [silent]
 *  31.29-32.11  Ceiling-mounted.   [silent]
 *  32.30-34.98  Twenty-four seven flame, heat, gas monitor.   [silent]
 *  35.17-35.91  Photo capture.   [silent]
 *  36.09-37.38  Alert seedha phone par.   [silent]
 *  37.59-39.43  Water-based suppression, automatically.   [silent]
 *  39.66-41.51  Busy dinner ho ya empty restaurant...
 *  41.71-42.84  insaan ka wait nahi.
 *  43.08-45.56  Ek fire next day ka service bhi band kar sakti hai.
 *  45.83-46.54  The Protector...   [silent]
 *  46.74-47.86  by The Fire Knight.
 */
export const CUE = {
  owner: 0.0,
  sabse: 1.35,
  stove: 3.08,
  toh2: 4.24,
  friday: 4.82,
  full: 5.75,
  orders: 6.78,
  fryer: 8.18,
  exhaust: 8.84,
  ac: 9.68,
  fridge: 10.4,
  lights: 10.88,
  sab: 11.7,
  load: 12.68,
  peeche: 13.52,
  point: 14.19,
  heatW: 15.27,
  naFlame: 16.28,
  naSmoke: 17.09,
  naSmell: 17.92,
  notice: 18.72,
  chef: 19.72,
  manager: 20.72,
  customers: 21.8,
  raat: 23.15,
  band: 23.82,
  koi: 24.87,
  yahin: 25.57,
  gap: 25.81,
  visible: 26.65,
  wait: 27.61,
  ya: 28.83,
  system: 28.99,
  pname: 30.35,
  ceiling: 31.29,
  tw: 32.3,
  flame: 33.29,
  heat: 33.87,
  gas: 34.25,
  monitor: 34.61,
  photo: 35.17,
  alert: 36.09,
  phone: 36.94,
  water: 37.59,
  autoW: 38.79,
  busy: 39.66,
  empty: 40.48,
  insaan: 41.71,
  waitNahi: 42.25,
  ekFire: 43.08,
  nextDay: 43.67,
  bandW: 44.79,
  tp: 45.83,
  logo: 46.74,
  dm: 47.94,
  end: 49.7667,
} as const;

/** Scene cut points (seconds), each in the middle of a pause in the voice. */
const CUTS = {
  hook: 0.0,
  friday: 4.63,
  load: 8.03,
  point: 13.28,
  who: 18.55,
  night: 22.92,
  gap: 25.44,
  product: 30.19,
  system: 32.2,
  both: 39.55,
  nextday: 42.96,
  end: 45.7,
  finish: 49.7667,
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
