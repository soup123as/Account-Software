/**
 * "Restaurant owners" reel (a normal busy day; the Protector) - cue sheet in SECONDS.
 * No voiceover exists yet: these are ESTIMATES (0.35 s a word, 0.3 s between phrases; 134 words).
 * The client's full script is about 300 words (two minutes spoken) against its own 52-second marks, so this
 * is a cut of it: every section kept, repeated lines dropped (see src/resto/VO_SCRIPT.md).
 * When the client's VO arrives, replace the numbers with its phrase timecodes; scenes read their beats
 * with at(scene, cue) and scripts/sound_resto.py parses this same file.
 *
 *  Restaurant owner ho?
 *  Toh ek normal busy day hi kabhi-kabhi sabse risky day hota hai.
 *  Subah kitchen open hota hai.
 *  Gas on.
 *  Fryer heat up.
 *  Tandoor ready.
 *  Everything normal.
 *  Phir lunch rush start.
 *  Ek pan overheat hua?
 *  Side mein rakho, next order nikalo.
 *  Agar fire wahi start ho jahan kisi ka attention hi nahi hai...
 *  toh first response kya hai?
 *  Chef notice kare?
 *  Ya pehle system react kare?
 *  Ek incident means:
 *  Kitchen stop.
 *  Orders cancel.
 *  Aur customers?
 *  Woh reopening tak wait nahi karte.
 *  The Fire Knight ka protection system
 *  risk area ko monitor karne,
 *  fire ko early detect karne
 *  aur automatic response initiate karne ke liye designed hai.
 *  Par ek sawaal aur add karo:
 *  kya mera restaurant khud respond kar sakta hai?
 *  Usko protect karne ka decision kal par mat chhodiye.
 *  The Fire Knight.
 */
export const CUE = {
  owner: 0.0,
  toh: 1.35,
  kabhi: 3.45,
  risky: 3.8,
  subah: 5.85,
  gas: 7.9,
  fryer: 8.9,
  tandoor: 10.25,
  normal: 11.25,
  phir: 12.25,
  rush: 12.6,
  pan: 13.95,
  overheat: 14.65,
  side: 15.65,
  next: 16.7,
  agar: 18.05,
  jahan: 19.8,
  first: 22.55,
  kya: 23.6,
  chef: 24.6,
  ya: 25.95,
  system: 26.65,
  incident: 28.0,
  stop: 29.35,
  cancel: 30.35,
  customers: 31.35,
  woh: 32.35,
  wait: 33.4,
  tfk: 34.75,
  protection: 36.15,
  riskArea: 37.15,
  monitor: 38.2,
  early: 39.2,
  detect: 40.25,
  auto: 41.25,
  designed: 43.35,
  sawaal: 44.7,
  add: 46.1,
  mera: 47.1,
  khud: 48.15,
  decision: 50.2,
  kal: 51.95,
  mat: 52.65,
  logo: 53.65,
  dm: 55.15,
  end: 57.25,
} as const;

/** Scene cut points (seconds); each will sit in a VO pause once the VO exists. */
const CUTS = {
  hook: 0.0,
  morning: 5.68,
  rush: 12.08,
  blind: 17.88,
  loss: 27.84,
  product: 34.59,
  system: 36.98,
  close: 44.53,
  end: 50.03,
  finish: 57.25,
} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["hook", "morning", "rush", "blind", "loss", "product", "system", "close", "end"];
const fr = (s: number) => Math.round(s * 30);

export const R_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const R_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const R_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - R_START[scene];
