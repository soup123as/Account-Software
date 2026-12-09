import type { CapWord } from "../cards/kit";

/**
 * "Ek hi kamra" - online sellers x The Comodo. Cue sheet in SECONDS.
 *
 * NO VOICEOVER EXISTS YET: every time below is an ESTIMATE at about 2.4 words a second (81 words,
 * 34.6 s of voice, 37.4 s with the end card). When the recording arrives, put its phrase timecodes into
 * PHRASES and its pauses into CUTS: the scenes, the captions and the meter all read this one file.
 *
 * A leading * marks the key word of a caption group (gold pill). A | splits a phrase into caption groups.
 */
export const PHRASES: [number, number, string][] = [
  [0.15, 2.3, "Online sellers, | aapka *business | online hai."],
  [2.6, 3.05, "*Stock?"],
  [3.3, 4.55, "Ek hi | *kamre mein."],
  [4.9, 5.75, "Packing *khatam."],
  [6.0, 6.6, "Light *off."],
  [6.85, 8.35, "Mosquito *coil | jalti rahi."],
  [8.75, 10.9, "Yahin kaam | aata hai | The *Comodo."],
  [11.4, 11.9, "*Pehla:"],
  [12.1, 14.2, "flame aur | badhti heat | *detect karta hai,"],
  [14.45, 16.05, "taaki aag | *chhupi na rahe."],
  [16.35, 16.85, "*Doosra:"],
  [17.05, 19.3, "photo leta hai | aur *alert | bhejta hai,"],
  [19.55, 21.05, "taaki aapko | *pata chale."],
  [21.35, 21.85, "*Teesra:"],
  [22.05, 24.95, "*automatic suppression | initiate kar | sakta hai,"],
  [25.2, 27.4, "taaki jawaab | aapka *intezaar | na kare."],
  [27.85, 28.8, "Aap *sote hain."],
  [29.15, 30.25, "*Aag nahi soti."],
  [30.7, 32.6, "Yeh reel | us *seller ko | bhejiye"],
  [32.8, 34.6, "jiski packing | *raat ko | hoti hai."],
];

const syl = (w: string) => Math.max(1, (w.toLowerCase().match(/[aeiou]+/g) ?? []).length) + 0.6;

/** Caption words: the words of a phrase spread across it by syllable weight. */
export const WORDS: CapWord[] = (() => {
  const all: CapWord[] = [];
  let g = 0;
  for (const [s, e, text] of PHRASES) {
    const groups = text.split("|").map((x) => x.trim().split(/\s+/));
    const flat = groups.flat();
    const wt = flat.map((w) => syl(w.replace("*", "")));
    const tot = wt.reduce((a, b) => a + b, 0);
    let acc = 0;
    let k = 0;
    for (const grp of groups) {
      for (const raw of grp) {
        const a = s + (acc / tot) * (e - s);
        acc += wt[k++];
        const b = s + (acc / tot) * (e - s);
        all.push({ w: raw.replace("*", ""), s: a, e: b, g, key: raw.startsWith("*") });
      }
      g++;
    }
  }
  return all;
})();

/** Start time of a spoken word (letters only, lower case); `nth` picks a repeat. */
const w = (word: string, nth = 0) => {
  const hits = WORDS.filter((x) => x.w.toLowerCase().replace(/[^a-z]/g, "") === word);
  if (!hits[nth]) throw new Error(`cue word not found: ${word} #${nth}`);
  return hits[nth].s;
};

/** Picture cues: each is the time a word is heard. */
export const CUE = {
  hook: w("online"),
  stock: w("stock"),
  ekHi: w("ek"),
  kamre: w("kamre"),
  packing: w("packing"),
  lightOff: w("light"),
  coil: w("mosquito"),
  coilW: w("coil"),
  jalti: w("jalti"),
  rahi: w("rahi"),
  yahin: w("yahin"),
  comodoW: w("the"),
  pehla: w("pehla"),
  flame: w("flame"),
  heatW: w("heat"),
  detectW: w("detect"),
  taaki1: w("taaki", 0),
  doosra: w("doosra"),
  photo: w("photo"),
  alertW: w("alert"),
  bhejta: w("bhejta"),
  taaki2: w("taaki", 1),
  teesra: w("teesra"),
  automatic: w("automatic"),
  suppressionW: w("suppression"),
  initiateW: w("initiate"),
  taaki3: w("taaki", 2),
  aap: w("aap"),
  aag: w("aag", 1),
  yehReel: w("yeh"),
  sellerW: w("seller"),
  bhejiye: w("bhejiye"),
  jiski: w("jiski"),
  voiceEnd: PHRASES[PHRASES.length - 1][1],
} as const;

/** Scene cuts (seconds). Each sits in a pause, 0.1 s before the scene's first word. */
const CUTS = {
  hook: 0.0,
  gap: 4.75,
  product: 8.6,
  step1: 11.3,
  step2: 16.25,
  step3: 21.25,
  punch: 27.6,
  ask: 30.6,
  end: 34.9,
  total: 37.4,
} as const;

export type SceneKey = Exclude<keyof typeof CUTS, "total">;
export const ORDER: SceneKey[] = ["hook", "gap", "product", "step1", "step2", "step3", "punch", "ask", "end"];
export const fr = (s: number) => Math.round(s * 30);

export const O_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<SceneKey, number>;
export const O_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.total) - fr(CUTS[k])]),
) as Record<SceneKey, number>;
export const O_TOTAL = fr(CUTS.total);

/** Frame of a cue, local to a scene. */
export const at = (scene: SceneKey, cue: keyof typeof CUE) => fr(CUE[cue]) - O_START[scene];

/** The meter: one gap closes on each "taaki". */
export const GAPS = [CUE.taaki1, CUE.taaki2, CUE.taaki3];
