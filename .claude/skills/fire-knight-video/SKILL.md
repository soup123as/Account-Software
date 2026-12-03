---
name: fire-knight-video
description: Build a premium cinematic 9:16 reel for The Fire Knight (thefireknight.in) in Remotion - black frame, DM Sans + Anton type, gold #f0b242 accent, detailed machines (haul trucks, buses, gensets, server rooms) and the real Ranger/Sentinel/Comodo/Protector/Guardian products in every scene, ending on the official shield logo. Use for any Fire Knight reel, short video, motion ad or animated post, including "make a Fire Knight video", "Operator Akela style", "same as the last Fire Knight reel", or a storyboard/script for The Fire Knight.
---

# The Fire Knight: cinematic product reels ("Steel & Gold")

A Fire Knight reel looks like a premium automotive or engineering ad. It is quiet, dark and confident. One idea at a time sits on a black frame, a detailed real-coloured machine is always on screen, a single gold accent is used in the type, and it ends on the shield logo.

The reference implementation is **Operator Akela v8** in `fire-knight-reels/` (repo `soup123as/account-software`) or in `assets/engine/` of this skill. **Start every new reel by copying that engine.** Change the content, not the system.

The client approves every stage and does all posting. Never publish, schedule, comment or DM.

## 1. The three rules that make it premium
1. **Less on screen.** At most three things per frame: one text group, one machine or product, and at most one supporting detail (a reticle, a label or a progress line). No header bar, no brand pill, no HUD clutter, no clocks or status chips "for flavour". If a frame feels busy, delete something.
2. **The machine is the hero.** Every scene shows a machine (dumper, truck, bus, excavator, DG set, rack, panel, room) or a real Fire Knight product. Text never plays over an empty frame. Product-first is the brand: the viewer must always see *what* is protected and *what* protects it.
3. **Calm type, one accent, real objects.** Small, crisp DM Sans sentences with one Anton hit. Gold marks only the key word, and text is otherwise white or #fafafa. Machines, fire, lamps and products keep their real colours.

## 1b. Curiosity hook (every reel opens a loop and closes it late)
The reel must make the viewer **need** the ending. Build it in both the script and the visuals:

1. **Frame 0 is a finished poster.** It is the thumbnail and the scroll-stopper, so it must never be black or half-typed. At frame 0 the hook line is already fully on screen (scan-revealed before the start, then the scanner makes one live pass over it from frame 3). Behind it is one unexplained visual: a fire-orange heat signature pulsing in the engine bay, with the machine's silhouette rim-lit in the dark (exposure about 30%, not black). Sound: a heartbeat thud synced to the pulse.
2. **Open loop in the first line (≤ 0.5 s to start, done by 3.5 s).** Promise an answer without giving it. The pattern is: *"Ek cheez [is asset] ko [bacha sakti hai / bachati hai]."* + twist *"[OBVIOUS ANSWER] NAHI."*
   - Operator Akela: "Ek cheez is dumper ko BACHA SAKTI HAI." → "OPERATOR NAHI."
   - Other loops that work: "Is truck ki aag 2 baje kaun dekhega?" → "DRIVER NAHI." · "Extinguisher laga hai. PHIR BHI KHATRA?" · "Is generator room mein ek cheez missing hai."
   - The asset is named by the 5th word. The twist is a Display hit, with the gold word on the twist.
3. **Reveal by camera, not by cut.** Start tight on the mystery (z ≈ 2.3 on the hot spot) and pull back while the line types, so the scale of the machine arrives as part of the hook.
4. **Re-hook at 50–60% of the reel**, right before the answer. Ask it again as a Display hit over the unattended risk ("TOH PHIR KAUN?"), with the music bed dropped to the sub for that beat.
5. **Payoff = the product.** The real product render answers the loop (rise + light sweep + name label), followed by the line and then the logo end frame. Never answer the loop before ~65% of the reel.
6. Don't use cheap retention bait: no "watch till the end", fake countdowns, timers implying response times, or clickbait claims. The loop must be honest and answered.

## 2. Brand system

### Colour (fixed)
**Brand colours are for text, background and UI graphics only.** Physical things (machines, fire, lamps, safety kit, products) keep their real-world colours. Never recolour an object to match the brand.

**Brand: text, background, UI** (`C` in `theme.ts`)
| Token | Hex | Use |
|---|---|---|
| `black` | `#000000` | Background, always. Site primary `#080808` is acceptable for panels |
| `white` | `#FFFFFF` | Display (Anton) text |
| `fa` | `#FAFAFA` | DM Sans sentences and supporting text (75% opacity for support lines) |
| `gold` | `#F0B242` | The only text accent (one key word per group), plus UI graphics: thermal scan line, sensing line, reticle on detect, active step index, hero accent line |
| silver | `#9C9CA4` | Small caps labels only |

**Real-world: objects** (`REAL` in `theme.ts`)
| Object | Colour |
|---|---|
| Mining haul truck / HEMM | Industrial yellow body graded for night light (`#F2B630` → `#D39A1C` → `#5C3F08`), black tyres, steel-grey rims, chassis, deck plate and fuel tank, dark glass |
| Fire and heat | Natural: white-hot core `#FFF4DC` → `#FFB33A` → `#FF6A1A` → `#E2361A` |
| Dashboard warning lamps, park brake, gauge red zone | Red `#E3281C` |
| Rotating beacon and its light rings | Amber `#FFA41A` |
| Floodlights | Sodium `#FFBE6A` |
| Extinguisher | Red body with a white label, a green gauge needle and a yellow pin |
| Fire Knight products, logo | Exactly as the official renders and logo files. Never tint |
| Other machines (trucks, buses, DG sets, racks) | Their real livery or finish. Ask if unsure; default to the common real colour |

- A thermal-camera viewfinder may show the machine in greyscale, because that is what a thermal camera shows. Elsewhere, don't desaturate or tint machines.
- No neon, no gradients behind text, no emoji, no stock flames (fire is drawn).

### Typography (fixed)
- **Primary: DM Sans** (400/500/600/700). Use it for all sentences, labels and the end-card line. Install with `npm i @fontsource/dm-sans`.
- **Secondary: Anton** (400). Use it for the one CAPS hit per text group. Install with `npm i @fontsource/anton`.
- Load both with `@remotion/fonts` `loadFont()` from `public/fonts/` (see `src/fk/fonts.ts`). Never render in a fallback font.

**Type scale for 1080×1920.** This is a hard ceiling; the previous reels were too big.
| Role | Font | Size | Notes |
|---|---|---|---|
| Display hit | Anton, CAPS | **120 px** (max 132) | line-height 1.02, tracking +.01em, max 2 lines, ≤ 14 characters per line |
| Lead sentence | DM Sans 600 | **52 px** | tracking −.02em, line-height 1.16, ≤ 24 characters per line |
| Support | DM Sans 500 | **40 px** | `#fafafa`, task lines, end-card line |
| Label | DM Sans 600 CAPS | **24 px** (20 min) | tracking .18em, silver `#9C9CA4` |

- **Stack** = lead + display (or lead / display / lead), left-aligned at x 130, top y 360–380. The size jump between lead and display is ≥ 2.2×.
- One text group on screen at a time. The next group enters only after the last one has left.
- Keep sentences short. If a line needs more than 24 DM Sans characters, split it over two lines; never shrink below 52 px.

### Logo (fixed)
- The end frame **always** uses the official logo from `assets/brand/`:
  - `emblem.png`: the steel shield and flame, unchanged.
  - `wordmark-light.png`: "THE FIRE KNIGHT" recoloured to `#fafafa` for black backgrounds. The original wordmark is black.
  - `logo-on-black.png`: both together.
- Never redraw, recolour the shield, stretch, or add effects other than the light sweep below.
- Do not show the logo or a brand header anywhere else in the reel.

### Product imagery (real, from thefireknight.in)
Use real renders wherever a product appears, cut out on black. Fetch them from `https://thefireknight.in/wp-content/uploads/2026/06/` (the site needs network access to `thefireknight.in`):
- Ranger: `Ranger_Product_Angle_4-1.webp` (cylinder and module; cut-out ready in `assets/product/ranger-cylinder.png`), `Ranger_Product_Angle_2-1.webp` (cylinder, hose and nozzle bar), `Ranger_Product_Angle_3-1.webp` (adds the control panel), `Ranger_Product_Angle_1-1-e1789194941280.webp`.
- Guardian: `Asset-5-1.webp` (steel) and `Asset-3-2.webp` (green).
- Protector: `protector-black-2-scaled-1.webp`. The `shield-black-scaled-1.webp` render (ceiling device, black) is unlabelled; confirm which product it is before using it.
- Comodo: `comodo-1-167x300-1.webp` (small) and `/2026/09/the-comodo-img.webp`.
- Sentinel and Ranger parts: `image-19.webp` (cylinder with nozzles), `image-20.webp` (bracket).
- Sentinel, whole system (cylinder, four modules, braided hoses): the cover render of the brochure, `/2026/06/sentinael-brochure_260605_225810.pdf` (the name is misspelt on the site), saved as `public/product/sentinel-brochure.png` (941×343). It is far sharper than the 400×284 web renders. `pdfimages -all` gives it as an Adobe CMYK JPEG that opens inverted: `ImageChops.invert` it before converting to RGB. It sits on white, so put it on a white studio card with a multiply gradient over it instead of cutting it out.
- Cut-out: OpenCV GrabCut with a rectangle init, keep the largest component, then clear near-white floor pixels in the lower third (see `scripts/` notes in `references/engine.md`). Check the result on black before using it.
- Present a product with: a rise from +70 px plus a blur clear, a slow 3% push, one light sweep masked to the product's alpha, a faint floor glow, and a silver caps label `THE RANGER · FIRE SUPPRESSION AID`.

