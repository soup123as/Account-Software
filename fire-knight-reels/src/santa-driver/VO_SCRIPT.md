# "Har Santa laal kapdon mein nahi aata" × The Sentinel (the client's Christmas script)

The client's own Christmas script, sent on 24 Dec 2026 with this request: "here is the script can you
make it better from the sochiye agar aap to the end of product description. Also please match the
product description with the sentinel brochure provided previously. and match it with the script."

Only that passage was rewritten. The six lines before it and the three lines after it are as sent, word
for word (checked with `diff` against `VO_CLIENT_ORIGINAL.txt`). The client then said "Build the video":
a preview on estimated timing is described at the end of this file. It waits for their voiceover.

| | |
|---|---|
| Hook | "Har Santa laal kapdon mein nahi aata." (the client's) |
| Viewer | People who drive for a living, and the family that waits for them |
| Product | The Sentinel, in a passenger vehicle, with a sensor module in the engine bay |
| The fire | Under the bonnet, in the client's own line. Named, not described |
| Length | 145 words, about 53 s of voice at the pace of the 23 Dec take. As sent: 140 words, about 51 s |
| Changed | The passage from "Sochiye…" to the end of the product description: 54 words as sent, 59 now |
| Files | `VO_ELEVENLABS.txt` (paste-ready), `VO_CLIENT_ORIGINAL.txt` (as sent) |
| Video | Preview, 57.1 s, no voice yet: "The preview video" below |

## The script now (paste this into ElevenLabs)
The same text is in `VO_ELEVENLABS.txt`.

```
Har Santa laal kapdon mein nahi aata.

Koi taxi chalata hai.

Koi delivery karta hai.

Koi subah se shaam tak gaadi chalakar apna ghar chalata hai.

Aur ghar par koi uske laaye hue gifts ka nahi… uske lautne ka intezaar karta hai.

Lekin gaadi ke andar ek electrical fault ya overheating, kab emergency ban jaaye, pata nahi chalta.

Sochiye, aap driving kar rahe hain aur bonnet ke andar aag shuru ho chuki hai.

Toh bonnet ke andar... kaun dekh raha hai?

The Sentinel.

Aag aur tezi se badhti garmi detect karta hai.

Phone par alert bhejta hai.

Aur jahan aag hai, wahin... automatic suppression shuru kar sakta hai.

Taaki aapka poora dhyaan... gaadi safely rokne par rahe.

Kyunki ghar par intezaar gaadi ka nahi, gaadi chalane wale ka hota hai.

This Christmas, the greatest gift is coming home safely.

Merry Christmas from The Fire Knight.
```

Notes for the recording (the changed lines only):
- A beat after "aag shuru ho chuki hai", then the question, said quietly. It is a real question.
- "The Sentinel." stands alone, after a full beat, said slowly. One listener heard "Santa" in it when
  the two words sat close together.
- Each of the three product lines gets a beat after it.
- "badhti" is badh-ti, as in "badhna". "tezi" is te-zi.
- "kar sakta hai" is said clearly, not swallowed.
- "Taaki aapka poora dhyaan..." is said warmly. It is the line that hands over to "Kyunki ghar par…".

## The lines that changed

| As sent | Now | Why |
|---|---|---|
| Sochiye, aap driving kar rahe hain aur bonnet ke andar aag shuru ho chuki hai. | Kept, word for word. | It is the line that holds. A first rewrite replaced it with a third-person line, and both driver listeners pointed back to it: "I'd miss 'bonnet ke andar aag shuru ho chuki hai'; that scared me properly", and it "grips me harder before the name". |
| Kya dhuaan dikhne se pehle aapki gaadi khud respond kar sakti hai? | Toh bonnet ke andar... kaun dekh raha hai? | The brochure cannot answer the first question (see "What the brochure does not say"). It can answer the second: the Sentinel's sensor module sits in the engine bay. Two listeners named the new question as what kept them: "I answer 'koi nahi,' and the name comes as the answer"; "Nobody is, and I've seen burnt cars on the highway." |
| That's where The Sentinel comes in. | The Sentinel. | A full English sentence at the turn. The one listener who heard the script as sent said his thumb moves here: "Sudden full English, I didn't catch the name". Now the name is the answer to the question, on its own. |
| Fire detect karta hai, alert bhejta hai aur aapke safely gaadi rokne ke dauraan automatic fire suppression activate kar sakta hai. | Aag aur tezi se badhti garmi detect karta hai. / Phone par alert bhejta hai. / Aur jahan aag hai, wahin... automatic suppression shuru kar sakta hai. / Taaki aapka poora dhyaan... gaadi safely rokne par rahe. | One 21-word sentence is now four short ones, one verb each, in the client's order. Each of the first three says something the Sentinel's brochure says. "aapke safely gaadi rokne ke dauraan" ("twisted, I lost it midway") is its own line and leads into "Kyunki ghar par intezaar…". |

What stayed the client's: the scene ("aap driving kar rahe hain"), a question before the name, the order
detect, alert, suppression, the words "detect", "alert", "automatic" and "suppression", the hedge "kar sakta
hai", and the driver stopping the vehicle safely.

## The product description against the Sentinel brochure
The brochure the client sent on 8 Dec 2026. Its cover reads "The Sentinel. Advanced vehicle fire
suppression. By The Fire Knight." The copy kept here has no page numbers, so the section headings are given.

| Line | What the brochure says |
|---|---|
| Toh bonnet ke andar... kaun dekh raha hai? / The Sentinel. | Installation Guidelines: "Module Placement: Engine bays, cabins, battery compartments, service areas." The module does look: "The Sentinel module's 120° spray cone and 110° infrared field of view operate in alignment". |
| Aag aur tezi se badhti garmi detect karta hai. | How It Works: "Smart Detection: Each module houses its own sensors — IR flame detection and rate-of-rise temperature." "tezi se badhti garmi" is rate-of-rise. The client's own EV script says "rapidly rising heat". The line also answers the "overheating" in the line before the passage. |
| Phone par alert bhejta hai. | Electronics & Software: "Alerts: Instant SMS, email, and app notifications for fire events, discharges, and low battery". |
| Aur jahan aag hai, wahin... automatic suppression shuru kar sakta hai. | How It Works: "Automatic Response: Each module discharges suppression fluid locally when a fire is detected." Key Features: "Normal Mode (only triggered modules discharge)". "kar sakta hai" is the client's own wording and stays. |
| Taaki aapka poora dhyaan... gaadi safely rokne par rahe. | Not a brochure line. It is the client's "aapke safely gaadi rokne ke dauraan", said on its own. The brochure also gives the driver a "Dashboard button for road use"; it is not in the client's script and not in the voice. |
| A taxi as the vehicle | Applications: "Passenger vehicles". Cylinder Placement: "Passenger Vehicles & Race Cars: boot/trunk or behind seats". |

### What the brochure does not say, so the script does not either
- **Smoke.** The word is not in the brochure. The sensors are an IR flame sensor and a rate-of-rise
  temperature sensor. A wire can smoulder and smoke before there is a flame or a fast rise in heat, so
  "dhuaan dikhne se pehle" has nothing to stand on. The listener who heard that line took it as a fact:
  it "made me feel it acts before any smoke shows".
- **A time.** No response time is given.
- **A result.** A module "discharges suppression fluid". The brochure does not say the fire goes out, and
  its specification calls the Sentinel a "fire suppression aid".
- **The agent, in the voice.** See the first point below.

## Outside the passage: for the client to see, nothing changed
1. **"electrical fault" in the line before the passage.** The brochure's Sentinel uses a water-based
   fluid. The client's note of 8 Dec 2026 says an electrical fire is for the clean agent model. The voice
   names no agent, so the script stands either way. It has to be settled before a video shows the
   discharge: mist, as in the brochure, or the clean agent's vapour. Taking "ek electrical fault ya" out
   of that line removes the question: "Lekin gaadi ke andar overheating, kab emergency ban jaaye, pata
   nahi chalta."
2. **The two English closing lines.** All four listeners caught only parts of "This Christmas, the
   greatest gift is coming home safely" ("gift", "home", "safely"), and one said he was gone there:
   "English, story over." That line is where the hook pays off (the gifts of line 5, the greatest gift
   here). A Hinglish line is in "Options".
3. **Two names.** Three of four were not sure what "The Fire Knight" at the end is: "another name for
   the same thing?", "company or another product?". Two heard "Fire Night". On screen the product's label
   and the logo end frame tie the names together. A line that does it in the voice is in "Options".
4. **"coming home safely".** One listener said it "felt like a promise". It is a wish, and it is the
   client's line.

## Runtime
Words counted by script. Seconds are estimates from the client's own takes.

| Version | Words | Voice at the pace of the 23 Dec take | Voice at the pace of the 11 Dec take |
|---|---|---|---|
| As sent | 140 | 50.9 s | 42.6 s |
| Now | 145 | 52.7 s | 44.1 s |
| Now, with "Aag detect karta hai." (see "Options") | 140 | 50.9 s | 42.6 s |

The product's name is said at 57% of the words (as sent: 65%). The passage ends at 81% (as sent: 80%).
The hook's answer, "the greatest gift", stays at the very end.

## Tested on AI listeners (a rough guide, not real viewers)
Four AI listeners, each in a persona, each hearing a version once. They are a rough guide only: in an
earlier test, listeners of this kind ranked the hook of the posted Shop Owners reel last of six.

**Round 1** (three listeners at the same time)
- A taxi driver heard the script as sent, then compared the middle part of the first rewrite.
- A delivery van driver and a taxi driver's wife heard the first rewrite in full. It was in the third
  person with no fire line, and it is the last entry under "Options". The van driver then compared the
  middle part as sent. The wife chose between variants of three lines.

**Round 2** (one listener): a taxi owner with a hired driver heard the script as it is now, then compared
the middle part as sent.

What they showed:
1. **All three who compared the two middle parts chose the rewritten one**: "Short lines, one thing at a
   time", "Short lines I can follow", "Short lines, one thing each, and I kept up". Both drivers said
   the middle part as sent sounds more like an advertisement, and the owner called its "That's where
   The Sentinel comes in" "pure company English".
2. **The client's fire line holds**, and so does the question after it (see "The lines that changed").
3. **The thumb moves where the product comes in, in every version**: at "That's where The Sentinel comes
   in." in the script as sent, at the sensor line in the first rewrite (both listeners said they would
   stay), and at "The Sentinel." now: "a foreign name with nothing after it, so I know the selling has
   started".
