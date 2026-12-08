/**
 * "Corporate owners" reel (Monday-morning client presentation; a connection heating inside the
 * server room's electrical cabinet; the Sentinel, clean agent model) - cue sheet in SECONDS,
 * SYNCED TO THE CLIENT'S ELEVENLABS VOICEOVER (public/audio/vo-corp.mp3, 66.77 s, 176 words).
 * Written by scripts/vo_corp_sync.py: pauses untouched. No word is cut.
 * Voice track: public/audio/vo-corp-sync.wav (66.75 s). Reel = voice + 1.9 s logo hold = 68.67 s.
 * Every caption word and picture event has its own cue, measured on the recording (see the script for
 * how). Scenes read their beats with at(scene, cue) and ats(scene, ...cues); scripts/sound_corp.py parses
 * this file. Scene cuts sit in the middle of a pause in the voice, except the cut to the cabinet, which
 * lands on "enclosed" so the product card holds through "Sentinel ka clean agent variant".
 *
 *   0.08- 1.11  Corporate owners,
 *   1.36- 2.69  this one is for you...
 *   3.37- 4.46  Imagine Monday morning.
 *   5.01- 7.24  Aaj company ki biggest client presentation hai.
 *   7.65- 8.15  Team ready.
 *   8.44- 9.20  Presentation ready.
 *   9.43-11.21  Client ten minutes mein join karega.
 *  11.80-13.09  Bas ek problem hai...
 *  13.53-14.99  jo abhi kisi ko pata nahi.
 *  15.54-19.32  Server room ke electrical cabinet mein ek connection raat se heat le raha hai.
 *  19.87-20.26  Bahar?
 *  20.68-22.05  Everything looks perfectly normal.
 *  22.45-24.07  Laptop on. Wi-Fi on.
 *  24.44-25.06  Coffee bhi aa gayi.
 *  25.56-26.33  Phir suddenly...
 *  26.71-27.59  network down.
 *  27.83-28.86  Systems offline.
 *  29.29-30.89  Aur electrical room se smoke.
 *  31.37-33.24  Ab problem sirf IT issue nahi hai.
 *  33.70-34.49  Client waiting.
 *  34.72-35.33  Team stuck.
 *  35.57-36.63  Operations stop.
 *  37.06-39.04  Aur sab ek aise fault ki wajah se...
 *  39.42-41.99  jo cabinet ke andar quietly build ho raha tha.
 *  42.48-44.21  Yahin The Sentinel ka role aata hai.
 *  44.68-48.85  Sentinel ka clean agent variant enclosed electrical spaces ko monitor karta hai,
 *  49.18-50.17  threat detect karta hai,
 *  50.39-51.21  alert bhejta hai...
 *  51.46-53.78  aur automatic suppression initiate kar sakta hai.
 *  54.27-56.41  So problem ka first sign smoke nahi...
 *  56.66-58.32  system ka alert ho sakta hai.
 *  58.77-61.73  Because corporate fire safety sirf office bachane ke liye nahi hai.
 *  62.14-64.13  Business ko rukne se bachane ke liye hai.
 *  64.64-65.28  The Sentinel...
 *  65.71-66.66  by The Fire Knight.
 */