## 3. Motion language
- **Text animation (client-approved, v7):**
  - DM Sans lead lines **type on letter by letter** (`TypeOn`). Each letter moves x+18 px → 0 and blur 14 → 0 over 4 frames, about 1 frame apart (0.6–0.7 for long lines). Exit: the line lifts 24 px and blurs out over 7 frames.
  - Anton hits **rise out of a mask** word by word (`Display`). Each word moves translateY 110% → 0, scale 1.06 → 1 and blur 8 → 0 over 9 frames, staggered 3 frames.
  - For the poster first frame, start the hook group at a negative frame (e.g. `at={-40}`) so it is fully on screen at frame 0.
  - Don't swap this for other text effects. The client tried a thermal-scan reveal (`ScanReveal`, still in `ui.tsx`) and preferred this.
- **Placement rule (client requirement): text never sits on any object.** While text is on screen, the machine, product or graphic stays out of the text zone (y 360–700 for top stacks).
  - Frame close-ups low: anchor the hot spot at y ≈ 1230 at zoom 2.2, which puts the truck's canopy at y ≈ 650.
  - Keep a black top field.
  - Put step-chain text and labels on clear black, below the machine.
  - Check every scene with `showSafe` frames. If a shot can't avoid an overlap, move the text or re-frame the camera; never place text over the object.
- (Legacy, still in `ui.tsx`: `TypeOn` letter type-on and `Display` mask rise. Use them only for small UI labels.)
- **Camera:** every shot has a slow push (2–3%) or a motivated move (push-in to the engine bay, pull-back to the hero). Use bezier (.45,0,.15,1) for camera and (.16,1,.3,1) for reveals. Never linear, never bouncing.
- **Depth:** layered parallax with a camera rig. Pit benches at 0.15, towers at 0.25, mid wall at 0.4, road and machine at 1. Add headlight beams with dust, rim light on the machine's top edges, and soft vignette and grain (5%).
- **Transitions are motivated by the action**, never generic slides:
  - continuous camera between scenes that share the machine
  - **heat flash** (gold → white radial bloom from the hot spot)
  - **dip** (soft gold-black bloom when diving into a panel)
  - **mist wash** (when suppression hands over to the product or the hero)
  - match cut on the same object
  - No `backdrop-filter` (it mirrors the frame edges in Chromium renders).
- **Pacing (v6, the client found faster cuts hard to follow):**
  - Scene transitions are **20–24 frames (0.7–0.8 s)**.
  - Camera pushes and pulls are **55–75 frames**.
  - Text entries are 14–20 frames, and exits 12 frames.
  - Hold every text group at least **1.5 s for ≤ 4 words**, plus about 0.35 s per extra word.
  - Never cut faster than 0.7 s between ideas. A 6-scene reel runs about 25 s. Trim scenes rather than speed them up.

## 4. Frame and safe area
- Format 1080 × 1920, 30 fps (or 60 on request), H.264, yuv420p **tv range**, BT.709, AAC 192k, `+faststart`.
- **Safe box: x 130–950, y 300–1460.** All text, products and logos stay inside it; machines and light may bleed. Check every scene with `showSafe: true`.
- Text zone is y 360–700. The machine or product zone is y 700–1300. Bottom labels sit around y 1230.

## 5. Scene recipes (pick 4–6, never the same recipe twice in a row)
- **Mystery reveal** (hook, default): a poster first frame (see 1b), tight on the fire-orange heat signature in a rim-lit, dark machine with the hook line already on screen. The scanner passes once, the camera holds for 0.8 s, then pulls back over about 2.5 s to reveal the whole machine. The headlights flicker on as the pull starts, and the twist line scans in on the full machine.
- **Emerge** (alternative hook): the machine in darkness, headlights flicker on, a light pool lifts the exposure, and the camera pushes in.
- **Re-hook:** the same risk zone, unattended, with the loop question as one Display hit ("TOH PHIR KAUN?") and a sub boom on the pad drop.
- **Night haul:** the machine drives, the world scrolls in parallax, wheels turn, the body bobs 1.6 px. Use it for time or place ("Raat 2 baje.").
- **Push to the risk zone:** the camera flies into the engine bay, battery pack or panel. A **thermal viewfinder** (hairline corner brackets plus a gold scan line) reveals gold heat contours inside it. The heat layer is drawn unfiltered on top of a greyscale body.
- **Task grid** (manual load): a 2×2 grid of 400×300 rounded tiles that builds up one tile every 22 frames. Each tile holds an illustrated macro shot (gauges, braking, extinguisher, attempt) and a short label (`01 Khatra dekhna`, gold index, DM Sans 600 30). Tiles stay on screen, so the pile-up of work on one person is visible. The newest tile gets a gold hairline border. End by diving into the last tile.
- **Step chain** (how it works; use it for any 3–4 step process):
  - Top half: the machine's risk zone, where each step visibly happens (sensing line draws on, reticle locks, amber beacon rings, nozzle mist).
  - Bottom half (y 1076–1440): a vertical chain of 68 px icon nodes joined by a connector that fills gold node to node.
  - Each node has a looping animated icon: a sensor with heat waves, a beacon with flashing rays, a nozzle with falling droplets. The active node is filled gold with a black icon and has a pulsing ring; finished nodes are outlined.
  - Next to each node: a gold index, a title (DM Sans 600 44) and one plain line (DM Sans 500 30, 72%), scan-revealed.
  - Steps arrive about 1.2 s apart and stay, so the viewer ends on the whole chain.
  - Mark it `CONCEPTUAL ILLUSTRATION`.
- **Product reveal (its own scene, ≥ 3 s):** the real product render rises on black with a light sweep and a caps label; the line scans in above it. This is where the hook's loop closes.
- **Hero + logo end frame:** pull back to the machine low in frame with a restrained gold accent along the protected zone. The emblem rises with one light sweep, the wordmark unmasks left to right, then `Because every second matters.` (DM Sans 40, "second" in gold) and `THEFIREKNIGHT.IN` label. Hold ≥ 1.2 s.