4. **What the product does came across in the rewrites.** All three who heard one said it in their own
   words: something under the bonnet that senses fire and heat, an alert on the phone, and something that
   starts by itself where the fire is. The listener of the script as sent: "It finds fire, sends an alert
   (where? not said), then something 'automatic' switches on."
5. **None of the four knew the word "suppression".** Each guessed from "automatic" that the system acts
   on the fire by itself. Three assumed the fire is then put out; the fourth asked, "Is the fire out by
   then?" The picture has to show the discharge at the module on that word. The voice does not say the
   fire goes out.
6. **"kar sakta hai"** was heard as a hedge by two ("so will it, or won't it?", "means maybe") and as "it
   will" by two. Nobody heard a guarantee.
7. **The smoke line was heard as a fact** by the listener of the script as sent, and the owner said that
   middle part "claims more… as if the car acts before I even know".
8. **"tezi se badhti garmi"**: the owner took it to mean that "it wakes up before flames". The line says
   what the sensors detect. Neither the line nor the brochure says which comes first.
9. **Whose phone?** Two asked: a van that belongs to the seth, and a taxi with a hired driver.
10. **Outside the passage.** "Koi taxi chalata hai" and "Koi delivery karta hai" are what kept all four
    ("that's me"); two said Christmas is not their festival, and a third that the Santa opening "nearly
    lost me". "Intezaar gaadi ka nahi, gaadi chalane wale ka" is the line that moved all three in round 1
    ("that is me every night; my eyes fill").
