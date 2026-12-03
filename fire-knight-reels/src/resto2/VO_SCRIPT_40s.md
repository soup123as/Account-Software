# Restaurant owners × The Sentinel: voiceover

This is the script exactly as the video shows it: every caption on screen is one of these lines.
Paste the block below into ElevenLabs (the same text is in `VO_ELEVENLABS_40s.txt`).

**Product change, 3 Dec 2026:** the client moved this reel from the Protector to the Sentinel (clean
agent variant, because the fire in the video is electrical). Five lines changed; everything else is
word for word the script of the first take:

| Protector take | Sentinel take |
|---|---|
| The Protector. Ceiling-mounted. | The Sentinel. Clean agent variant. |
| Twenty-four seven flame, heat, gas monitor. | Twenty-four seven flame, heat monitor. |
| Photo capture. Alert seedha phone par. | Fire detected. Alert seedha phone par. |
| Water-based suppression, automatically. | Clean agent suppression, automatically. |
| The Protector... by The Fire Knight. | The Sentinel... by The Fire Knight. |

Why these words: the Sentinel brochure lists an IR flame sensor and rate-of-rise heat sensing (no gas
sensing, no camera), automatic activation and phone alerts; "clean agent variant" is the client's own
statement.

**Second take, 3 Dec 2026:** the client recorded this script (ElevenLabs, 52.4 s) and it is now
`public/audio/vo-resto2.mp3`; the first take, which named the Protector, is in the git history. The
take says the script line for line, so nothing is muted any more (`MUTE` in `scripts/resto2_vo.sh` is
empty). The video follows it word by word: every caption word and every picture event has its own cue
(`WORDS` in `scripts/vo_resto2_sync.py`, 113 cues), so each word appears as it is said, the chips light
on "flame" and "heat", the viewfinder locks on "detected", the alert lands on the phone on "Alert" and
the agent leaves the nozzle on "Clean agent suppression". The reel is 49.4 s.

- **Length:** 124 words. Use the same voice and settings as the first take: the video is cut to the
  take (pauses tightened, voice at its natural speed), so the reel follows whatever length comes out.
  The first take ran 52.5 s and gave a 49.8-second reel, the second 52.4 s and 49.4; for a 40-second
  reel the take needs to be 37 to 38 seconds (ElevenLabs speed about 1.1 to 1.15, a short breath at
  each line break).
- **"24/7"** is written out as "Twenty-four seven" so it is spoken correctly; the screen shows "24/7".
- The full original script is 191 words (about 70 seconds spoken). Every beat is kept, in the same order;
  the table at the bottom shows how each original line was tightened.

---

Restaurant owner ho?
Sabse dangerous cheez stove nahi ho... toh?

Friday night. Restaurant full. Orders nonstop.

Fryer, exhaust, AC, fridge, lights...
sab ek saath load par.

Aur peeche ek electrical point...
heat ho raha hai.
Na flame. Na smoke. Na smell.

Notice kaun karega?
Chef busy hai. Manager floor par. Customers ko pata nahi.

Aur raat ko, band hone ke baad?
Koi nahi.

Yahin gap hai.
Fire visible hone ka wait karoge...
ya system ko dekhne doge?

The Sentinel. Clean agent variant.
Twenty-four seven flame, heat monitor.
Fire detected. Alert seedha phone par.
Clean agent suppression, automatically.

Busy dinner ho ya empty restaurant...
insaan ka wait nahi.

Ek fire next day ka service bhi band kar sakti hai.

The Sentinel... by The Fire Knight.

---

## How each original line maps

| Original | In the video |
|---|---|
| Restaurant owner ho? Toh ek sawaal hai: Aapke restaurant mein sabse dangerous cheez stove nahi ho… toh? | Restaurant owner ho? Sabse dangerous cheez stove nahi ho... toh? |
| Friday night. Restaurant full. Orders nonstop. | unchanged |
| Fryer, exhaust, AC, refrigerators, lights — sab ek saath load le rahe hain. | Fryer, exhaust, AC, fridge, lights... sab ek saath load par. |
| Aur kitchen ke peeche ek electrical point… slowly heat ho raha hai. | Aur peeche ek electrical point... heat ho raha hai. |
| Na flame. Na smoke. Na kisi ko smell. | Na flame. Na smoke. Na smell. |
| Ab batao — sabse pehle notice kaun karega? | Notice kaun karega? |
| Chef busy hai. Manager floor par hai. Customers ko toh obviously kuch pata nahi. | Chef busy hai. Manager floor par. Customers ko pata nahi. |
| Aur agar yahi problem raat ko restaurant band hone ke baad start ho? Tab toh notice karne wala bhi koi nahi. | Aur raat ko, band hone ke baad? Koi nahi. |
| Yahin actual gap hai. Fire ko visible hone ka wait karoge… ya usse pehle system ko dekhne doge? | Yahin gap hai. Fire visible hone ka wait karoge... ya system ko dekhne doge? |
| That's where The Protector comes in. Ceiling-mounted system 24/7 flame, heat aur gas monitor karta hai. | The Sentinel. Clean agent variant. Twenty-four seven flame, heat monitor. (Product changed to the Sentinel on the client's feedback.) |
| Threat confirm hote hi photo capture karta hai, alert seedha phone par bhejta hai — aur water-based suppression automatically activate karta hai. | Fire detected. Alert seedha phone par. Clean agent suppression, automatically. |
| Busy dinner ho ya empty restaurant — problem ko pehle kisi insaan ke notice karne ka wait nahi. | Busy dinner ho ya empty restaurant... insaan ka wait nahi. |
| Because ek fire sirf equipment nahi jalati. Next day ka service bhi band kar sakti hai. | Ek fire next day ka service bhi band kar sakti hai. |
| The Protector by The Fire Knight. | The Sentinel... by The Fire Knight. |
