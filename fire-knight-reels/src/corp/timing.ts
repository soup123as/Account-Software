/**
 * "Corporate owners" reel (Monday-morning client presentation; a connection heating inside the
 * server room's electrical cabinet; the Comodo) - cue sheet in SECONDS.
 * ESTIMATED at speaking pace by scripts/corp_estimate.py: no voiceover exists yet (177 words,
 * voice 68.56 s + 1.9 s logo hold = 70.47 s). Every caption word and picture event has its own
 * cue, so syncing to the client's recording is a data edit: scenes read their beats with
 * at(scene, cue) and ats(scene, ...cues); scripts/sound_corp.py parses this file.
 *
 *   0.10- 0.87  Corporate owners,
 *   1.09- 2.14  this one is for you…
 *   3.04- 4.11  Imagine Monday morning.
 *   4.48- 6.63  Aaj company ki biggest client presentation hai.
 *   7.01- 7.58  Team ready.
 *   7.94- 8.81  Presentation ready.
 *   9.17-10.82  Client ten minutes mein join karega.
 *  11.36-12.32  Bas ek problem hai…
 *  12.70-14.35  jo abhi kisi ko pata nahi.
 *  14.84-16.69  Server room ke electrical cabinet mein
 *  16.92-18.86  ek connection raat se heat le raha hai.
 *  19.45-19.82  Bahar?
 *  20.20-21.56  Everything looks perfectly normal.
 *  21.94-22.51  Laptop on.
 *  22.89-23.46  Wi-Fi on.
 *  23.84-24.90  Coffee bhi aa gayi.
 *  25.48-26.15  Phir suddenly…
 *  26.78-27.35  network down.
 *  27.98-28.65  Systems offline.
 *  29.28-30.64  Aur electrical room se smoke.
 *  31.22-33.07  Ab problem sirf IT issue nahi hai.
 *  33.61-34.28  Client waiting.
 *  34.95-35.42  Team stuck.
 *  36.10-36.87  Operations stop.
 *  37.59-39.43  Aur sab ek aise fault ki wajah se…
 *  39.80-42.24  jo cabinet ke andar quietly build ho raha tha.
 *  42.87-44.71  Yahin The Comodo ka role aata hai.
 *  45.84-48.48  Comodo enclosed electrical spaces ko monitor karta hai,
 *  48.77-49.83  threat detect karta hai,
 *  50.12-51.67  camera se verify karta hai,
 *  51.96-52.82  alert bhejta hai,
 *  53.20-55.55  aur automatic suppression initiate kar sakta hai.
 *  56.18-57.82  So problem ka first sign smoke nahi…
 *  58.25-59.80  system ka alert ho sakta hai.
 *  60.39-61.65  Because corporate fire safety
 *  61.85-63.79  sirf office bachane ke liye nahi hai.
 *  64.22-66.36  Business ko rukne se bachane ke liye hai.
 *  66.95-67.62  The Comodo
 *  67.89-68.56  by The Fire Knight.
 */
