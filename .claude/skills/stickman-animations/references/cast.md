# Cast

Rig specs live in `social/src/stickman/rig/Puppet.tsx`; parts in
`social/public/stickman/cast/<who>/` (→ external drive). Heights are relative to Nole at the
same scale (set with `size`).

| Who | Look | Personality / role | Voice (Pollo · ElevenLabs v4) | Height |
|---|---|---|---|---|
| **Nole** (`NOLE`) | Ginger beard, navy beanie, navy polo, khaki cargos, boots | H2Overlords Water tech. Calm, dry, a bit cocky, never salesy. Deadpan answers. The hero dealers want to be. | Roger `CwhRBWXzGAHq8TQ4Fs17`, stability 0.4 | 100% (tallest — always) |
| **Micky** (`MICKY`) | Bald, big droopy grey moustache, no beard, orange hi-vis vest over grey tee, jeans | Mercury-lamp UV dealer. Smug pitch, backpedals, laughs too early, always already wearing yellow cleanup gloves. Never evil — just behind the times. | Bill `pqHfZKP75CvOlQylNhV4`, stability 0.35 | ~94% |
| **Mom** (`MOM`) | Brown hair, side ponytail, purple tee, jeans | Homeowner. No-nonsense, asks the consumer's questions, makes the call. | Sarah `EXAVITQu4vr4xnSDxMaL` | ~90% |
| **Kid** (`KID`) | Messy brown hair, red tee, grey shorts, stick legs | Thirsty open loop in every episode (never gets his drink until the end); reaction machine ("Whoa, cool!", "Can I keep it?"). | Gigi `jBpfuIE2acCO8z3wKNLl` | ~62% |
| **Inspector** (`INSPECTOR`) | Grey bun, drawn rectangular glasses (rig `glasses`), beige blazer, lanyard | Stern, unimpressed; recurs on health/business stories. Carries the report clipboard (drawn prop, R hand). | Alice `Xb7hH8MSUJpSbSDYk0k2` | ~86% |
| **Tony** (`TONY`) | Black moustache, red polo, red visor | Stressed fast-food manager; asks the owner's questions (bulbs? room?) and makes the call. | Clyde `2EiwWnXFnvU5JabPnv8n` | ~92% |
| **The hippie farmer** (`HIPPIE`, Ep04) | Long wavy hair, woven headband, scruffy beard, tie-dye tee, denim overalls, sandals | New owner of a farm with an old UV system. Laid back, loves the LED for "only runs while water's flowing / way less juice" and "no mercury, no hazmat run". Never "energy efficient" or "goes in the trash". | Will `bIHbv24MWmeRgasZH58o` | size .84 |
| **The GM** (`GM`, Ep05) | Dark-brown bob, burgundy blazer, gold badge | Hotel general manager after a failed E. coli inspection on floor 9's ice machine; 15 floors, 15 machines; does the bulb math out loud. | Jessica `cgSgspJ2msm6clMCkdW9` | size .8 |
| **The owner** (`OWNER`, Ep07) | Bushy beard, trapper hat, buffalo-check flannel, green puffer vest | Gruff, warm ski-lodge owner. Bought Micky's system already, then hears about the 20 GPM. | Callum `N2lVS1w4EtoT3dr4eOWO` | size .84 (legR = mirrored legL) |
| **PJ girl** (`PJGIRL`, Ep05) | ~7, star pajamas, pink slippers, curly hair in two puffs | Hotel guest with an ice bucket: bails at the mercury, back for ice at the end. | minimax speech-2-8-hd `English_Soft-spokenGirl` | size .5 |
| **Ski girl** (`SKIGIRL`, Ep07) | ~10, red pom-pom beanie, blonde hair, teal snowflake sweater | The owner's daughter, wants cocoa all episode. | minimax speech-2-8-hd `English_PlayfulGirl` | size .56 (face placed by hand) |

**Guests and kids are cast per episode** (Samir 2026-12-06: "can't just keep cycling same characters in diff roles").
Nole, Micky and the inspector recur; everyone else is new for each job. The original `KID` is retired from new episodes.

## Props

`social/public/stickman/props/lamp-kit/`: chamber, sleeve, sleeve-cracked, bulb,
bulb-cracked, ballast, box, oring, oring2, glove-l, glove-r, hazard. `props/wk2/`: goat (faces left), goat-sniff (faces right), bus, mug (cocoa), tree. Mercury beads are drawn
in code (silver, specular, rolling). The Canopus unit is never a prop image — it's the CAD.

## Sets

`social/public/stickman/sets/`: kitchen-ep01 (empty kitchen, sink wall), kitchen-stove (reverse angle: fridge, stove), kitchen-doorway (the side door close), kitchen-door (side door on the
right), undersink (open cabinet close-up). Diner (Ep02): diner-counter, diner-fountain (counter, 2nd view), diner-door, diner-kitchen, diner-under (big fountain, cabinet open). Farm (Ep04): farm-yard, pump-house, pump-door, farm-kitchen. Hotel (Ep05): hotel-hall, hotel-ice, hotel-elevator, hotel-behind. Ski lodge (Ep07): lodge-great, lodge-mech, lodge-door, lodge-ext. Generate new angles from an existing set with
nano-banana ("same kitchen, new angle, empty") so the house stays consistent.

## Ep06 "Bedside Manner" (hospital, 2026-12-06)
- **fm**: hospital facilities manager (grey crew cut, moustache, grey work shirt, radio). Rig `FM` size 0.83. Voice: ElevenLabs "Eric" `cjVigY5qzO86Huf0OWal`, stability 0.4.
- **patient**: older woman, silver curls, pink robe. Rig `PATIENT` size 0.76, rigged STANDING; she's always seated via the `Chair` overlay in Ep06.tsx (wheelchair.png with the backrest masked, legcast.png sticking out; scaled so the seat sits at her waist). Voice: minimax `speech-2-8-hd` "English_MatureBoss".
- Sets: hosp-hall, hosp-elevator (doors L453 R870 top620 bot1326), hosp-fountain, hosp-under. Props: wk2/wheelchair, radio, legcast.
