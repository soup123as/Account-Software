/**
 * Christmas reel "Har Santa laal kapdon mein nahi aata" x The Sentinel (the client's own script of
 * 24 Dec 2026; the product passage rewritten the same day) - cue sheet in SECONDS.
 * ESTIMATED at speaking pace by scripts/santa_estimate.py: no voiceover exists yet (145 words,
 * 244 syllables; voice 54.56 s + 2.5 s end frame = 57.07 s). Every caption word and picture
 * event has its own cue, so syncing to the client's recording is a data edit: scenes read their beats
 * with at(scene, cue) and ats(scene, ...cues); scripts/sound_santa.py parses this file.
 *
 *   0.10- 2.06  Har Santa laal kapdon mein nahi aata.
 *   2.58- 3.94  Koi taxi chalata hai.
 *   4.42- 5.88  Koi delivery karta hai.
 *   6.40- 9.63  Koi subah se shaam tak gaadi chalakar apna ghar chalata hai.
 *  10.17-15.11  Aur ghar par koi uske laaye hue gifts ka nahi… uske lautne ka intezaar karta hai.
 *  15.67-21.37  Lekin gaadi ke andar ek electrical fault ya overheating, kab emergency ban jaaye, pata nahi chalta.
 *  21.93-26.63  Sochiye, aap driving kar rahe hain aur bonnet ke andar aag shuru ho chuki hai.
 *  27.15-29.66  Toh bonnet ke andar... kaun dekh raha hai?
 *  30.26-30.98  The Sentinel.
 *  32.03-34.51  Aag aur tezi se badhti garmi detect karta hai.
 *  35.01-36.34  Phone par alert bhejta hai.
 *  36.86-40.92  Aur jahan aag hai, wahin... automatic suppression shuru kar sakta hai.
 *  41.48-44.62  Taaki aapka poora dhyaan... gaadi safely rokne par rahe.
 *  45.18-49.37  Kyunki ghar par intezaar gaadi ka nahi, gaadi chalane wale ka hota hai.
 *  49.95-52.63  This Christmas, the greatest gift is coming home safely.
 *  53.21-54.56  Merry Christmas from The Fire Knight.
 */
export const CUE = {
  har: 0.1,
  santa: 0.3,
  laal: 0.62,
  kapdon: 0.82,
  mein: 1.14,
  nahi: 1.34,
  aata: 1.66,
  koi: 2.58,
  taxi: 2.9,
  chalata: 3.21,
  chalataHai: 3.64,
  koi2: 4.42,
  delivery: 4.73,
  karta: 5.27,
  kartaHai: 5.59,
  koi3: 6.4,
  subah: 6.72,
  se: 7.04,
  shaam: 7.24,
  tak: 7.44,
  gaadi: 7.65,
  chalakar: 7.96,
  apna: 8.39,
  ghar: 8.71,
  chalata2: 8.91,
  chalata2Hai: 9.34,
  aur: 10.17,
  ghar2: 10.37,
  par: 10.58,
  koi4: 10.78,
  uske: 11.1,
  laaye: 11.41,
  hue: 11.73,
  gifts: 12.04,
  ka: 12.25,
  giftsNahi: 12.45,
  uske2: 13.24,
  lautne: 13.55,
  lautneKa: 13.87,
  intezaar: 14.07,
  karta2: 14.5,
  karta2Hai: 14.82,
  lekin: 15.67,
  gaadi2: 15.99,
  ke: 16.3,
  andar: 16.5,
  ek: 16.82,
  electrical: 17.02,
  fault: 17.57,
  ya: 17.77,
  overheating: 17.97,
  kab: 18.8,
  emergency: 19.01,
  ban: 19.55,
  jaaye: 19.75,
  pata: 20.34,
  pataNahi: 20.65,
  chalta: 20.97,
  sochiye: 21.93,
  aap: 22.65,
  driving: 22.86,
  kar: 23.17,
  rahe: 23.38,
  hain: 23.69,
  aur2: 24.26,
  bonnet: 24.47,
  ke2: 24.78,
  andar2: 24.99,
  aag: 25.3,
  shuru: 25.51,
  ho: 25.82,
  chuki: 26.02,
  chukiHai: 26.34,
  toh: 27.15,
  bonnet2: 27.36,
  ke3: 27.67,
  andar3: 27.88,
  kaun: 28.64,
  dekh: 28.84,
  raha: 29.05,
  rahaHai: 29.36,
  the: 30.26,
  sentinel: 30.46,
  aag2: 32.03,
  aur3: 32.23,
  tezi: 32.43,
  se2: 32.75,
  badhti: 32.95,
  garmi: 33.27,
  detect: 33.59,
  karta3: 33.9,
  karta3Hai: 34.22,
  phone: 35.01,
  par2: 35.21,
  alert: 35.42,
  bhejta: 35.73,
  bhejtaHai: 36.05,
  aur4: 36.86,
  jahan: 37.07,
  aag3: 37.38,
  hai: 37.58,
  wahin: 38.04,
  automatic: 38.82,
  suppression: 39.37,
  shuru2: 39.79,
  kar2: 40.11,
  sakta: 40.31,
  saktaHai: 40.63,
  taaki: 41.48,
  aapka: 41.8,
  poora: 42.11,
  dhyaan: 42.43,
  gaadi3: 43.06,
  safely: 43.38,
  rokne: 43.7,
  par3: 44.01,
  rahe2: 44.21,
  kyunki: 45.18,
  ghar3: 45.5,
  par4: 45.7,
  intezaar2: 45.9,
  gaadi4: 46.33,
  ka2: 46.65,
  nahi2: 46.85,
  gaadi5: 47.5,
  chalane: 47.81,
  wale: 48.24,
  ka3: 48.56,
  hota: 48.76,
  hotaHai: 49.08,
  this: 49.95,
  christmas: 50.15,
  theW: 50.78,
  greatest: 50.98,
  gift: 51.3,
  is: 51.5,
  coming: 51.7,
  home: 52.02,
  safely2: 52.22,
  merry: 53.21,
  christmas2: 53.52,
  from: 53.84,
  fireKnight: 54.04,
  tag: 54.99,
  num: 55.49,
  end: 57.0667,
} as const;

/** Scene cut points (seconds), each in a pause in the voice (two land on their word: the van, the fire). */
const CUTS = {
  street: 0.0,
  van: 4.32,
  day: 6.14,
  home: 13.05,
  risk: 15.39,
  pov: 21.65,
  fire: 24.19,
  product: 29.96,
  sense: 33.52,
  alert: 34.76,
  spray: 36.6,
  stop: 41.2,
  arrive: 44.9,
  door: 47.38,
  end: 52.92,
  finish: 57.0667,
} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["street", "van", "day", "home", "risk", "pov", "fire", "product", "sense", "alert", "spray", "stop", "arrive", "door", "end"];
const fr = (s: number) => Math.round(s * 30);

export const X_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const X_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const X_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - X_START[scene];
