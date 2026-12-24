import { at } from "./timing";

/*
 * The shared pieces of the last reels, bound to this reel's cue sheet: the bloomed set shot, the spot,
 * the small gold-edged tag, the caption hand-over helpers and the camera moves.
 */
export { ON_LEAD, Shot, Spot, Tag, early, leave } from "../taala/kit";
export { mixCam, move, push } from "../taala/cams";

/**
 * The frames several cues are heard on, local to a scene. Every caption is given these as `heard`, one per
 * word, so each word arrives as the voice says it; picture events use the same frames.
 */
export const ats = (scene: Parameters<typeof at>[0], ...cues: Parameters<typeof at>[1][]) => cues.map((c) => at(scene, c));