export const CUE = {
  corp: 0.0,
  owners: 0.53,
  thisW: 1.38,
  one: 1.69,
  isW: 1.97,
  forW: 2.15,
  you: 2.33,
  imagine: 3.36,
  monday: 3.84,
  morning: 4.14,
  aaj: 5.01,
  company: 5.24,
  ki: 5.6,
  biggest: 5.86,
  client: 6.28,
  presentation: 6.54,
  presHai: 7.08,
  team: 7.65,
  teamReady: 7.82,
  pres2: 8.44,
  presReady: 8.95,
  client2: 9.66,
  ten: 10.04,
  minutes: 10.26,
  mein: 10.5,
  join: 10.62,
  karega: 10.84,
  bas: 11.8,
  basEk: 12.31,
  problem: 12.53,
  problemHai: 12.89,
  jo: 13.53,
  abhi: 13.74,
  kisi: 14.12,
  kisiKo: 14.44,
  pata: 14.56,
  pataNahi: 14.78,
  server: 15.56,
  room: 15.93,
  roomKe: 16.11,
  electrical: 16.23,
  cabinet: 16.69,
  cabMein: 17.17,
  ek: 17.43,
  connection: 17.61,
  raat: 18.13,
  raatSe: 18.49,
  heat: 18.65,
  heatLe: 18.93,
  raha: 19.05,
  rahaHai: 19.21,
  bahar: 19.87,
  everything: 20.7,
  looks: 21.07,
  perfectly: 21.27,
  normal: 21.71,
  laptop: 22.44,
  laptopOn: 22.84,
  wifi: 23.32,
  wifiOn: 23.76,
  coffee: 24.43,
  coffeeBhi: 24.65,
  aa: 24.79,
  gayi: 24.89,
  phir: 25.55,
  suddenly: 25.75,
  network: 26.7,
  down: 27.14,
  systems: 27.83,
  offline: 28.38,
  aur: 29.29,
  elec2: 29.38,
  room2: 29.9,
  se: 30.14,
  smoke: 30.36,
  ab: 31.36,
  problem2: 31.52,
  sirf: 32.0,
  it: 32.32,
  issue: 32.64,
  nahi: 32.88,
  nahiHai: 33.08,
  client3: 33.69,
  waiting: 34.05,
  team2: 34.71,
  stuck: 34.95,
  operations: 35.56,
  stop: 36.2,
  aurSab: 37.05,
  sab: 37.23,
  sabEk: 37.59,
  aise: 37.85,
  fault: 38.19,
  faultKi: 38.47,
  wajah: 38.59,
  wajahSe: 38.85,
  jo2: 39.41,
  cabinet2: 39.57,
  cabKe: 40.03,
  andar: 40.15,
  quietly: 40.57,
  build: 41.17,
  buildHo: 41.47,
  raha2: 41.57,
  tha: 41.77,
  yahin: 42.5,
  the: 42.85,
  sentinel: 43.07,
  ka: 43.55,
  role: 43.65,
  aata: 43.87,
  aataHai: 44.07,
  sentinel2: 44.68,
  senKa: 45.15,
  clean: 45.29,
  agent: 45.57,
  variant: 45.89,
  enclosed: 46.41,
  elec3: 46.99,
  spaces: 47.45,
  spacesKo: 47.87,
  monitor: 48.03,
  monKarta: 48.45,
  monHai: 48.73,
  threat: 49.19,
  detect: 49.39,
  detKarta: 49.71,
  detHai: 50.01,
  alert: 50.38,
  bhejta: 50.68,
  bhejHai: 51.04,
  aur3: 51.45,
  automatic: 51.67,
  suppression: 52.23,
  initiate: 52.75,
  kar: 53.21,
  sakta: 53.37,
  saktaHai: 53.67,
  so: 54.28,
  problem3: 54.4,
  probKa: 54.78,
  first: 54.94,
  sign: 55.3,
  smoke2: 55.72,
  smokeNahi: 56.12,
  system: 56.7,
  sysKa: 57.15,
  alert2: 57.39,
  ho: 57.77,
  sakta2: 57.89,
  sakta2Hai: 58.19,
  because: 58.76,
  corporate2: 59.02,
  fire: 59.44,
  safety: 59.74,
  sirf2: 60.22,
  office: 60.48,
  bachane: 60.82,
  ke: 61.18,
  liye: 61.28,
  nahi2: 61.42,
  nahi2Hai: 61.6,
  business: 62.18,
  bizKo: 62.63,
  rukne: 62.83,
  rukneSe: 63.21,
  bachane2: 63.33,
  ke2: 63.71,
  liye2: 63.81,
  hai2: 63.98,
  tp: 64.63,
  tpSentinel: 64.77,
  logo: 65.7,
  fireKnight: 65.88,
  dm: 66.9,
  end: 68.6667,
} as const;

/** Scene cut points (seconds): the middle of a pause in the voice, or the frame a word cut lands on. */
const CUTS = {
  hook: 0.0,
  monday: 3.03,
  problem: 11.51,
  normal: 19.59,
  down: 25.31,
  stakes: 31.13,
  fault: 36.84,
  product: 42.25,
  system: 46.2667,
  sign: 54.03,
  business: 58.54,
  end: 64.38,
  finish: 68.6667,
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