11. **What they would ask in the comments:** the price with fitting (all four), "Works with CNG?", whose
    phone, the refill cost, false alarms in summer heat.
12. **Sending.** Both drivers would forward it to their drivers' WhatsApp group, one of them "for the
    taxi lines, not the machine". The wife would send it to her husband only ("it would just frighten the
    family group") and said she felt "a little used". She heard the version without the fire line.

**What changed after round 1** (the one revision pass): the client's fire line went back in; the product
enters as the answer to a question; "Iska sensor … dono detect karta hai" was tightened; the passage speaks
to "aap" throughout, as the fire line does. **Nothing was changed after round 2.**

## Options
Each is a small swap. The rest of the script stays.
- **The two names tied in the voice** (3 more words, 148 in all): "The Fire Knight ka Sentinel." as the
  answer line. The brochure's cover says the same ("The Sentinel… by The Fire Knight"), and the one
  listener who was asked chose it: "'ka' tells me it's a company's product, and the last line then makes
  sense." It was not heard in the flow of the script.
- **Exactly the length of the script as sent** (140 words): "Aag detect karta hai." in place of "Aag aur
  tezi se badhti garmi detect karta hai." The heat sensing then goes on screen as a second chip. The one
  listener who was asked preferred the longer line.
- **A Hinglish closing line** (outside the request, not tested): "Iss Christmas ka sabse bada gift...
  safely ghar lautna hai." in place of "This Christmas, the greatest gift is coming home safely."
