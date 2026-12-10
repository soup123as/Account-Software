import { E, ip, prog } from "../fk/theme";
import { Cam } from "../shop/fx";
import { KNOB } from "./Checks";
import { LOCK, PEEP } from "./Door";
import { IND } from "./Lift";
import { FRIDGE, INV, PLUGS, ROUTER } from "./Living";

/* The door, from the corridor. The lock is anchored low so the bolt above it stays under the captions. */
export const LOCK_TIGHT: Cam = { z: 13, cx: LOCK.x, cy: LOCK.y, ay: 1300 };
export const LOCK_MID: Cam = { z: 8.5, cx: LOCK.x, cy: LOCK.y - 4, ay: 1250 };
export const LATCH: Cam = { z: 3.4, cx: LOCK.x - 26, cy: LOCK.y - 8, ay: 1200 };
export const DOOR_WIDE: Cam = { z: 0.92, cx: 540, cy: 1130, ay: 1190 };
/** The lower door: bolt and padlock high in the picture, the threshold at y 1373, so the light under the door stays inside the safe box. */
export const DOOR_LOW: Cam = { z: 1.15, cx: 540, cy: LOCK.y, ay: 900 };
export const PEEP_C: Cam = { z: 9, cx: PEEP.x, cy: PEEP.y, ay: 1100 };

/* The lift and the kitchen. */
export const LIFT_C: Cam = { z: 1, cx: 540, cy: 960, ay: 1020 };
export const LIFT_IN: Cam = { z: 1.08, cx: 540, cy: IND.y, ay: 870 };
export const LIFT_IND: Cam = { z: 1.5, cx: 540, cy: IND.y, ay: 1000 };
/* One burner and its knob: close enough that "is it off?" is a real question in the dark. */
export const KNOB_C: Cam = { z: 2.0, cx: KNOB.x + 60, cy: 1150, ay: 1130 };
export const CLOSE: Cam = { z: 1, cx: 540, cy: 960 };

/* The living room. */
export const FRIDGE_C: Cam = { z: 1.5, cx: FRIDGE.x, cy: 1320, ay: 1060 };
export const ROUTER_C: Cam = { z: 2.4, cx: ROUTER.x - 60, cy: 1370, ay: 1100 };
export const INV_C: Cam = { z: 2.1, cx: INV.x - 10, cy: 1420, ay: 1080 };
export const SOFA_C: Cam = { z: 1.05, cx: 540, cy: 1420, ay: 1210 };
export const BOARD_CAM: Cam = { z: 2.9, cx: PLUGS.x + 4, cy: 1512, ay: 1210 };
/* Fridge to sofa inside the safe width (x 130 to 950). */
export const ALL_C: Cam = { z: 0.6, cx: 112, cy: 1210, ay: 1060 }; // fridge to sofa inside x 130-950; the room between y 850 and 1270, the "?" row under it
export const ROOM_C: Cam = { z: 0.9, cx: 540, cy: 1210, ay: 1130 };
export const ALARM_C: Cam = { z: 1.5, cx: 330, cy: 1010, ay: 1040 };
export const EXT_C: Cam = { z: 1.7, cx: 900, cy: 1290, ay: 1080 };
export const MON_C: Cam = { z: 0.95, cx: 540, cy: 1130, ay: 1056 }; // ceiling at y 800, floor at y 1465: the sofa stays above the safe box's bottom edge
export const RESP_C: Cam = { z: 1.0, cx: 560, cy: 1250, ay: 1165 }; // ceiling at y 775, floor at y 1475
export const UNIT_C: Cam = { z: 2.0, cx: 540, cy: 930, ay: 1010 };
export const INSIDE_C: Cam = { z: 0.95, cx: 540, cy: 1130, ay: 1040 }; // ceiling at y 784, floor at y 1449

/**
 * From one camera to another. The zoom is interpolated as a ratio (a move from z 1 to z 9 passes z 3 half
 * way, not z 5), which is what an even push looks like; the positions go straight.
 */
export const mixCam = (a: Cam, b: Cam, p: number): Cam => ({
  z: a.z * Math.pow(b.z / a.z, p),
  cx: ip(p, [0, 1], [a.cx, b.cx]),
  cy: ip(p, [0, 1], [a.cy, b.cy]),
  ax: ip(p, [0, 1], [a.ax ?? 540, b.ax ?? 540]),
  ay: ip(p, [0, 1], [a.ay ?? 960, b.ay ?? 960]),
});

/** `mixCam` across the frames f0..f1 with the camera ease. */
export const move = (a: Cam, b: Cam, f: number, f0: number, f1: number, ease: (t: number) => number = E.cam) => mixCam(a, b, prog(f, f0, f1, ease));

/** A slow push on a held shot: `k` of extra zoom by frame f1. */
export const push = (c: Cam, f: number, f0: number, f1: number, k = 0.04): Cam => ({ ...c, z: c.z * (1 + prog(f, f0, f1) * k) });
