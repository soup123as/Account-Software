# New Year reel × The Ranger: "Revenue zero, expenses wahi"

The client's own script of 30 Dec 2026, word for word (171 words). Paste-ready text: `VO_ELEVENLABS.txt`.

| | |
|---|---|
| Length | The brief says 45–50 s; 171 words run about 68 s at speaking pace (2.6 words a second). The preview is timed to the words; the real length is whatever the client's take runs. |
| Timing | `scripts/ranger_estimate.py` → `timing.ts` (an estimate until the voiceover arrives) |
| Sound | `scripts/ranger_mix.sh` → `public/audio/ranger-mix.wav` (bed and effects, −14 LUFS) |

| Line | Picture |
|---|---|
| New Year ki subah aapke business ka revenue zero ho jaaye… lekin expenses wahi rahein, toh? | The production hall on 1 January, down its main aisle: LED board on 01 JAN, output 0000, generator and machine burnt out, morning light through the roller door |
| 31st December. Employees ghar ja chuke hain. | The plant from outside on New Year's Eve, fireworks over it; then the hall, lamps going out row by row |
| Aap naye saal ke sales targets bana rahe ho. | The owner's desk: monitor with "2027 TARGETS" and a rising chart, the city and fireworks in the window |
| Lekin factory mein chal rahe generator ke andar ek fault develop ho raha hai. Overheating se aag lagti hai. | Into the generator's engine bay: the exhaust side glows, tag "Overheating", the loom beside it catches |
| Jab tak kisi ko pata chalta hai, machinery damage ho chuki hai. | The fire reaches the machine and the cartons |
| Naye saal mein naye targets, naye orders, nayi achievements expect ki hongi… | The monitor: the three rows fill in |
| …aisa nuksaan toh nahi. Aag toh bujh gayi. Lekin ab production ka kya? | The plant at dawn with a plume over the roof; then the hall, a gold frame on the output at 0000 |
| Pending orders. Customer commitments. Employees ki salaries. Machine ki EMI. Expenses ko toh chhutti nahi milti. | Four tiles; a red DUE tag lands on each |
| That's where The Ranger comes in. | The real Ranger render |
| Advanced heat detection, | The heat detection cable round the engine bay lights along its length |
| automatic targeted fire suppression | Sounder and light, then vapour from the two nozzles in the bay only |
| aur battery backup, taaki power interruption ke dauraan bhi system operate kar sake. | The lamps go out; the Ranger's panel stays lit, tag "Battery backup" |
| Ek machine band hone se kitne gharon ki kamai ruk sakti hai, kabhi calculate kiya hai? | One stopped machine, fifteen homes above it; their windows go dark |
| Iss New Year, sirf business badhane ka plan mat banao. Use protect karne ka bhi banao. | The monitor: "Fire protection" is added under the growth plan and highlighted in gold |
| Happy and Safe New Year from The Fire Knight. | Logo, line, WhatsApp |

## Choices to confirm with the client
- **Ceiling-mounted Ranger.** On 30 Dec 2026 the client said the Ranger "may be fit in ceiling" and asked for it to be shown that way: the cylinder hangs from the deck above the generator, the hose drops to two nozzles in the engine bay, the panel is on the column. The Ranger page does not state a mounting position, so the client should confirm it.
- **Agent drawn: clean agent vapour.** The script says only "fire suppression". A generator is electrical, and the client's rule is no water on or near anything electrical, so the discharge is the Ranger clean agent's vapour. The water or foam Ranger would be drawn as mist.
- **No phone alert.** The Ranger is hardwired (alarm, light, panel), so nothing is sent to a phone.
- "Aag toh bujh gayi" is the story's line (the fire is over by morning), not a claim about the product.
- The plan on the monitor, the EMI reminder and the output board are illustrative.

## When the voiceover arrives
Save it as `public/audio/vo-ranger.mp3`, measure the words as for the home reel (`scripts/ghar_vo_list.py`, then a word map like `scripts/ghar_vo_words.py`), write `timing.ts` with `scripts/ranger_estimate.py --voice`, mix the voice over the bed, re-render.