- **Third person all the way, with no fire in the picture** (the first rewrite, 140 words): "Is Santa ki
  nazar road par hoti hai. / Bonnet ke andar nazar rakhta hai... The Sentinel. / Iska sensor aag aur tezi
  se badhti garmi, dono detect karta hai. / Phone par alert bhejta hai. / Aur jahan aag hai, wahin...
  automatic suppression shuru kar sakta hai. / Taaki driver ka poora dhyaan... gaadi safely rokne par
  rahe." Both drivers found it clearer than the middle part as sent, and the driver's wife liked that it
  "stays his story". It lost the fire line, "Santa" next to "Sentinel" blurred by ear, and for a moment
  she "thought Santa himself was looking inside the bonnet".

## To confirm with the client
1. The smoke question is gone. If "before the smoke shows" has to stay, it needs a source that the
   brochure does not give.
2. Mist or clean agent, for the picture (point 1 under "Outside the passage"). The preview shows
   overheating and mist.
3. Whose phone gets the alert. The brochure says systems are "linked and monitored under a single
   account", each tied to a vehicle registration number or ID. It does not say whose phone. In a taxi or
   a van that belongs to an owner, that may be the owner's phone and not the driver's. The line says only
   "Phone par", and the preview shows the phone by itself.
4. The voice take. The preview runs on estimated timing; the final cut follows the recording.

## Kept out on purpose
- What the listeners asked for in place of "suppression": "aag bujhana", "aag par kaabu". The Sentinel is
  a fire suppression aid, and the brochure says a module discharges fluid, not that the fire goes out.
- "pakad leta hai" for "detect": "aag pakadna" means to catch fire.
- Any number from the brochure: zones, litres, seconds, the spray radius, the sensor's angle.
- The agent's name, and any line about when the driver finds out or how fast the system acts.
- The dashboard button. It is in the brochure and not in the client's script.

## The preview video (24 Dec 2026)
Composition `SantaDriver`, 57.1 s, no voice yet. The captions are the spoken words, compared with
`VO_ELEVENLABS.txt` by script: all 145 match in order, with the same punctuation. The timing is an
**estimate** at the pace of the 23 Dec take.

