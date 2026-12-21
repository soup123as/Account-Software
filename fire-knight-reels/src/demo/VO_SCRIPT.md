# The Comodo real-demo reel: the script, as the video shows it

The client's script of 17 Dec 2026, built round the two real demo clips sent with it. On 21 Dec 2026 its
opening and closing lines were rewritten for a small store room in place of an electrical cabinet (the
choice made after the first cut: "Rewrite MCB lines"). Every caption on screen is one of the lines below,
word for word. `VO_ELEVENLABS.txt` is the same text (188 words), ready to paste into ElevenLabs.

## The lines that changed on 21 Dec

The Comodo is water-based and made for small spaces; an electrical fire is for the clean agent models
(the client's note of 8 Dec 2026). The script as sent opened on a tripped MCB and a fault building
"cabinet ke andar", so a viewer would have taken the reel as "the Comodo for my electrical cabinet". The
demo itself is a small open fire and a burning box, so only the lines round it had to move.

| As sent on 17 Dec | Now |
|---|---|
| MCB trip hui, aapne reset ki… par trip hui kyun, kabhi socha? | Jalne ki smell aayi, aapne ignore ki… par smell aayi kahan se, kabhi socha? |
| Power wapas aa gayi, toh lagta hai problem solve ho gayi. | Smell chali gayi, toh lagta hai problem solve ho gayi. |
| But agar issue cabinet ke andar abhi bhi build ho raha ho toh? | But agar issue store room ke andar abhi bhi build ho raha ho toh? |
| Without waiting for someone to first open the cabinet or reach for an extinguisher. | Without waiting for someone to first open the door or reach for an extinguisher. |
| MCB reset karna easy hai. | Smell ignore karna easy hai. |

The other fifteen lines are as sent, with one spelling changed for the voice: "woh **jaanna** zyada
important hai" (to know). The script had "jaana", which a voice model reads as "to go".

The sentence shapes are the client's: a small sign, the easy thing done about it, the question it leaves,
and the same pair again at the close. The place is a shop's small store room and the cause is a mosquito
coil left burning against a sheet of bubble wrap. Nothing electrical is drawn in the room or on its wall.

The first cut, with the MCB lines and the distribution board, is kept in the repository at commit
`10d6ef9`.

## Where this cut stands

- **A preview with no voiceover.** The reel is `ComodoDemo` (`src/demo/ComodoDemo.tsx`), **62.17 s**
  (1865 frames). The captions carry every line; the sound is music, effects and the two clips' own sound.
  No stand-in voice was generated.
- **The timing is an estimate.** `scripts/demo_estimate.py` times each word at the pace of the client's
  last take ("Do baar": 279 syllables in 53.6 s) and writes the cue sheet, `src/demo/timing.ts`: one cue
  per caption word, 60.3 s of voice plus a 1.9 s hold on the logo. This script has long English words
  (319 syllables in 188 words), so it runs longer than its word count suggests.
- **The script's own marks end at 47 s.** These words cannot be spoken in 47 s at a natural pace. Nothing
  was cut. A shorter version is offered below, in two steps.
- **The real footage is not altered** beyond what the section "What was done to the footage" lists. Each
  test is one uncut take at its recorded speed. The cut into a take is placed so that the frame the
  discharge is first seen on falls on the word that names it: "responds" for the outdoor test, "flame" in
  "flame quickly knock down hoti hai" for the indoor one. The real-footage part is the first cut's, shot
  for shot; one caption changed ("OPEN THE DOOR").
- **Sound:** `scripts/sound_demo.py` writes the bed and effects from the same cue sheet (in the drawn
  scenes: the door pushed shut, the bolt, a faint crackle from behind the door) and `scripts/demo_mix.sh`
  lays the clips' own sound under their shots and masters the mix to -14.0 LUFS with a true peak of
  -1.7 dB (`public/audio/demo-mix.wav`). `scripts/demo_deliver.sh` makes the delivery file from the render
  and encodes its sound from that mix. The delivered file measures -14.0 LUFS with a true peak of -1.5 dB.
- **Delivered** as `out/TheFireKnight_Comodo_RealDemo_StoreRoom_preview_62s.mp4` (1080 x 1920, 30 fps)
  with the cover `out/TheFireKnight_Comodo_RealDemo_StoreRoom_Thumbnail.jpg` (the still
  `ComodoDemoThumbnail`). Checked on the encoded file with `scripts/vo_verify.py`: the sound sits 0 ms
  from the mix. Of the 169 caption cues, 166 measure inside the window (the word starts arriving up to
  four frames before its cue, or one frame after). The other three ("fire" in "controlled fire", "detect",
  "directly") type straight on from the word before, which the measure cannot separate; read on frame
  strips, each starts on its own frame. The frame before and after every cut was looked at on a join
  sheet, and the three dips to black on full-size strips of their own frames.
- **Final only when the client says "final".**

## Line by line: what is on screen as each line is said

Times are where each line starts in the reel, in seconds, on the estimated cue sheet. Captions are in
quotes; CAPITALS are the big Anton line, and the gold word is marked with *asterisks*. The real footage
plays in one fixed window in the lower half of the frame, with a small label under it.

| Time | Line | Caption | Picture |
|---|---|---|---|
| 0.1 | Jalne ki smell aayi, aapne ignore ki… par smell aayi kahan se, kabhi socha? | "Jalne ki smell aayi, / aapne ignore ki… / par smell aayi / *KAHAN* SE, / kabhi socha?" (already complete on the first frame) | Drawn. The door of a shop's store room at night, in one pool of light, standing ajar: thin smoke leaves the gap, and low in the gap something glows faintly on the floor of the room. On "ignore" the door is pushed shut; thin threads of smoke still seep round its edge. On "par smell aayi kahan se" the camera goes in on the door. |
| 4.9 | Smell chali gayi, toh lagta hai problem solve ho gayi. | "Smell chali gayi, / toh lagta hai / PROBLEM *SOLVE* / ho gayi." | The last threads of smoke thin out and are gone as "Smell chali gayi" is said. The bolt is shot across and lands on "solve"; a gold tick lands on the door. |
| 7.9 | But agar issue store room ke andar abhi bhi build ho raha ho toh? | "But agar issue store room / KE *ANDAR* / abhi bhi build / ho raha ho toh?" | On "ke andar" the wall and the door turn to glass and the camera goes through to the floor of the room: a mosquito coil on its stand, its ember under the corner of a sheet of bubble wrap that hangs down from the parcels. A gold viewfinder closes on it at "build", tagged "Mosquito coil". The wrap browns and the smoke thickens. Nothing flames. |
| 11.7 | Aur isi liye aaj hum sirf baat nahi karenge. | "Aur isi liye aaj hum / SIRF *BAAT* NAHI / karenge." | The same shot, held on the coil; the smoulder grows. A dip to black after "karenge". |
| 14.3 | Hum aapko Comodo ka real product demo dikhayenge. | "Hum aapko Comodo ka / *REAL* PRODUCT DEMO / dikhayenge." | **Real footage** (the indoor clip): the camera tilts up to the unit on the wall of the test container. A small name tag, "Comodo", on the unit. Label: REAL DEMO · THE UNIT ON TEST. |
| 17.1 | Yeh hai Comodo — enclosed, high-value spaces ke liye | "Yeh hai / *COMODO* — / enclosed, high-value / spaces ke liye" | The product render from the site on a light studio card, in the same window. Label: THE COMODO · FIRE SUPPRESSION AID. |
| 20.0 | automatic fire detection and suppression system. | "automatic fire detection / AND *SUPPRESSION* / system." | The same card. |
| 22.4 | Ab dekhiye, jab controlled fire actually start hoti hai, | "Ab dekhiye, jab / controlled fire / ACTUALLY *START* / hoti hai," | **Real footage** (the outdoor clip), cut in just before "jab": the test fire is lit by hand with a lighter; the unit stands at the right, tagged "Comodo". Label: REAL DEMO · OUTDOOR TEST. |
| 25.0 | system kaise respond karta hai. | "system kaise / *RESPOND* / karta hai." | The same shot. |
| 26.8 | Controlled ignition start hoti hai. | "Controlled / *IGNITION* / start hoti hai." | **The outdoor test, one uncut take in real time** from here to 46.2 s. The pile has just caught; small flames. Label: REAL DEMO · OUTDOOR TEST · REAL TIME. |
| 28.6 | Initially flame small hai. | "Initially flame / *SMALL* HAI." | The same take. |
| 30.1 | Yahi woh stage hai jahan early detection sabse zyada matter karti hai. | "Yahi woh stage hai jahan / *EARLY* DETECTION / sabse zyada matter / karti hai." | The same take. The fire grows. |
| 33.7 | Comodo protected zone ko continuously monitor karta hai. | "Comodo protected zone ko / continuously / *MONITOR* / karta hai." | The same take. (The unit is outside the camera's frame in this take: see open point 9.) |
| 36.7 | Threat detect aur verify hone ke baad, | "Threat detect aur / *VERIFY* / hone ke baad," | The same take. |
| 38.6 | system automatic response initiate kar sakta hai. | "system / *AUTOMATIC* RESPONSE / initiate kar sakta hai." | The same take. |
| 41.3 | Aur ab dekhiye— Comodo responds. | "Aur ab dekhiye— / COMODO *RESPONDS.*" | The same take. The discharge is first seen on "responds" (42.9 s). |
| 43.7 | Suppression directly risk area par deploy hota hai. | "Suppression directly / *RISK AREA* PAR / deploy hota hai." | The same take: the mist over the fire. Within half a second no flame is visible on the pile, and the take runs on for three seconds more. |
| 46.4 | Aap real time mein dekh sakte ho ki | "Aap / *REAL TIME* MEIN / dekh sakte ho ki" | **The indoor test, one uncut take in real time** from 46.2 s: a box burning in the test container, the unit on the wall above it, tagged "Comodo". Label: REAL DEMO · INDOOR TEST · REAL TIME. |
| 48.1 | flame quickly knock down hoti hai. | "flame quickly / *KNOCK DOWN* / hoti hai." | The discharge is first seen on "flame" (48.1 s). The fire flares for under a second as the discharge hits it and is blown off the box. Shown as recorded. |
| 49.8 | Without waiting for someone to first open the door or reach for an extinguisher. | "Without waiting for someone / to first / *OPEN* THE DOOR / or reach for an extinguisher." | The same take runs on. A small flame is on the box top as this line starts and is out by 50.8 s (2.7 s after the discharge was first seen); the box stands with no flame on it for the rest of the take. A dip to black after "extinguisher". |
| 53.8 | Smell ignore karna easy hai. | "Smell ignore karna / *EASY* HAI." | Drawn. The same door, bolted. Thin smoke is back at its foot and a warm light flickers under it. |
| 55.5 | Lekin andar kya ho raha hai, woh jaanna zyada important hai. | "Lekin andar kya / ho raha hai, / woh jaanna zyada / *IMPORTANT* HAI." | On "Lekin andar" the wall and the door turn to glass again and the camera goes through: the wrap has caught, a small flame at its foot on the floor, the coil beside it. The gold viewfinder closes on the flame on "kya". A dip to black after "hai". |
| 59.1 | Comodo by The Fire Knight. | "*COMODO*" / "BY" / the logo | The name on "Comodo"; the shield on "by" and the wordmark on "The Fire Knight"; then "Because every second matters.", WhatsApp +91 79080 54311 and thefireknight.in. |

No product and no discharge is drawn anywhere in the reel. The unit and its mist are seen only in the
real footage and in the site's render.

## What was done to the footage

The two clips arrived as WhatsApp-size copies: the indoor one 848 x 478 (24.5 s), the outdoor one
752 x 480 (50.1 s). `scripts/demo_footage.py` cuts the four shots the reel plays; its header lists the
rules, and they are these:

- **Nothing is sped up, slowed, frozen, re-ordered inside a shot, generated or painted on.** A shot is one
  continuous piece of the clip at its recorded speed.
- **Cropped and enlarged.** Each shot is cropped to the reel's 4:3 window and enlarged to 820 x 616. In
  the outdoor shots the crop drifts slowly to follow the camera's own move.
- **Mild clean-up, the same for every frame:** deblocking and a light denoise before enlarging, a light
  sharpen after. The outdoor clip, shot into full sun, also gets a small lift (contrast 1.07,
  saturation 1.10, gamma 0.96). No other colour change.
- **On the picture:** only the small "Comodo" name tag on the unit. The labels sit under the window.
- **Sound:** each clip's own sound plays under its shot, levelled and never covered. In both tests the
  discharge is heard before it can be seen, as recorded: 0.1 s before in the outdoor take, 0.3 s in the
  indoor one.
- **Left out on purpose:** the outdoor clip from 5.4 s to 7.4 s, where the person lighting the test is
  seen from the shoulders up, and the top rows of that clip's first seconds, where a maker's mark shows on
  the person's shorts. Their legs, hands and phone, and a mark on a shoe, are in the lighter shot.
- **Order.** "The unit on test" (14.3 s) is from the end of the indoor clip, after that test's discharge.
  It is used as a look at the unit before the tests.

## If a take is recorded

- Paste `VO_ELEVENLABS.txt`. "Comodo" as in the earlier takes.
- The take is used as recorded: nothing is cut and the speed is not changed. A sync script measures every
  word (`scripts/vo_taala_sync.py` is the template) and writes the same cue names into `timing.ts`; the
  scenes, the cuts into the two real takes and the sound all follow the sheet.
- Two places where the footage sets a limit, so a pause there helps:
  - The outdoor take has 19.4 s of fire before its discharge. The estimate uses 16.2 s of it: the cut
    into the take, just before "Controlled ignition…", to the word "responds". If those lines are read
    more than about 3 s slower, the cut into the take moves to a later word.
  - The indoor take has 2.0 s of fire before its discharge. The estimate uses 1.9 s: the cut into the
    take, just before "Aap real time mein…", to the word "flame". A slower read of that line moves the cut
    into the take onto one of its words.
- A clear pause helps where the picture changes with the voice: before "Hum aapko Comodo…", before "Yeh
  hai Comodo", before "Controlled ignition…", before "Aur ab dekhiye—", before "Smell ignore karna easy
  hai." and before "Comodo by The Fire Knight."

## A shorter version (an offer, not built)

At this client's pace the script as it now stands (188 words) is about 60 s of voice. The marks in the
script end at 47 s. Two steps down, both counted and timed by script with the same word model as the cue
sheet:

**Step 1: every beat kept.** 154 words, about 51 s of voice, a reel of about 53 s.

| Line now | Shorter |
|---|---|
| Aur isi liye aaj hum sirf baat nahi karenge. / Hum aapko Comodo ka real product demo dikhayenge. | Isi liye aaj sirf baat nahi karenge, Comodo ka real demo dikhayenge. |
| Ab dekhiye, jab controlled fire actually start hoti hai, system kaise respond karta hai. | (dropped: the next line and the footage say it) |
| Yahi woh stage hai jahan early detection sabse zyada matter karti hai. | Yahin early detection sabse zyada matter karti hai. |
| Comodo protected zone ko continuously monitor karta hai. | Comodo protected zone ko monitor karta hai. |
| Aap real time mein dekh sakte ho ki flame quickly knock down hoti hai. | Real time mein dekhiye, flame quickly knock down hoti hai. |
| Without waiting for someone to first open the door or reach for an extinguisher. | Without waiting for someone to open the door. |

All other lines stay as they are.

**Step 2: close to the 47 s marks.** 140 words, about 46 s of voice, a reel of about 48 s. Three more
lines go, all from the wait before the outdoor discharge, where the picture is the fire growing:
"Initially flame small hai.", "Comodo protected zone ko monitor karta hai." and "Aur ab dekhiye—".
"Threat detect aur verify hone ke baad, system automatic response initiate kar sakta hai." stays in
full, and so do the lines over the two discharges: the footage needs their time to show the result.

## Open points for the client

1. **The five rewritten lines are the build's wording**, in the client's sentence shapes. The smell, the
   store room, the mosquito coil and the bubble wrap are the build's choices: the client's script named an
   MCB and a cabinet. Any of them can change; only the drawn opening and closing scenes follow them.
2. **The Comodo does not sense a smell.** Its sensing is flame (infrared) and a fast rise in heat; it has
   no smoke or gas sensing. So the smell is the person's clue in this story, and nothing in the reel says
   or draws the unit noticing the smoulder: no unit is drawn in the store room, and the close shows a
   small flame, which is what the unit is made to see. A viewer may still read the hook as "the Comodo
   would have caught what I smelled". If that reading is a worry, the hook is the line to change.
3. **Did the unit activate by itself in both tests?** A thin wire runs to the unit in both clips. The
   lines over the footage say "automatic response". If either discharge was started by hand or from the
   app, that line should change or the label should say so.
4. **The original camera files.** These are WhatsApp-size copies, enlarged about 1.3 to 1.9 times. The
   camera's own files would be sharper in the same window.
5. **Length:** 62 s against the script's 47 s marks. The shorter version above comes to about 53 s with
   every beat kept, or about 48 s with three more lines out.
6. **"jaana" is spelt "jaanna"** in the voice text and the caption.
7. **"or reach for an extinguisher."** Close to saying the unit stands in for an extinguisher. The
   products are fire suppression aids and support, not replace, an extinguisher. Both steps of the shorter
   version end the line at "door".
8. **Monitoring and "verify" are said, not shown.** The footage shows a fire and a discharge. Nothing in
   it shows the unit sensing or checking, and no sensing graphic was drawn over real footage.
9. **The outdoor take.** The unit is outside the camera's frame while the fire burns, the flames are pale
   in the sun, and the camera's own framing cuts part of the fire. The indoor take reads better.
10. **The indoor take.** The fire flares for under a second as the discharge hits it. A small flame then
    stays on the box top and is out 2.7 s after the discharge is first seen. All of it is shown as
    recorded, under the caption "flame quickly knock down hoti hai" and the first second of "Without
    waiting for someone…".
11. **Two-word gold terms.** "RISK AREA", "REAL TIME" and "KNOCK DOWN" are each gold as one term. The
    house rule is one gold word per text group.
12. **No ask.** The script ends on the product's name, so the end frame carries the logo, the line, the
    WhatsApp number and the site, and nothing else.
13. **The cover** is the series recipe on the new first line: the store room door ajar with smoke leaving
    the gap, and a gold lens on the coil behind it. It shows an ember, no flame and no product. A second
    cover built on a real frame of the test can be made if that is preferred.