Machines available: `Dumper.tsx` (100-t haul truck, mine setting) and `Truck.tsx` (modern Indian cab-over haulage truck at real proportions: high-roof white cab, raked windshield, big mirrors, steel disc wheels with hand holes, corrugated navy container, aluminium tank; heat shows at the cab's side air intake; `cabAlarm` makes the in-cab emergency light strobe red/amber; `World machine="truck" setting="highway"`, bay = `TBAY_W`). New machines follow `src/fk/Dumper.tsx`: a side view at real proportions, their **real colours** (from `REAL`) with gradients for form, rim-light strokes on top edges, lamps with glows and beams, and props for `heat`, `thermal`, `accent`, `wheelAngle`, `bob`, an `overlay` slot and `layer: "heat"`. Write down real dimensions in a comment (e.g. haul truck ~10.2 m long, 2.5 m tyres). By default there are no people; use objects and POV. The client tried a person in the shop reel (a stranger making the call) and asked for it to be removed. Tell a moment through objects instead (a phone with an "Unknown number" call, then the smoking shutter).

**Shop / retail world** (`src/shop/`, the Protector), all in frame coordinates through `CamView` (`fx.tsx`: `Cam {z, cx, cy, ax, ay, sx, sy}`):
- `Shopfront`: an Indian market shopfront at night. Galvanised rolling shutter, perforated vision strip, brass padlock (`LOCK`), unlit flex sign, neighbours, a pole and wire tangle, sodium street light. Props: `cool` / `green` / `fire` / `strobe` light leaking through the gaps, `smoke`, and `heat` (shimmer, buckle, orange glow).
- `Interior`: the closed shop. Stock shelves, a glass-door cooler, an inverter and tubular battery, and a 4-socket extension board on the floor (`BOARD.hot` overheats). The Protector is drawn as a black oval ceiling plate with two nozzles and a status LED. Props: `boardHeat`, `flame`, `protector`, `awake`, `sense` rings, `strobe`, `mist`, `flash` (camera), `burnt` aftermath, `smoke`, and `highlight` + `hl` to spotlight one object.
- `GaliTop`: a night drone shot straight down into the gali (100 px = 1 m). Top-view scooters sit on both sides under blue tarp and tin awnings, with black water tanks on the roofs and thin overhead wires. A top-view fire tender (FIRE roof marking, red/blue light bar, ladder) noses into the mouth (`creep`) and stops (`jolt`). `bars` draws the gold available-gap hairline against the white tender-width hairline. Fire glows up the lane. Top view beats perspective for anything about width, and the vehicles are recognisable from above.
- `Phone`: an incoming call ("Padosi", 2:04 AM) or a lock-screen fire alert.
- `fx.tsx` also has `Smoke`, `Flame` and `Mist`, all in real colours.

**Server room world** (`src/server/`, the Comodo), same `CamView` coordinates:
- `Room`: an office server room at night (255 px = 1 m). Three 42U racks (servers, network with patch cords, storage) behind mesh doors with blinking LEDs, a ladder cable tray, a wall-mounted electrical panel that overheats (`HOT`), a ceiling smoke detector (`DET`) and a red wall sounder (`HOOT`). The Comodo (`COMODO`) is drawn after the site render: black cylinder in a silver cradle on a wall plate, antenna, pressure gauge, two nozzles down, sensor module underneath. Props: `alarm`, `heat`, `flame`, `smoke`, `ok` (LED health per rack: green, amber, red, dark), `comodo`, `outline` (gold dashed mount outline), `sense`, `mist`, `spot` + `hl`.
- `Corridor`: outside the room. Steel door with a glass panel (rack LEDs glow through it), SERVER ROOM plate, card reader, 02:00 wall clock, EXIT sign, sounder, and an unattended desk with a dark monitor and an empty chair. Props: `glow`, `alarm`, `leak`, `haze`, `desk`. The empty chair carries "nobody is here" without drawing a person.
- Keep alarm light soft: a full-frame red strobe above about 40% opacity turns the shot into a flat red card. It flashes at about 2.4 Hz.
- A multi-word string passed as one `TypeOn` word loses its space; split it into words.
- The Comodo render (`public/product/comodo.webp`) sits on white: put it on a white card and multiply a light-grey gradient over it.

**Night-call set** (`src/call/`):
- `Handset`: a phone with four screens: `incoming`, `outgoing` (status line), `lock` (notification stack, optional Silent pill, `dim`) and `app` (an illustrative remote screen with an Activate button; label it "Illustrative app screen").
- `CityMap`: the city at night from above. `route` draws the gold way from HOME to OFFICE (the far corner) and `car` moves a car with headlights along it. Keep roads light enough to read as a map.
- A torch beam on the locked door (screen-blended ellipse + cone in the scene) shows the guard is there without drawing him.

**Voiceover without ElevenLabs:** `scripts/vo_call.py` synthesises the VO locally with Piper (`pip install piper-tts`, voice `hi_IN-rohan-medium` from the sherpa-onnx `tts-models` GitHub release), one phrase at a time in Devanagari, and prints exact phrase timecodes for `timing.ts`. Check every phrase by transcribing it back with Whisper. It is a stand-in: say so, flag that the voice's dataset licence (IIT Madras IndicTTS) is unverified for commercial use, and offer to re-sync to the client's own VO. sherpa-onnx 2.x no longer phonemises Hindi by itself, and the `pratham` voice is CC BY-NC (do not use).

**Cards cut** (`src/cards/`, client's reference: a flat, fast "access card" reel). Use it when the client wants the quick card-by-card build instead of the cinematic sets. It keeps the brand: black ground, DM Sans + Anton, gold as the one accent, the real product render and the shield end frame.
- `kit.tsx`: `Head` (small line + Anton lines that slam in, one gold word), `Card`, `Tag`, `Chip`, `Stamp` (rotated verdict), `Row` (checklist line whose tag flips), `Fx` (blur / pop / slide / drop / slam / stamp, each landing on its spoken word), flat icons (`IcoDetector`, `IcoPhone`, `IcoDoor`, `IcoKey`, `IcoComodo`, `RoomDiagram`), `Header` + `Pill` for the meter, and `Captions`.
- `Captions`: the spoken words in groups of 2-3 with a pill hopping word to word (gold pill on the key word, marked `*` in `words.ts`). Words are laid out from glyph metrics and the black text is a second layer clipped to the pill, so every frame of a hop reads.
- The meter counts something the story moves (here JAWAAB 0/3, then UNIT · JAWAAB ✓). Never a percentage of protection.
- Red is only a warning colour (alarm, failure tags and stamps). The one inverted moment is the punch: a gold card with black type.
- Frame 0 must be a finished poster: do not fade the first scene in.
- The client asked for "visuals like the previous reel" inside this cut: cards that show a place are `View` windows (in `cards/scenes.tsx`) onto the illustrated sets (`Room`, `Corridor`) through a `CamView`, and phones are the real `Handset` cropped by the card. Keep flat icons only for small UI glyphs (key, struck-out call).
- Something changes about once a second; a scene is one headline plus two or three cards.

**Full-screen cut with the cards grammar** (`src/full/`, the client's final preference for this reel): the cinematic scenes edge to edge like the shutter reel, with the cards cut's `Head` headlines, meter, stamps and word-by-word `Captions` on top.
- The cinematic scenes run in `Bare` mode (`src/call/scenes.tsx`): a context that hides their own caption stacks and shrinks the phone, so nothing is duplicated.
- Each picture is lifted about 130 px and sits between two calm fields: a black fade behind the headline (top) and one behind the captions (bottom). Fade the top field out before the logo, or it darkens the emblem.
- Order the client moved through for this script: cinematic → flat cards → cards with realistic windows → full-screen with headlines and captions. Offer the last one first next time.

**EV world** (`src/ev/`, the Sentinel for electric cars):
- `Car`: a modern compact electric SUV in side view, nose left (190 px = 1 m): high bonnet, raked screen, rising belt line, blacked pillars, black cladding, 17-inch alloys, light bar, charge port on the front wing. Props: `xray` (floor battery pack of six modules, front motor and inverter, the orange high-voltage cable, seats), `heat` (one module warms, `HOT`), `glow` (unexplained warmth on the floor for the hook), `charging`, `lights`, `sentinel` (a module per zone, steel cylinder in the boot, braided hoses, nozzles over the pack), `sense`, `mist`, `smoke`, `accent`. First draft looked like an old hatchback: a modern car needs big wheels, a high short bonnet and a rising belt line.
- `Parking`: four night locations with one key light each: `basement` (B2 sign, hazard columns, tube lights, CCTV dome), `office` (tower, sodium lamp), `charger` (lit canopy, pedestal, green EV bay), `society` (stilt parking, one warm bulb). Pass the car as `children` so it sits under the set's night pass.
- `Dash`: the driver display close up (battery ring, range, charging status) with `hl` to spotlight one item. Values are illustrative; label it.
- A client script marked "45 seconds" with about 190 words runs about 80 s at speaking pace. Time the preview to the words, say so, and offer cuts.

**Bedroom world** (`src/bed/`, the Protector for homes; "phone charging on the bed"):
- `BedTop`: the head half of a bed straight from above (5 px = 1 cm). Two pillows, a quilted duvet with a turned-back edge, a walnut bedside table (lamp, glass), the wall socket and white charger, and the phone with a lit charging screen. Props: `pos` (`P_BED` beside the pillow, `P_UNDER`, `P_TABLE`; `mixPos` to move it), `under`, `pct`, `heat` (warmth under the phone), `bank`, `laptop`, `moon` (the window's light band crossing the bed = the night passing), `lamp`, `lift`. The phone's screen is the key light. Top view again beats perspective: a phone lying flat is unreadable from the side.
- `HeatSection`: the phone edge-on, close, on a `table` (warmth rises and leaves) or sunk into a `pillow` with the chadar over it (warmth collects inside the bedding only, via a clip path). Same phone position in both, so they match-cut. No temperatures on screen.
- `FlatPlan`: a two-bedroom flat as a night plan; `points` lights the things on charge one by one, `nights` lights a Mon-Sun row of moons. Use it for "not just this one, not just tonight".
- `BedRoom`: the room from the foot of the bed with the Protector on the ceiling (`ProtectorUnit` from the shop set, scaled), gold sensing arcs, siren strobe and sound arcs, mist from both nozzles onto the bed, and the phone on the table lighting up for the alert. Frame it at about z 0.84 so the ceiling sits near y 900 and the bed stays above the safe box's bottom edge.
- A red circle-and-slash is fine as a rule sign (red stays a warning colour); the Anton hit keeps its gold word.
- The CTA is an illustrative family group chat with the reel sent into it (no real app copied), then the logo with a "Family group mein bhejiye" pill and the WhatsApp line.

**Restaurant kitchen world** (`src/resto/`; restaurant owners). Built around the Protector; **from 3 Dec 2026 the client's product for restaurants is the Sentinel** (see the last bullet and `references/facts.md`):
- `Kitchen`: an Indian restaurant kitchen square-on (about 2.6 px = 1 cm). Under a steel exhaust hood: a tandoor with seekh rods, a twin-tank fryer, a two-burner range with a kadhai and a frying pan, a yellow gas line with red lever valves, and KOT slips on a rail. On the right: prep counter over an under-counter fridge, microwave, mixer-grinder, a shelf of steel dabbas, and a loaded power strip low on the wall (`HOT`) with the Protector on the ceiling above it. Props: `lights`, `gas`, `fryer`, `tandoor`, `flare` (a tadka flare-up), `steam`, `tickets`, `pan` + `aside` (the overheating pan moved off the burner), `hot` / `flame` / `smoke` at the strip, `protector`, `sense`, `alarm`, `mist`, `outline` (gold dashed mount outline), `corner` (moves the key light from the cook line to the corner).
- **Keep the fire away from the fryer and the oil.** The Protector's agent is water-based, so the incident is electrical, in the corner nobody watches. Never show a discharge onto burning oil. (The client's 3 Dec 2026 note says the water-based Sentinel "can be considered" for stove fires. That is not a go-ahead to show water on a burning fryer: ask them how they want a stove fire shown before building one.)
- The busy line is the poster (flare, slips, tandoor glow); the camera then drifts to the glowing corner. A bright, evenly lit tiled wall looked flat: a heavier night pass with the hood lamps as the key fixed it.
- No people: the rush is told with slips piling on the rail, flare-ups, steam and the pan being set aside.
- Loss as three tiles (cold range, cancelled KOT with a red stamp, the dark dining room with a CLOSED sign); the closing question as a "Daily check" card whose last row is "Fire response ?".
- Second restaurant reel (`src/resto2/`) reuses `Kitchen` (now with `ac`, and `AC` / `HOOD` / `FRIDGE` / `LAMPS` anchor points) and adds `PosScreen` (the manager's tablet: a table map that fills to 18/18 and an orders ticker; illustrative, no real POS copied) and `ClosedDoor` (the front door the morning after, chairs up on the tables, CLOSED sign swinging). "Everything draws through one point" is five gold lines from the appliances converging on the power strip. "Na flame, na smoke" must stay true on screen: glow only until the script says fire.
- After-hours kitchen: `lights` about 0.32 with `corner` near 0.9. Below 0.2 the set disappears.
- Client feedback on that reel (v2, 40 s) and what it changed for good:
  - **Open on the place, not the kitchen**, when the line addresses the owner: `Front` (`src/resto2/place.tsx`) is the restaurant from the street; `open` 1 = lit sign, neon OPEN, guests as silhouettes through the glass; `open` 0 = dark, chairs up, CLOSED sign swinging. The same facade bookends the reel.
  - **"Restaurant full" needs a real room**: `Dining` (tables, chairs, pendant lamps, a soft-focus back row; `full` seats the guests, `manager` adds the manager with a tablet). The tablet/POS screen was rejected as the "full" visual.
  - **People on request**: the client asked for a chef, a manager and customers. They are drawn without faces: the chef and the manager from behind, guests in side view with no features. `Kitchen chef={1}` puts the chef at the range; draw him after the night pass (lamp cones wash white clothes out) and after the kadhai flare (he stands in front of it).
  - **A list of "no X" is icons struck out, not three text lines**: `Sense` badges (flame, smoke, smell), each crossed by a gold line on its word.
  - **Show the product where the line points at it**: at "system ko dekhne doge" the unit itself is on the ceiling with sensing arcs, not a dashed placeholder.
  - **The spray never lands on anything electrical** (client rule): the fire shows on packaging cartons beside the switchboard (`FIRE`), the unit sits over the cartons, and each nozzle's mist is narrow (`spread` 28) and stops on the carton tops. Microwave, mixer, AC and the switchboard (`HOT`) are all outside it. Run the switchboard's cables along the wall behind the cartons; hanging straight down they read as a lamp on legs.
- Client feedback on v2 (became v3) - three rules that now apply to every reel:
  - **Show the cause of the fire; never let it just appear.** Here: the overloaded multi-plug on the switchboard browns and shimmers (`hot`), arcs at night (`spark`: a white-blue flash and sparks thrown in an arc), the sparks land on paper goods at the near end of a dry-storage rack (`FIRE0`), and the fire travels along the top shelf (`spread` 0→1) to the far end (`FIRE`). Name the two moments with a small gold-edged `Tag` ("Overloaded socket", "Spark").
  - **Water is never shown on or around anything electrical** - not even near a wall switch, because it reads as "water and electricity are fine together". The switchboard is at the far right (`HOT`), the unit sits over the rack's far end with about 40 cm of bare wall between the mist and the board, the mixer was replaced by steel bowls, and the discharge shot (`SYS`, z 1.7) is framed on the unit and the rack so the board is out of frame.
  - **"Improve the graphics"** was answered with: a bloom layer (`Shot` in `src/resto2/scenes.tsx` draws the set twice; the copy is `contrast(2.6) brightness(0.62) blur(18px)` screen-blended at 0.42, so only highlights glow. A plain blurred copy lifts the blacks into fog), tile variation and brushed-steel patterns, a masala-dabba shelf, warm bounce on the steel from the flare, an out-of-focus pass with plates in the foreground (`pass`), brick, string lights, wall lamps, a menu board and wet-pavement reflections on the street front, and wall lamps, festoon lights, a plant and an out-of-focus foreground table in the dining room. The bloom doubles render time.
  - Keep the convergence point of any diagram inside x ≤ 940 on screen: Instagram's right-hand buttons cover the strip beyond it.
- Client feedback on v3 (became v4):
  - **People must be properly drawn.** The faceless back-view and blank-head figures were sent back ("provide the graphics proper for the persons"). `src/resto/people.tsx` has figures in profile at real proportions: `Head` (brow, eye, nose, lips, jaw, ear, five hair styles, optional moustache or beard), `Guest` (seated, two-part arms, a hand to the plate, collar or dupatta), `Manager` (waistcoat, rolled sleeves, tablet) and `Chef` (toque, double-breasted jacket, apron, tossing the kadhai with a ladle in the other hand). Everyone faces right; flip with `dir`. This replaces the old "never faces" habit for this client: when they ask for people, draw them properly.
  - **No cartoon sparks.** The star flash with flying streaks "looks unrealistic". Ignition is now `ignite` 0..1 on `Kitchen`: the multi-plug sags, drips and blackens, a thin wisp of smoke, one or two tiny flickers inside the socket, a small flame at the socket that burns itself out, and a kitchen cloth on a hook beside the board catching from the bottom corner and burning up to a charred stub, which hands the fire to the rack. Tag it "Short circuit". Burn things away with a clip path; a solid black "charred" shape reads as a new object.
- **Cover for this reel** (`src/resto2/RestaurantThumbnail.tsx`, still id `RestaurantThumbnail`): the shutter-reel type recipe (two lead lines, one giant Anton line with a gold word, one lead line: "Restaurant owner ho? / Sabse dangerous cheez / STOVE NAHI / ho… toh?"), the chef at the flaming kadhai on the left, a gold ring on the real switchboard on the right, and a gold loupe showing it magnified. Draw the magnified object separately at loupe scale (`BoardHero`): putting the `Kitchen` set itself inside the loupe gave a washed-out orange blob, because the set's glows and night pass are tuned for the wide view and its small details are coarse at 2x. Check every cover at profile-grid size (centre 3:4 crop, about 270 px wide) before sending.
- **The voiceover script handed to the client must match the captions on screen, line by line.** The cue sheet's estimate said "Chef busy." / "wait..." / "Phone par alert." while the captions read "busy hai" / "WAIT KAROGE…" / "Alert / PHONE PAR."; the script was corrected to the captions before it went out (`VO_ELEVENLABS_40s.txt` is the paste-ready text, `VO_SCRIPT_40s.md` adds the line-by-line mapping). Spell out anything a voice model may misread ("24/7" as "Twenty-four seven").
- **Product changed to the Sentinel after approval** (client, 3 Dec 2026: "change the product from protector to sentinel… don't change anything else"). What that took, and the rule it leaves:
  - `Kitchen product="sentinel"` (default `"protector"`, so the first restaurant reel is untouched) swaps the ceiling unit for `SentinelRig` (`src/resto/Sentinel.tsx`): the steel cylinder on the wall under the ceiling (two brackets, shield, pressure gauge, manifold), one braided hose, and one sensor module on the ceiling over the rack. `light` grades the steel with the room: drawn after the night pass at full brightness it glows like a lamp in the dark kitchen.
  - **A product swap is a feature swap, not a rename.** Go through every beat that shows or names a feature and check it against the new product's facts. The Protector's gas chip, photo capture, siren arcs and strobe are not Sentinel features, so they went: two chips (Flame, Heat), "FIRE DETECTED." with the gold viewfinder locking on the flame where the photo was, a status light that turns red, and a phone alert titled SENTINEL. Say in the hand-over which features went and why, so the client can correct it.
  - **Match the agent to the fire shown.** The fire in this reel is electrical, and the client's note says the clean agent variant is the one for electrical fires, so the captions read "Clean agent variant." and "Clean agent suppression, AUTOMATICALLY." and the discharge is `AgentCloud`: a white vapour jet that billows and pools over the rack and thins out. No drops and nothing wet (that is `Mist`, for the water-based variant and a stove fire).
  - Everything else stays frame for frame: same cue sheet, cameras, captions and cuts. Check it by diffing a contact sheet of the old and new renders outside the product beats.
  - The recorded voiceover still named the old product: see §7b item 6.
- **"40 seconds without losing the script"**: 191 words cannot be spoken in 40 s (about 70 s). Keep every beat in order and tighten each line (118 words, about 3 words a second; `src/resto2/VO_SCRIPT_40s.md` maps every original line to its short form), say so plainly, and use 8-12 frame transitions and hard cuts.

**Shortening a reel that already has a client VO** (no new recording needed): ElevenLabs takes pause cleanly between phrases, so whole phrases can be dropped at the pauses and the remaining gaps tightened (`scripts/vo_ev_cut.py`: mark phrases with `-`, gaps capped at 0.34 s, 12 ms fades). It prints the new phrase timecodes for `timing.ts`. Transcribe the result back to check every join is a complete sentence. Cut lines that repeat a point made elsewhere before touching the hook or the product facts; list every removed line to the client.

**Captions always fit:** `TypeOn` and `Display` measure their line from the fonts' own glyph advances (`src/fk/metrics.ts`, extracted with fontTools) and shrink only that line's font size when it would pass the 820 px safe width. Never let a caption clip or run past x 950. Never use DOM `measureText` for this: render tabs that measure before the font loads cache a different width, and the caption size flickers frame to frame.

**Lighting like the truck reel (the client's benchmark):**
- near-black backgrounds
- one motivated key light (a street lamp, the cooler, the fire) with everything else falling off to dark
- clean gradient materials with crisp highlight lines
- soft ground reflections
- small coloured accent glows

No noisy plaster or dirt textures, no evenly lit sets, no saturated clutter.

**Product presentation:** show the real render on a rounded light-grey studio card (its own backdrop) with a shadow and a light sweep. Never use a radial white vignette circle.

**Bus world** (`src/bus/`, the Sentinel). `Bus.tsx` is an Indian intercity AC coach in side view, front left (100 px = 1 m, 12 m long). It has:
- a rear engine bay with louvres, a battery box behind the front wheel, luggage bays, a front door and an AC pod
- the red extinguisher behind the driver's seat (`EXT`)
- props: `xray` (seats, driver seat, batteries, engine block), `sentinel` (a module per zone, an SS cylinder in the bay, braided hoses), `sense` cones, `fire` and `mist` (engine zone only), `hazard`, `door`, `extGlow`
- `ZONE` / `MOD` coordinates

`BusWorld` sets it on a night highway. Sentinel renders on the site are only 400×284, so `public/product/sentinel-*.png` are 2× Lanczos upscales.

**Cinematic sets** (`src/bus/cine.tsx`), used when the client asks for "realistic automotive cinematography":
- `DriverPOV`: the night road through the windscreen, cluster glow, steering wheel, hands at ten-to-two, under-lit.
- `Aisle`: one-point perspective down a coach aisle. Passengers are heads above the white headrest covers, seen from behind. It has racks, reading lights, blue mood light, window streaks, and the driver's partition with the red extinguisher behind the driver's seat. Props: `dolly`, `ext`, `smoke`, `dim`.
- `EngineClose` and `BatteryClose`: close-ups lit by the fire, with turbulence-displaced flames, embers, sparks and smoke.
- `DashPress`: a guarded red dashboard button and the driver's finger.
- `Walker`: backlit evacuation silhouettes.

`Tilt` (CSS `perspective` + `rotateX/Y` on a CamView layer) gives the 2D sets a real 3D camera angle (low-angle, cutaway). Product cutouts on dark come from flood-filling the white render background (`sentinel-*-cut.png`).

People rule: only when the client asks, and never with faces (hands, backs of heads, silhouettes).

**Pre-VO cue sheet:** when the script is approved before the VO exists, put every beat in `CUE` (seconds) in `timing.ts`. Scenes read their beats with `at(scene, cue)` and `sound_shop.py` parses the same file. Re-syncing to the real VO is then a data edit plus a sound rerun.

## 6. Language and copy
- Instagram: Hinglish in Roman script for sentences. Display hits can be Hinglish or English CAPS. LinkedIn: English.
- Copy structure: **open loop** (asset + promise + twist), the risk, one person / manual limits, **re-hook**, automatic response, **product = answer**, end frame.
- Every claim must trace to `references/facts.md`. Anything else is marked `[VERIFY]` and you tell the client.
- Claims guard (check every frame): the products are **fire suppression aids**. Never say "extinguishes", "100%", "guaranteed" or "replaces your extinguisher". Show no response times, thresholds or numbers the site does not state. Claim no DGMS / AIS / BIS approval. Say "International patent application PCT/AU2023/050224", never "patented". Use none of the site's unsourced statistics (5M trucks, 600,000 DG sets, 500–600 °C turbo heat, the bus rule). No named incidents, companies or competitors.

## 7. Sound
`scripts/sound.py` (numpy, 48 kHz) generates the score and SFX cued by frame:
- a dark pad (Dm–Bb–F–C, 100 BPM) with a sub pulse and a low drone
- headlight relay clunks, sub thuds on display hits, and soft key ticks under typed lines
- low whooshes on camera moves, a riser into the heat flash, and a heartbeat under the tasks
- a double beep (880/1320) on detection, a soft alarm, and a filtered hiss on suppression
- a steel swell on the product and a deep boom plus tone on the logo

Drop the pad for one beat before the turn. **Voiceover:** the client supplies the recording (or an ElevenLabs key; never assume one). Put it in `public/audio/` and pass `voSrc`. The end-frame VO starts at the emblem rise (`VO_AT`) and the bed ducks to 50%. Master with `volume` + `alimiter` to **−14 LUFS, true peak ≤ −1 dB** (check with `ebur128`). If a voiceover is supplied, duck the bed 5 dB under it and time cuts to its words.

## 7b. Voiceover sync (the client supplies the VO file)
The voiceover drives the timeline. Never stretch or cut the voice; move the cuts.
1. **Find the pauses:** `ffmpeg -i vo.mp3 -af silencedetect=noise=-38dB:d=0.18 -f null -` gives the phrase segments.
2. **Transcribe each segment** with sherpa-onnx Whisper (`pip install sherpa-onnx soundfile`). Get the model from GitHub releases, because Hugging Face is blocked in cloud containers: `https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2`. Decode each segment with `language="en"` (it gives a readable English gloss) and `language="hi"`, then reconstruct the Hinglish line by hand. List the reconstructed script in the reply.
3. **Re-time the scenes:**
   - Each scene cut sits inside a VO pause.
   - Each on-screen text group starts on its spoken word (≤ 0.1 s early) and matches the spoken words, shortened if needed. A phrase-level start is the minimum; item 7 is what "matched properly" takes.
   - Each visual beat lands on the word that names it (task tiles, the product reveal on its name, step nodes on "detect" / "alert" / "suppression", the logo on "The Fire Knight").
   - Reel length = VO length + about 1.8 s logo hold.
   - Write the VO timecodes as comments at the top of each scene.
4. **Mix:**
   - Music and SFX from `scripts/sound.py` sit at −13 dB, ducked by the VO with `sidechaincompress` (threshold 0.02, ratio 5, attack 15, release 400). The VO goes on top at +2 dB.
   - Then `alimiter` and a gain tweak to **−14 LUFS, true peak ≤ −1.3 dB**. The result is one `public/audio/akela-mix.wav`.
   - Keep SFX sparse and low under speech.
5. **When the recording runs longer than the cut it was written for** (Restaurant Owners 2: a 122-word script timed for 40 s came back as a 52.5 s read):
   - Measure first: speech time (the sum of the phrases) and pause time. Only the pauses can be shortened without touching the voice, so speech time + logo hold is the shortest honest length.
   - Shorten every pause **in proportion** (`--gscale 0.6`), not to a flat cap. A flat cap makes every gap the same and the read turns mechanical; scaling keeps the reader's long pauses the longest. Split each kept pause evenly either side of the join and fade 12 ms.
   - Deliver that natural-speed cut as the main file. If the client asked for a fixed length the speech alone already exceeds, say so plainly and offer the fixed-length cut as a second, labelled file: pauses at about 30%, then `atempo` (pitch kept) for the rest. About ×1.16 still sounds natural; beyond that ask for a faster take instead.
   - `scripts/vo_resto2_sync.py` is the template. It finds the pauses, maps every cue to a phrase (or to a hand-located word time inside a phrase), writes the tight voice track and `timing.ts` in one go, and checks the written track by matching the level curve of each phrase at its sheet time (a shortened pause can be too short to find again as a pause).
6. **When a line changes after the voiceover is recorded** (Restaurant Owners 2: the product went from the Protector to the Sentinel, and the take names the Protector five times):
   - Never leave a voice saying one product over pictures of another, and never fake the new words by splicing syllables.
   - Silence the phrases that are now wrong and keep their time (`--mute 20-25,29` in `scripts/vo_resto2_sync.py`, set as `MUTE` in `scripts/resto2_vo.sh`), so the picture and every other cue stay where they were. Mute the whole product passage rather than leaving one valid line stranded between silences.
   - Hand the client the changed lines as a short old/new table plus the full paste-ready script, and say plainly that those lines are silent in this cut until the new take arrives.
   - When it arrives: replace the recording, update `PHRASES` and `WORDS`, clear `MUTE`, re-run the script and re-render. (It arrived the same day: 33 phrases instead of 30, because the reader paused in different places. Never assume a new take has the old one's phrasing: list its phrases again.)
7. **Word-level sync** (Restaurant Owners 2, second take: "match the voiceover and the visuals properly"):
   - A caption line that types out at its own speed runs ahead of the voice, and a hit placed "0.4 s after the phrase starts" misses its word. Give **every caption word and every picture event its own cue**. `WORDS` in `scripts/vo_resto2_sync.py` holds one entry per word (113 cues for a 124-word script), in seconds of the original recording, so they survive any change to the pause shortening. The script refuses a word time that falls outside its phrase or out of order.
   - `TypeOn` and `Display` (`src/fk/ui.tsx`) take `heard={[...]}`: the frame each word is **heard** on. The component applies the lead itself (`TYPE_LEAD` 1 frame, `HIT_LEAD` 3 frames), so a typed letter or an Anton word is on screen as the word starts and never after it, and a typed word is always complete before the next one starts. In a scene: `const stove = ats("hook", "stove", "stoveNahi", "stoveHo");` then `<Display words={[…]} heard={stove} />`. Use `at` only for text that is not spoken (the pre-rolled hook title).
   - **Finding the word starts without a forced aligner.** The sherpa-onnx Whisper exports give no token timestamps, and they cap the output at about 6 tokens per second of audio, so a short clip in Devanagari comes back cut off (append 2 s of silence to the clip to get the whole line). What works:
     1. A level profile of each phrase (RMS, 20 ms window, 5 ms hop): mark the dips of 6 dB or more and the high-band bursts (s, sh, f, t, k). Place each word start on its dip or burst.
     2. Check every placement by transcribing two clips: phrase start → just before the word (must end with the previous word) and the word → phrase end (must begin with this word). Fix what the transcripts contradict. Words with no dip before them ("ho", "hai", "nahi" run into their neighbours) stay estimates; they are good to a frame or two.
   - **Rounding:** `timing.ts` turns a cue into a frame with `Math.round` (x.5 goes up); Python's `round` sends x.5 to the even number. In any Python check use `floor(x * 30 + 0.5)`, or it looks one frame early and reports text as missing.
   - **Hand-overs:** an old caption is gone before the next line arrives in the same place: `out = the next line's first frame − 7` (the exit is expo-in, so the text stays readable until its last two frames). At a hard shot change mount the caption with its shot (`{shot === 1 && …}`) so text and picture cut on the same frame.
   - **Sound follows the same cues.** A hit under an Anton word goes 0.1 s before the word is heard (the frame the word starts rising). An effect that belongs to a picture event goes on that event's frame: the notification ding when the banner drops, the lock beep when the viewfinder locks, the hiss when the agent leaves the nozzle. The first cut had the ding half a second after the banner because it was tied to a different word.
   - **Verify on the encoded file**, not only on stills: crop the caption band (`crop=820:310:130:370`), measure the bright text in it frame by frame, and compare the frame each rise starts on with the cue sheet. Every caption cue should show text arriving 0 to 4 frames before the word (or one frame after).

## 8. Workflow
1. **Plan:** reply with a beat table (time · on-screen text · machine/product · recipe · transition) and the claims you're relying on.
2. **Build:** copy the engine, edit `src/scenes/*` and `src/fk/theme.ts` `SCENES` timings, then run `npx tsc --noEmit`.
3. **Check frames:** run `node scripts/frames.mjs OperatorAkela <frames> <name> '{"showSafe":true,"logoSrc":null,"audio":false}' 0.4`. It bundles once and returns a contact sheet. Look at it and fix:
   - more than 3 elements in a frame
   - text over an empty frame
   - text outside the safe box, or over the size caps
   - two text groups overlapping
   - any colour outside the palette
   - leaking masks, or blur artifacts
4. **Render:** run `npx remotion render OperatorAkela out/x.mp4 --codec=h264 --crf=16 --audio-bitrate=192k`, then convert to tv range (`scale=in_range=pc:out_range=tv,format=yuv420p`, BT.709 tags, `-movflags +faststart`). Run long renders in the background.
5. **QA the MP4:** make a 1.5 fps contact sheet with ffmpeg `tile`, run `ffprobe` (1080×1920, 30/1, yuv420p) and check loudness. Then send the MP4 plus a cover frame, with a note covering scenes, what was estimated, and anything marked `[VERIFY]`.

In a cloud container, Remotion cannot download Chrome, so `remotion.config.ts` points at `/opt/pw-browsers/.../chrome-headless-shell` when it exists. Fetching product images needs `thefireknight.in` on the network allowlist.
- **Disk:** `df` showing "Avail" near zero usually means stale render bundles. Every `bundle()` call leaves a 114 MB `remotion-webpack-bundle-*` folder in `/tmp` (`scripts/frames.mjs` now deletes its own; `npx remotion render` cleans up after itself only when it finishes). `rm -rf /tmp/remotion-webpack-bundle-* /tmp/react-motion-render*` when no render is running: on 3 Dec 2026 that freed 20 GB.
- **Frame sheets:** run `scripts/frames.mjs` batches one after another. Three started together raced on the bundler and one died without an error message ("unsettled top-level await").

## 9. Reel log
| Date | Reel | Viewer / product | Recipes in order | Notes |
|---|---|---|---|---|
| 2026-11-17 | Operator Akela v3 (20 s) | Mining HEMM / Ranger | Emerge → Night haul + thermal → Four tasks → Automatic response → Product reveal → Hero + logo | First Steel & Gold build. |
| 2026-11-17 | Operator Akela v4 (20 s) | Mining HEMM / Ranger | Mystery reveal ("Ek cheez is dumper ko BACHA SAKTI HAI. / OPERATOR NAHI.") → Night haul + thermal → Four tasks → Re-hook ("TOH PHIR KAUN?") → Automatic response → Product reveal → Hero + logo | Curiosity hook. Scenes: 3.5 / 4 / 3.5 / 5 / 4 s. |
| 2026-11-17 | Operator Akela v5 (20 s) | Mining HEMM / Ranger | as v4 | Real object colours. |
| 2026-11-17 | Operator Akela v6 (25.4 s) | Mining HEMM / Ranger | Mystery reveal (poster frame 0) → Night haul + thermal → Task grid → Re-hook → Step chain → Product reveal → Hero + logo | Thermal-scan text (rejected), slower pacing, step chain. |
| 2026-11-17 | Operator Akela v7 (25.4 s) | Mining HEMM / Ranger | as v6 | Type-on and mask-rise text restored; text never on objects. |
| 2026-11-17 | Operator Akela v8 (35.5 s, with VO) | Mining HEMM / Ranger | Mystery reveal → Night haul + thermal → Cab + task grid → Re-hook ("Lekin... agar woh waqt par na PAHUNCH PAAYE?") → Product ("Yahin kaam aata hai RANGER.") → Step chain → Hero line + logo | **Reference build.** Cut to the client's ElevenLabs Hinglish VO (34 s). Cuts sit in pauses, text matches speech, beats land on their words, music ducks under the VO. |
| 2026-11-18 | Truck Owners v2 (40.2 s, with VO) | Truck and fleet owners / Ranger | Negative hook poster ("Truck owners, aapka sabse bada NUKSAAN accident nahi... yeh ho sakta hai.") → Night highway + thermal → Driver cab + task grid → Loss re-hook (PAHUNCHE... / MAAL AUR KAMAAI) → Product → Step chain → Hero line (BHAROSE) + logo + WhatsApp CTA | Cut to the client's ElevenLabs VO (38.6 s); `src/truck/timing.ts` has the VO timecodes. |
| 2026-11-18 | Truck Owners v3 (40.2 s, with VO) | as v2 | as v2 | **Posted version.** Realistic truck rebuild; the alarm sounds inside the cab (window strobe + waves from the cab) with a callout of the real Ranger control panel (`public/product/ranger-panel.png`, TRIGGERED + red button pulsing). No roof beacon on trucks. |
| 2026-11-18 | Truck Owners final (40.4 s, VO v2) | as v3 | as v3 | **Posted version.** Closing line changed to "Kyunki aapka business sirf regular safety ke BHAROSE nahi chalna chahiye."; whole reel re-synced to the client's VO v2 (38.77 s). Mudguard arcs and mud flaps removed from the truck at the client's request. |
| 2026-11-20 | Shop Owners preview (66.5 s, no VO yet) | Shop and showroom owners / Protector | Poster hook on the locked shutter ("Shutter gira ke GHAR JAATE HO? / Andar abhi bhi KYA CHAL RAHA HAI?") → Inside the closed shop, one object at a time (01 FRIDGE / 02 INVERTER / 03 CHAAR PLUG, board heats) → 2 a.m. neighbour call + smoking shutter → Re-hook (asli JHATKA) + jammed shutter + narrow gali → Insurance survey card ("SABOOT kahan hai?") → Rewind + "khud JAAG rahi hoti?" (Protector LED wakes) → Real Protector render → Flame/Heat/Gas chips, CONFIRM, siren + light, SUPPRESSION, pre-activation photo → Phone alert ("AAPKE PHONE") → Padlock punch ("TAALA chor ko rokta hai… AAG ko nahi.") + logo + share CTA | Open loops close later (which plug? → board; saboot? → photo; padosi call → own phone). Diya and Diwali stock dropped (season over). Timing is estimated in `src/shop/timing.ts` until the client VO arrives. |
| 2026-11-20 | Shop Owners v2 (67.6 s, no VO yet) | as preview | as preview, but the 2 a.m. call is now from an **unknown number** (phone, then the caller on the street pointing at the smoking shop) and the gali is the new `GaliMouth` (realistic scooters, a tender that can't fit, gap vs width hairlines) | Client feedback: more realistic graphics (textured plaster, slat profiles + grime, granite cladding, pavers, slotted-angle racks, 3D stock, visi-cooler with depth, piggyback adapter on the board), captions auto-fit, padosi replaced by an unknown caller (L5, L13). |
| 2026-11-20 | Shop Owners v3 (67.6 s, no VO yet) | as v2 | as v2; gali beat is now the `GaliTop` drone shot | Client feedback: caption size flicker fixed (glyph-metric fitting); truck-reel lighting on every set; realistic caller (real proportions, profile, three-light shading, medium shot); top-view scooters; product on a studio card instead of a white circle. |
| 2026-11-20 | Shop Owners v4 (67.6 s, no VO yet) | as v3 | as v3, the call beat is the phone ("Unknown number") dissolving into the smoking shutter | Client: "remove the person part, everything else is perfect." Approved look. |
| 2026-11-20 | Shop Owners final (70.8 s, VO) | Shop and showroom owners / Protector | as v4 | **Final.** Synced to the client's ElevenLabs VO (69.25 s). Cue sheet in `src/shop/timing.ts` holds the VO timecodes, and every cut sits in a pause. Mix at −14.1 LUFS, peak −1.4 dB (`public/audio/shop-mix-vo.wav`). |
| 2026-11-21 | Bus Owners preview (39.2 s, no VO yet) | Bus and coach fleet owners / Sentinel | Hook on the night highway ("Passengers ki safety ka POORA KHAYAL… par engine aur battery ki SAFETY KA KYA?") → X-ray reveal of the red cylinder behind the driver's seat → distance line + three zones (ENGINE BAY / BATTERY BOX / CABIN) → Sentinel on a studio card → modules per zone, NAZAR, fire at engine, discharge only there, dashboard button callout, phone alert → bus stops, hazards, door opens (PASSENGERS KO utaarna hai… cylinder dhoondhna nahi) → question + logo + comment CTA | Ask: comment. Timing estimated in `src/bus/timing.ts` until the VO arrives. Battery zone: site says EV battery compartments, so confirm for diesel buses. |
| 2026-11-21 | Bus Owners cinematic (43 s, no VO yet) | Bus and coach fleet owners / Sentinel | Client's 7-scene direction: low-angle highway → driver's hands → passengers → push in (hook) / aisle dolly to the red extinguisher / fast cuts engine fire → battery smoke → smoky cabin / smoke → dark studio Sentinel orbit with red scan + tech overlays → installed in the bus / 3D cutaway, engine zone red + discharge only there / button press → phone alert (red) / evacuation silhouettes → open highway → product + logo + THE SENTINEL + comment CTA | Replaces the motion-graphics preview. Red used as a controlled alarm accent at the client's request. |
| 2026-11-23 | Bus Owners, Bang Motion cut (37 s, no VO yet) | Bus and coach fleet owners / Sentinel | One continuous shot along the coach (HTML + GSAP, `fire-knight-bus-motion/`): lit cabin → dark engine → through the wall (x-ray) → red cylinder → gold line ridden to engine / battery / cabin → Sentinel assembles (real render insert) → engine-only discharge → dashboard button + phone alert lift out → bus stops, door opens → pull back under logo + comment CTA | Built with the client's `bang-motion` skill (they asked for "motionmaxxing", which is not installed). Brand rules kept: captions in the dark pocket, DM Sans + Anton, gold accent. CDNs are blocked in the container, so GSAP and fonts are bundled. |
| 2026-11-24 | Bus Owners, "Nazar" film (42 s, no VO yet) | Bus and coach fleet owners / Sentinel | Built with the motionmaxxing skill (HTML + seek-safe GSAP runtime, `fire-knight-sentinel-film/`). Idea: who is looking where. Driver's mirror on the passengers → dark engine bay nobody watches → aisle push to the red cylinder → fire born in the bay / battery sparks / cabin haze → HERO: the steel sensor module (real 3D rebuild) turns like an eye, fire in its lens, then the real system render → x-ray coach, engine zone only discharges → finger on the dashboard button → lock-screen alert → coach stopped, door open → question → emblem. | Draft for review. Gold means "the Sentinel acting" only. A sodium-lamp sweep every 52 f is the one shared light. Captions carry every script line. Review numbers and the honest to-do list are in that folder's `NOTE.md`. Sound is the synthesised bed only; re-time `F` in `src/film.src.html` and `src/timing.ts` to the client's VO when it arrives. |
| 2026-11-24 | Smoke Alarm preview (63.5 s, no VO yet) | Facility managers and IT heads / Comodo | Client's own script, negative hook ("Smoke alarm BAJ RAHA HAI. Warning mil chuki hai. Par fire ko rokne ke liye AB KYA?"). Tight on the ringing detector, pull to the panel fire → corridor at 02:00, office shut → alarm rings, cut to the empty chair → fire reaches 01 servers / 02 networking / 03 infrastructure, racks go dark → "sirf ALARM NAHI" + gold mount outline → Comodo on a studio card → flame + heat detect, automatic discharge at the panel, racks stay green, corridor still empty → MONITORED vs PROTECTED callouts → logo + "DM us for a free consultation" + WhatsApp. | Timings estimated in `src/server/timing.ts`; sound from `scripts/sound_server.py` (smoke-alarm temporal-3 beeps, rack power-down). End frame carries the DM line the client asked for. |
| 2026-11-25 | Raat ka call (57.5 s, generated VO) | Facility managers and IT heads / Comodo | Client's script. Detector rings → your phone rings ("AB AAP KYA KARENGE?") → 01 call the guard, torch on the locked door ("chaabi USKE PAAS NAHI") → 02 call the IT team, phone on SILENT → city map, office in the far corner → inside: "KISI NE KUCH NAHI KIYA" → "Ek aur TAREEKA hai" + gold outline → Comodo studio card + Flame / Garmi chips → auto discharge, then the still-locked door ("NA CHAABI, NA CALL") → lock-screen alert → app Activate → ALARM vs JAWAAB callouts → the call again → logo + send pill + DM line. | First reel with a locally generated voiceover (`scripts/vo_call.py`); cue sheet in `src/call/timing.ts`, bed from `scripts/sound_call.py`, mix −13.9 LUFS. VO is a stand-in until the client supplies their own. |
| 2026-11-25 | Raat ka call, cards cut (57.5 s, generated VO) | Facility managers and IT heads / Comodo | Same script, VO and cue sheet as the cinematic cut, rebuilt in the client's reference grammar: alarm card + phone card + three option chips → contact card, door + key, CHAABI NAHI stamp → contact card, silent phone + missed calls → map card, BAHUT DOOR → room diagram + three rows flipping to KUCH NAHI → gold slot → Comodo studio card + FLAME / GARMI / KHUD SENSE chips → diagram with the unit spraying, AUTOMATIC ✓, then key and call struck out → phone + APP / SMS / EMAIL notes, ALERT SENT ✓, Activate button → gold JAWAAB punch card → send sheet, Sent ✓ → shield logo + DM line. | Hybrid chosen by the client (brand kept, pacing and captions from the reference). Bed is the call bed plus soft pops on each card (`public/audio/cards-mix-vo.wav`). |
| 2026-11-25 | Raat ka call, full-screen cut (57.5 s, generated VO) | Facility managers and IT heads / Comodo | The cinematic scenes full screen (detector → phone → torch on the locked door → silent phone → city map → room on fire → gold outline → Comodo studio card → discharge → locked door → alert + app → callouts → logo), under short headlines, the JAWAAB meter, stamps and word-by-word captions. | Client: "make the visuals full screen like the shutter reel". Same VO and cue sheet; audio is the cinematic mix (`call-mix-vo.wav`). |
| 2026-11-25 | EV Owners preview (80 s, no VO yet) | EV car owners / Sentinel | Client's script, shutter-reel visuals. Car charging in a basement with warmth under the floor ("EV OWNER HO?") → driver display: 01 battery, 02 range, 03 charging → x-ray to the pack, one module warming, gold viewfinder ("UNUSUAL HEAT?") → office parking, mall basement, charging station, society parking ("NAZAR SE BAHAR") → CCTV dome, empty security desk, then smoke ("VISIBLE HO?") → the gap as a line: RISK … VISIBLE → Sentinel studio card → zones labelled, flame + rising heat, targeted discharge at the battery only → gold line under the floor ("DEKH NAHI SAKTE") → tiles: insurance ✓ servicing ✓ dashcam ✓ fire protection OPTIONAL? → THE SENTINEL → logo + DM line. | Timings estimated in `src/ev/timing.ts`; bed from `scripts/sound_ev.py`. Client to confirm the Sentinel is offered for private electric cars. |
| 2026-11-25 | EV Owners final (82.2 s, VO) | EV car owners / Sentinel | as preview | **Synced to the client's ElevenLabs VO** (78.99 s, `public/audio/vo-ev.mp3`). Cue sheet in `src/ev/timing.ts` holds the VO timecodes; every cut sits in a pause. Captions now match the spoken words ("Aap" dropped from the hook, "Range DEKHTE HO."). Mix −14.1 LUFS, peak −1.2 dB (`public/audio/ev-mix-vo.wav`). |
| 2026-11-25 | EV Owners final v3 (84.2 s, VO take 2) | EV car owners / Sentinel | as final, plus a spoken CTA | Client asked to remove the "Conceptual illustration" / "Illustrative display" labels (done, all scenes), tried a small shield watermark bottom-right, then asked to remove it again. Re-synced to the second ElevenLabs take (81.87 s) which adds "The Sentinel… by The Fire Knight. Apni EV ke liye free consultation chahiye? Humein DM kijiye." End frame: logo on "by The Fire Knight", DM pill on "free consultation", pill highlight + WhatsApp on "DM kijiye". Script kept in `src/ev/VO_SCRIPT.md`. |
| 2026-11-27 | EV Owners short cut (66.6 s, VO take 2 trimmed) | EV car owners / Sentinel | as final, without the "wait" scene | Client found 84 s too long. Six phrases removed from the VO at their pauses, gaps tightened: 81.9 s → 64.8 s. Removed: "Basically, gaadi kaafi kuch bata deti hai", "Toh agar kuch unusual start ho…", "The real gap is simple", and the whole "Matlab… wait nahi karna / System already… / jahan aap… dekh hi nahi sakte" passage. Full take kept as `vo-ev-full.mp3`. A stronger cover (larger car, warm module in a gold viewfinder) went out the same day. |
| 2026-11-27 | EV Owners 50 s cut (VO take 2 trimmed further) | EV car owners / Sentinel | as short cut, without the "4 places" scene | Client asked for 50 s. 17 of 40 phrases removed in `scripts/vo_ev_cut.py`: 81.9 s → 48.1 s, reel 50.0 s. Beyond the 66 s cut: "Range dekhte ho", the whole parking-places passage, "Ya tab… jab problem visible ho?", "Because the car matters", "Apni EV ke liye free consultation chahiye?". Kept: hook, dashboard (battery + charging), unseen heat, kaise pata / CCTV / security, risk-before-visibility, Sentinel facts, insurance / servicing / dashcam, optional question, brand + DM. When mixing a VO shorter than the bed, `apad=whole_dur=<reel>` the VO before the sidechain or the mix ends with the voice. |
| 2026-11-28 | Takiye ke paas preview (54.2 s, no VO yet) | Anyone with a phone, at home / Protector | Client's script. Poster on the phone charging beside the pillow ("Aaj raat bhi phone TAKIYE KE PAAS… SOYENGE?") → pull back: phone, power bank, laptop on the duvet, moonlight crossing the bed ("RAAT BHAR") → warmth under the phone → edge-on: table (NIKAL JAATI HAI) vs pillow and chadar (WAHIN RUK JAATI HAI) → red rule sign, phone slides under the pillow ("CHARGING NAHI") → phone moved to the table, lamp, tick ("BADAL JAYEGI") → flat plan, five things on charge, a week of nights ("EK NAHI") → Protector studio card → ceiling unit: Flame / Garmi / Gas chips, SENSE, SIREN, KHUD ACTIVATE, lock-screen alert → family group chat, reel sent → logo + share pill. | Timings estimated in `src/bed/timing.ts`; bed from `scripts/sound_bed.py` (−14.1 LUFS, `public/audio/bed-mix.wav`). "Fire services kehti hain" is general fire-service advice (no named body on screen). Re-sync when the client VO arrives. |
| 2026-11-30 | Restaurant Owners preview (57.3 s, no VO yet) | Restaurant owners / Protector | Client's script, cut. Poster on the busy cook line ("RESTAURANT OWNER HO?"), drift to the glowing corner ("SABSE RISKY DAY") → lights on, 01 Gas on / 02 Fryer heat up / 03 Tandoor ready, "EVERYTHING NORMAL" → slips pile up, flare, "OVERHEAT HUA?", pan set aside ("NEXT ORDER") → push to the power strip ("ATTENTION NAHI… FIRST RESPONSE KYA HAI?"), back to the line ("CHEF notice kare?"), up to an empty ceiling with a gold outline ("SYSTEM react kare?") → loss tiles ("WAIT NAHI KARTE") → Protector studio card → MONITOR / DETECT / AUTOMATIC RESPONSE at the corner → Daily check card + "Fire response ?" ("KHUD RESPOND") → the closed kitchen at night, unit awake ("KAL PAR MAT CHHODIYE") → logo with the script's own tagline + DM pill. | The script was about 300 words (two minutes spoken) against its own 52 s marks; cut to 134 words with every section kept (`src/resto/VO_SCRIPT.md` lists what was dropped). Timings estimated in `src/resto/timing.ts`; bed from `scripts/sound_resto.py`. The script names no product; the Protector is shown and flagged for the client to confirm for restaurant kitchens. |
| 2026-12-01 | Restaurant Owners 2, "electrical point" preview (73.9 s, no VO yet) | Restaurant owners / Protector | Client's rewritten script, uncut (191 words). Poster on the cook line ("RESTAURANT OWNER HO?"), viewfinder on the stove ("STOVE NAHI HO… TOH?"), drift to the corner → manager's tablet: Friday night, tables 18/18, orders nonstop → five gold load lines from fryer, exhaust, AC, fridge, lights into one power strip ("LOAD LE RAHE HAIN") → push in ("ELECTRICAL POINT… HEAT HO RAHA HAI. Na flame. Na smoke. Na kisi ko smell.") → "NOTICE KAUN KAREGA?" tiles: chef, manager, customers → lights out ("RAAT KO… KOI NAHI"), first flame → "ACTUAL GAP", "WAIT KAROGE…", gold outline on the ceiling ("SYSTEM KO dekhne doge?") → Protector studio card → Ceiling-mounted, 24/7, Flame / Heat / Gas, MONITOR → reticle, flash, photo card → lock-screen alert → AUTOMATICALLY ACTIVATE (siren, mist) → busy kitchen dims to empty, unit sensing both ("WAIT NAHI") → front door, CLOSED sign ("BAND KAR SAKTI HAI") → THE PROTECTOR by + logo + DM pill. | Built in full: the client rewrote the script after the first restaurant reel was cut. Timings estimated in `src/resto2/timing.ts`; bed from `scripts/sound_resto2.py` (−14.0 LUFS). "24/7" is the script's wording; the site lists the sensing and alerts but not that phrase. |
| 2026-12-01 | Restaurant Owners 2, v2 (40.0 s, no VO yet) | Restaurant owners / Protector | Street front, open ("RESTAURANT OWNER HO?") → through the door to the chef at the stove ("STOVE NAHI HO… TOH?") → the dining room filling, manager on the floor → load lines into the switchboard ("LOAD PAR") → push in ("ELECTRICAL POINT… HEAT HO RAHA HAI"), three struck-out badges → "NOTICE KAUN KAREGA?": chef / manager / customers as three shots → lights out ("RAAT KO… KOI NAHI"), cartons catch → "YAHIN GAP HAI", "WAIT KAROGE…", tilt up to the unit ("SYSTEM KO dekhne doge?") → studio card → 24/7 Flame / Heat / Gas → photo card → phone alert → mist onto the cartons ("AUTOMATICALLY") → busy to empty ("WAIT NAHI") → the same front, CLOSED ("BHI BAND") → THE PROTECTOR by + logo. | Client notes: exterior first, realistic dining room, new "na flame" treatment, real chef / manager / customers, product visible on the ceiling, no water on anything electrical, 40 s. Script tightened to 118 words with every beat kept. |
| 2026-12-02 | Restaurant Owners 2, v3 (40.0 s, no VO yet) | Restaurant owners / Protector | as v2, with the cause shown: overloaded socket (tag) → spark at night (tag) → paper goods on the storage rack catch → fire travels along the rack → unit above its far end → mist on the rack only. | Client notes on v2: better graphics, no water near the electrical switches, and a real reason for the fire. Bloom layer and a detail pass on all three sets. |
| 2026-12-02 | Restaurant Owners 2, v4 (40.0 s, no VO yet) | Restaurant owners / Protector | as v3; storyboard approved ("the video is good and the storyboard is perfect"). | Redrawn people (profile figures with faces) and a realistic ignition in place of the spark. |
| 2026-12-02 | Restaurant Owners 2, VO cut (49.8 s, client VO) | Restaurant owners / Protector | as v4 | Synced to the client's ElevenLabs take (52.5 s for a script timed at 40). Pauses shortened to 60%, voice at natural speed; cue sheet written by `scripts/vo_resto2_sync.py`, one-command audio in `scripts/resto2_vo.sh`. Mix −14.0 LUFS, peak −1.1 dB. A 40-second option (pauses 30% + tempo ×1.16) was prepared but not asked for. |
| 2026-12-03 | Restaurant Owners 2, Sentinel (49.8 s, client VO with the product lines silent) | Restaurant owners / Sentinel, clean agent variant | as the VO cut, with only the product changed: cylinder, hose and module on the ceiling at "SYSTEM KO dekhne doge?" → brochure render on a white studio card ("THE SENTINEL. Clean agent variant.") → 24/7 Flame / Heat → "FIRE DETECTED." → phone alert → clean agent vapour onto the rack ("AUTOMATICALLY") → THE SENTINEL by + logo. | Client: the Sentinel suits restaurants better (clean agent variant for electrical fires, water-based for stoves). Their brochure did not arrive in the chat, so the one on the site was used; it does not describe a clean agent variant. Gas sensing, photo capture and the siren were dropped as Protector-only. The take still says the Protector lines, so they are muted until a new take arrives (`src/resto2/VO_SCRIPT_40s.md` lists the five changed lines). |
| 2026-12-03 | Restaurant Owners 2, Sentinel, second VO take (49.4 s) | Restaurant owners / Sentinel, clean agent variant | as the Sentinel cut; no picture redesigned. Every caption word, shot change and product beat now sits on its own spoken word: room fills on "full", load lines on fryer / exhaust / AC / fridge / lights, the three "Na" badges on their words, chef / manager / customers shots cut with their names, Flame and Heat chips on "flame" and "heat", lock on "detected", banner on "Alert", vapour on "Clean agent suppression", logo on "by The Fire Knight". | Client sent a new ElevenLabs take that says the Sentinel lines (52.4 s, 33 phrases) and asked for the voice and visuals to be matched properly, so nothing is muted any more. Word-level sync (§7b item 7): 113 cues in `scripts/vo_resto2_sync.py`, captions take `heard`. Checked on the encoded file: audio 0 ms from the mix, typed words start on the frame they are heard, Anton words start two frames before, old lines leave just before. Mix −14.1 LUFS, peak −1.2 dB. Delivered as `out/TheFireKnight_Restaurant_Sentinel_VO_49s.mp4`. |