| Time | On screen, word for word | Picture |
|---|---|---|
| 0:00 | HAR SANTA / laal kapdon mein / nahi aata. | A Christmas street at night. A white taxi, its sign dark. In the wet road under it, Santa's sleigh |
| 0:02.6 | Koi / TAXI / chalata hai. | The sign and the lamps come on, and the reflection turns into the taxi's own |
| 0:04.4 | Koi / DELIVERY / karta hai. | The camera swings along the kerb to a loaded mini-truck |
| 0:06.4 | Koi subah se shaam tak / gaadi chalakar apna / GHAR CHALATA HAI. | From the driver's seat: day on "subah", dusk on "shaam", night by "ghar". A small wrapped gift on the dashboard |
| 0:10.2 | Aur ghar par koi / uske laaye hue / GIFTS KA NAHI… | Close on the gift. Its light goes on "nahi" |
| 0:13.2 | uske / LAUTNE KA / intezaar karta hai. | The home, the parking space empty, the curtain pulled aside |
| 0:15.7 | Lekin gaadi ke andar / ek electrical fault ya / OVERHEATING, | The taxi drives, its front opens: the exhaust manifold goes from steel to red |
| 0:18.8 | kab / EMERGENCY / ban jaaye, / pata nahi chalta. | A rubber hose sags on to it and smokes. Back out: from outside nothing shows |
| 0:21.9 | Sochiye, aap / DRIVING / kar rahe hain | The driver's seat, at night, on the way home |
| 0:24.3 | aur bonnet ke andar / AAG SHURU / ho chuki hai. | Under the bonnet the hose catches fire |
| 0:27.2 | Toh bonnet ke andar... / KAUN DEKH / RAHA HAI? | Slowly out, until it is one more taxi on the road with a fire in it |
| 0:30.3 | THE SENTINEL. | The brochure's render on a studio card, labelled THE SENTINEL · FIRE SUPPRESSION AID |
| 0:32.0 | Aag aur tezi se / badhti garmi | The sensor module alone, with two tags: Flame, Rising heat |
| 0:33.6 | DETECT KARTA HAI. | The module in the engine bay, its field of view, a viewfinder that locks on the fire |
| 0:35.0 | Phone par / ALERT BHEJTA HAI. | A phone by itself: "THE SENTINEL. Fire detected. Engine bay · Module 1" |
| 0:36.9 | Aur jahan aag hai, wahin... / AUTOMATIC / SUPPRESSION / shuru kar sakta hai. | The whole system in the taxi, then the bay: the mist leaves the module on "suppression" |
| 0:41.5 | Taaki aapka / POORA DHYAAN... / gaadi safely rokne par rahe. | Both hands on the wheel. Indicators on, the taxi pulls over and the needle falls to zero |
| 0:45.2 | Kyunki ghar par intezaar / GAADI KA NAHI, | The taxi reaches the house, with the sleigh in the road under it |
| 0:47.5 | gaadi / CHALANE WALE KA / hota hai. | Parked, from the driver's seat: the curtain moves, the porch lamp comes on |
| 0:50.0 | This Christmas, / the greatest gift is / COMING HOME / SAFELY. | The door opens and its light reaches the gift on the dashboard |
| 0:53.2 | MERRY CHRISTMAS / FROM / the logo | A string of bulbs, the shield and the name, "Because every second matters.", WhatsApp +91 79080 54311, thefireknight.in |

What was decided to be able to draw it (each can be changed):
1. **Overheating, and the brochure's mist.** The fire starts from a hot exhaust manifold, the second half
   of the client's line, and the module discharges the brochure's water-based fluid. Nothing electrical is
   drawn in the engine bay, so no water is shown near anything electrical. The mist is one component
   (`MistCone` in `Taxi.tsx`): the clean agent's vapour would take its place, and the cause of the fire
   can then be the electrical fault.
2. **The phone is shown by itself**, so the picture does not say whose it is. What its screen says is
   illustrative.
3. **The fire is not shown going out.** The mist covers it and the scene moves on to the driver.
4. **Nobody is drawn** except the driver's hands on the wheel. The one who waits is a curtain, a porch
   lamp and a door.
5. **The sleigh in the road** is a picture idea that is not in the script. It is one property
   (`sleigh`) in two shots.

When the recording arrives:
1. Save it as `public/audio/vo-santa.mp3` and measure its words with `scripts/santa_vo_words.py`, which
   writes `vo-santa.json`.
2. `scripts/santa_vo.sh` makes the cue sheet from those times and mixes the voice over the bed. Set the
   composition's default audio to `audio/santa-mix-vo.wav`.
3. Look at frame sheets of every scene, then render. Two places to look at: the picture cuts under the
   bonnet between "hain" and "aur" (the estimate leaves 0.28 s there for the caption to clear), and "The
   Sentinel." is held for about a second.

The scenes were tried on a made-up read, 8% slower and with uneven pauses (24 Dec 2026, one frame every
1.2 s): the captions stay in their place and the pictures follow their words.

To build the preview again: `python3 scripts/santa_estimate.py`, `scripts/santa_mix.sh`,
`scripts/render_parts.sh SantaDriver out/santa-raw <cut,cut>` (the script's header explains the cuts), then
`MIX=public/audio/santa-mix.wav scripts/demo_deliver.sh out/santa-raw-1.mp4,out/santa-raw-2.mp4,... <file>`.
The cover is the still `SantaDriverThumbnail`.