export const CUE = {
  corp: 0.0,
  owners: 0.49,
  thisW: 1.09,
  one: 1.28,
  isW: 1.48,
  forW: 1.67,
  you: 1.87,
  imagine: 3.04,
  monday: 3.44,
  morning: 3.73,
  aaj: 4.48,
  company: 4.68,
  ki: 5.07,
  biggest: 5.27,
  client: 5.56,
  presentation: 5.86,
  presHai: 6.35,
  team: 7.01,
  teamReady: 7.2,
  pres2: 7.94,
  presReady: 8.43,
  client2: 9.17,
  ten: 9.46,
  minutes: 9.66,
  mein: 9.95,
  join: 10.15,
  karega: 10.34,
  bas: 11.36,
  basEk: 11.55,
  problem: 11.75,
  problemHai: 12.04,
  jo: 12.7,
  abhi: 12.89,
  kisi: 13.19,
  kisiKo: 13.48,
  pata: 13.68,
  pataNahi: 13.97,
  server: 14.84,
  room: 15.14,
  roomKe: 15.33,
  electrical: 15.53,
  cabinet: 16.02,
  cabMein: 16.42,
  ek: 16.92,
  connection: 17.12,
  raat: 17.51,
  raatSe: 17.71,
  heat: 17.9,
  heatLe: 18.1,
  raha: 18.29,
  rahaHai: 18.59,
  bahar: 19.45,
  everything: 20.2,
  looks: 20.6,
  perfectly: 20.79,
  normal: 21.19,
  laptop: 21.94,
  laptopOn: 22.24,
  wifi: 22.89,
  wifiOn: 23.18,
  coffee: 23.84,
  coffeeBhi: 24.13,
  aa: 24.33,
  gayi: 24.52,
  phir: 25.48,
  suddenly: 25.68,
  network: 26.78,
  down: 27.08,
  systems: 27.98,
  offline: 28.28,
  aur: 29.28,
  elec2: 29.48,
  room2: 29.97,
  se: 30.17,
  smoke: 30.36,
  ab: 31.22,
  problem2: 31.42,
  sirf: 31.71,
  it: 31.91,
  issue: 32.2,
  nahi: 32.5,
  nahiHai: 32.79,
  client3: 33.61,
  waiting: 33.9,
  team2: 34.95,
  stuck: 35.15,
  operations: 36.1,
  stop: 36.59,
  aurSab: 37.59,
  sab: 37.78,
  sabEk: 37.98,
  aise: 38.17,
  fault: 38.47,
  faultKi: 38.66,
  wajah: 38.86,
  wajahSe: 39.15,
  jo2: 39.8,
  cabinet2: 40.0,
  cabKe: 40.39,
  andar: 40.59,
  quietly: 40.88,
  build: 41.28,
  buildHo: 41.47,
  raha2: 41.67,
  tha: 41.96,
  yahin: 42.87,
  the: 43.16,
  comodo: 43.36,
  ka: 43.75,
  role: 43.95,
  aata: 44.14,
  aataHai: 44.44,
  comodo2: 45.84,
  enclosed: 46.23,
  elec3: 46.53,
  spaces: 47.02,
  spacesKo: 47.32,
  monitor: 47.51,
  monKarta: 47.91,
  monHai: 48.2,
  threat: 48.77,
  detect: 48.96,
  detKarta: 49.26,
  detHai: 49.55,
  camera: 50.12,
  camSe: 50.51,
  verify: 50.71,
  verKarta: 51.1,
  verHai: 51.4,
  alert: 51.96,
  bhejta: 52.25,
  bhejHai: 52.55,
  aur3: 53.2,
  automatic: 53.4,
  suppression: 53.89,
  initiate: 54.29,
  kar: 54.78,
  sakta: 54.98,
  saktaHai: 55.27,
  so: 56.18,
  problem3: 56.37,
  probKa: 56.67,
  first: 56.86,
  sign: 57.06,
  smoke2: 57.25,
  smokeNahi: 57.45,
  system: 58.25,
  sysKa: 58.55,
  alert2: 58.74,
  ho: 59.04,
  sakta2: 59.23,
  sakta2Hai: 59.53,
  because: 60.39,
  corporate2: 60.68,
  fire: 61.08,
  safety: 61.27,
  sirf2: 61.85,
  office: 62.04,
  bachane: 62.34,
  ke: 62.73,
  liye: 62.93,
  nahi2: 63.22,
  nahi2Hai: 63.52,
  business: 64.22,
  bizKo: 64.52,
  rukne: 64.71,
  rukneSe: 65.01,
  bachane2: 65.2,
  ke2: 65.6,
  liye2: 65.79,
  hai2: 66.09,
  tp: 66.95,
  tpComodo: 67.14,
  logo: 67.89,
  fireKnight: 68.08,
  dm: 69.08,
  end: 70.4667,
} as const;

/** Scene cut points (seconds), each in the middle of a pause in the voice. */
const CUTS = {
  hook: 0.0,
  monday: 2.59,
  problem: 11.09,
  normal: 19.16,
  down: 25.19,
  stakes: 30.93,
  fault: 37.23,
  product: 42.55,
  system: 45.54,
  sign: 55.86,
  business: 60.1,
  end: 66.66,
  finish: 70.4667,
} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["hook", "monday", "problem", "normal", "down", "stakes", "fault", "product", "system", "sign", "business", "end"];
const fr = (s: number) => Math.round(s * 30);

export const Q_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const Q_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const Q_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - Q_START[scene];
