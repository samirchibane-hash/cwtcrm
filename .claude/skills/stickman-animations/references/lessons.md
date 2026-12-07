# Lessons — read before every episode, add after every episode

Newest first. Each entry: what happened → the rule it became.

## 2026-12-04 · Ep02 remake v2 (75 s) — Samir's v1 review ("WOW. Great work.")

- **The health inspector always reports E. coli.** Re-recorded the inspector, Tony ("E. coli?! In
  my soda?!") and Nole ("Somebody call about E. coli?").
- **"Can I keep it?" after the shatter didn't make sense** → a bank of post-break reactions to
  rotate (gags.md A). v2: the thirsty kid lowers his cup, "Uh… I'm not thirsty anymore", and the
  inspector writes it up ("That's mercury, right next to the soda lines", pen-scribble SFX).
- **Micky's exit rotates too** (gags.md B). Samir likes Micky conceding and going to sell Canopus
  himself: "Huh. Those are actually pretty sleek." → walks out dialling, "Yeah, hi. Canopus? How
  do I start sellin' these?" + ka-ching. The dealer-recruitment CTA, acted out.
- To fit 75 s: cut the inspector's "Fountain stays off" and Tony's "Kid, stop playing with it".

## 2026-12-04 · Ep02 remake "Legion-WHAT?!" v1 (73 s) — build notes

- **Reuse voices across episodes.** Only 11 new lines were recorded (5 takes). The rest came from
  ep02 (Inspector/Tony/kid: same Alice/Clyde/Gigi voices) and ep01r (Micky's "that little
  LED-based UV system from Canopus? Ha!", the $100–150 statement, Nole's "no mercury" and
  DIY-but-call-me). An episode loads several `*-lines.json` files and picks ids.
- **ElevenLabs flags innuendo.** "Put it in." was refused as sensitive (refunded) → "Done. Hook it up."
- **WhisperX can misplace a word start by 0.4 s** ("No," at 3.13 when the waveform had it at
  2.75, cutting the word off). Check takes with `sfx-split.py` segments and cut by hand when
  they disagree.
- **Real CAD in a cartoon hand for any model:** the `Cutout-<model-id>` composition renders the
  CAD on a transparent ground (no shadow) → crop to alpha → `public/product/<id>.png`.
- **Solve reach poses, don't guess.** A tsx script calling `handAt` over an (a, e) grid finds the
  pose that puts a hand (cup, clipboard) on a screen target. It took three contact-sheet passes
  before I did that. A kid can't reach a counter fountain at true scale: stage on the big
  fountain set with the kid at full stretch, and keep the kid's head clear of the pour.
- **The 4 GPM flow switch as the gag:** the pour and the LED glow share one signal (`pouring`),
  with a click up/down on each on/off. The unit is opaque CAD, so "on" is light only (cyan spill).
- **Length:** the first cut ran 79 s → cut the kid's "Aw, come on", Tony's "please fix it today",
  and a silent gloves beat (Micky simply turns up gloved later). Final 72.9 s.

## 2026-12-04 · Ep01 remake "Boil Notice" v4 (75 s) — Samir's v3 review

- **Room tone read as "water running / wind" through the whole video** → removed. No
  constant noise bed; the music bed + Foley carry the space. (sound.md updated.)
- **Breakage must read as an accident.** v3's drop on "touchy" looked deliberate → he finishes
  the line, waves the bulb to make the point, it pops off his fingertips (Bobble: up, tumbling,
  then falls), he lunges with both hands and loses the sleeve too, then stares at the floor.
- **Rival's lines are statements, not questions.** "You want me doin' it?" read as asking her
  → "I'll be out every year to swap it for ya. Hundred, hundred fifty bucks. Gotta be me,
  though. These bulbs are real touchy."
- **No claim out of nowhere.** "It don't cook the water" with no setup didn't work → set it up:
  Mom asks "do either of these things heat up the water?", Micky admits "mine runs a little
  warm, that bulb's on all day", Nole answers on the HUD: "The Canopus? Don't touch your water
  temp. Cold in, cold out." (CLAIMS.tempNeutral). Rule: every claim answers a question or a
  rival's line.
- **Pacing:** v3 (RATE 1.2, tight gaps) felt like rapid-fire back-and-forth → RATE 1.12 and a
  `TURN` breath (0.28 s) whenever the speaker changes. Length cap now up to 1:15.
- Cuts to fit: "Easy." (c7) and "Well, mine don't technically go under the sink." (c4) — Mom's
  "which one of you can fix my sink?" → Nole's "this goes under the sink" flows on its own.

## 2026-12-03 · Ep01 remake "Boil Notice" v3 (59 s) — Samir's v2 review

- v2 was "perfect" for staging/props. Changes asked:
  - **Name it every time**: "LED-based UV system from Canopus (Can-uh-pus)". Micky now says it
    mockingly ("What, that little LED-based UV system from Canopus? Ha!"); Nole says "My
    Canopus LED?". (Samir wrote "Micky" for lines only Nole would say — read intent from the
    role, and cover both when it's ambiguous.)
  - **Tech-sheet HUD** whenever the product is named/pitched: implemented as `hud` shots
    and an `INSERT` (cut over a running line — the marked off-screen-voice exception).
  - **No corporate end card.** End on the sip, iris out.
  - **Maintenance must be set up**: Mom's question restored, Micky brags, adds the bulb price
    ($100–$150, on screen as a tag) and "you want me doin' it, these bulbs are real touchy" —
    and drops it on "touchy". Nole: DIY-easy, "but call me anyway, I'll make sure it's done
    right" (dealers keep service revenue — a standing rule).
  - Length cap raised to **60 s**.
  - Sound brought on as a discipline (sound.md); then the full studio crew (crew.md).
- Build notes: `punch: {at, z, until}` splits a long held line; HUD label stack clamps inside
  the frame and the HUD framing is a medium (s ≈ 1.08), not a close-up, or the unit crops
  and labels fall off-screen. Pickup lines: `micky_v3` / `nole_v3` takes, CUTS c11, c12, n8, n9.

## 2026-12-03 · Ep01 remake "Boil Notice" v2 (45 s) — build notes

- **Staging per shot works.** `SHOTS` entries carry their own `stage` (set, zoom/focus,
  actors in screen coords via `med()` / `eyes()` / `on()`); keys stay global per character so
  poses carry across cuts. Build-time check throws if a line's speaker isn't in its shot.
- **Held props:** Puppet `hold={{L, R}}` (HeldProp: src|node, w/h in rig units, `grip`
  fractions, `upright`, `rot`). Swapping/removing a prop is a change in `holdOf(who, t)`;
  a prop that leaves the hand is drawn from `handOnScreen()` at the release frame.
- **The 2 GPM in hand** = `public/product/c-uv200p-2gpm.png` (manufacturer render,
  transparent) at w 360 rig units; 470 read too big for a unit that fits under a sink.
- **Sets:** `scripts/stickman/sets.mjs <ref> <name>` makes new angles (kitchen-stove reverse,
  kitchen-doorway). A "floor level" angle didn't come out low — punch in on an existing set's
  floor instead.
- **Length levers:** RATE 1.2 still sounds natural; join the rival mid-pitch (cut his opener);
  let him volunteer the upkeep as a flex instead of the customer asking.
- **Checklist catches on the contact sheet:** a swung prop crossing the swinger's face; a
  held unit over the other actor in a two-shot (spread them, ~0.72 scale); arms over a face
  in a duck; a hand-to-mouth pose — solve it numerically with `handAt` (kid sip: a 120, e 135)
  rather than guessing.
- **Bug:** `LowerThird at` is seconds (it calls `f(at)`); v1 passed frames, so the name card
  never showed. v2 passes 0.4.

## 2026-12-03 · Ep01 remake "Boil Notice" v1 (58 s) — Samir's review

- **Speaker out of frame.** I staged everyone in one line-up ("the world") and moved a camera
  across it; at 0:06–0:08 and 0:17 the speaker was cut out while Mom's still face held the
  frame. → Stage every shot on its own (cheat positions); singles for speakers. Automatic
  check: each line's speaker must be in its shot.
- **Mouths.** Micky's mouth looked still in places where he talks (he was cropped or tiny).
  → Speaker framed close enough that the mouth reads; listeners' mouths stay shut.
- **Floating props.** Micky's sleeve and bulb (0:29) and Nole's unit (0:39) were drawn in a
  separate layer at an estimated hand position and drifted off the hands. → Props are
  parented to the hand inside the rig; the fist is drawn over the prop.
- **Crowding.** All four characters "standing into each other" in most shots. → More angles
  of the same house (wide, doorway, sink close, floor-level, under-sink); only who the beat
  needs.
- **Length.** 58 s is too long. → ≤ 45 s; trim gaps; cut lines that don't move the story.
- **What worked:** the kid's "Whoa, cool!" when the bulb cracked — reaction cutaways give
  the episode personality. Do more of them. The standoff ("…Nole." "Mick.") eyes CU and
  Western sting. Micky already wearing yellow gloves on "…Little bit."

## 2026-12-03 · Cast and format decisions (Samir)

- Lead is character E (ginger beard, navy beanie, navy polo, cargo pants), named Nole, of
  **H2Overlords Water**. Rival **Micky** (bald, big grey moustache, NO beard, orange hi-vis
  vest, jeans) carries the whole loose lamp kit.
- Nole is always a bit taller than Micky.
- No voice auditions — cast and record straight away.
- Dialogue is blue-collar, never corporate.
- No Canopus unit heats water. Bulbs crack too, not just sleeves — mercury is the health hook.
- One episode a day, posted through GHL.

## 2026-12-02/03 · Rig and pipeline

- Never swap AI-edited "mouth open" frames into plates (foreheads glitch) → drawn SVG mouths.
- Still plates with moving mouths read as "still pictures" → cutout rigs that breathe, blink,
  gesture on words and take.
- Internal disk is nearly full and Remotion copies the 1.5 GB `public/` per CLI call → bundle
  once to the external drive and render from the bundle; never run parallel bundling CLIs.
- nano-banana parts sheets: ask for a BLANK face; it adds skin arm stubs (rig-cut strips
  them); it may add a beard from the reference (state "NO beard").
- WhisperX drops short non-words ("Ha!", "Ahh") → add them by hand from the waveform in
  cut-lines.mjs.

## Ep03 "Road Rash" v1 build (2026-12-04)

- RV/campground: 5 new sets (campsite, rv-galley, rv-bay, rv-door, camp-neighbor) via sets.mjs `NEW` + `STYLE_NEW`.
- Road weakness: Mom *asks* ("65 on a washboard road?"), Micky states ("baby the bulb… it's all glass"), then the RV's
  leveling jack drops (jack SFX + frame lurch) and jolts the bulb off his fingertips. The accident proves the point.
- No inspector in this one: the E. coli comes from Mom ("Campground well tested positive for E. coli"). It is still E. coli.
- 6 GPM: `public/product/c-uv200n-6gpm.png` at UNIT w420 h486. A held unit that big covers the face on a med single:
  frame Nole right of centre (x760, fx700) and drop armL to a32 e88.
- Samir revised the brief mid-build: after the neighbours ask, Micky **whispers to Nole** how to start selling and
  installing these, and Nole slips him a card (it replaced the "tank won't fit the bay" bow-out). Shot as a two-shot at
  s0.62, x330/x760: at s0.92 Nole's head covered Micky's whole face.
- Whispered TTS (`[whispers]` tag on eleven-v4 works) comes back empty from WhisperX: cut it as a manual clip with
  word times taken from silencedetect gaps.
- Trimmed c_pitch to "Big old chamber, ballast, bulb." (cut-lines 0–4) to hold ≤ 75 s once the whisper went in.
- remotion's bundled ffmpeg has no `afade`: cut SFX clips plain, and fade in the composition (`fadeOut`).
- 74.8 s at RATE 1.12 with 24 shots: c_pitch (4.9 s) and c_ride (6.3 s with a punch-in) are the longest holds.

## Ep03 v2: Samir's notes on v1 (2026-12-04)

- Mom's first line explains why the techs are there: "Could be bacteria… so I called a couple guys to come take a
  look." No test result: it's a fear (Samir: "it could be bacteria").
- Micky's kit is a box of parts (chamber, 2 sleeves, 2 bulbs, ballast hanging out). Built as `KitBox`: box.png, then
  the parts, then box.png again with a clip-path polygon over its front faces so the parts sit inside.
- Vary Micky's Canopus reaction (gags.md bank E). v2: he knows it and trash-talks it as old and cheap; Nole's
  elevator pitch answers "cheaper".
- Micky concedes the road point flat out: "They crack on the road, and if nobody catches it, you could be drinking
  mercury."
- Kid's "Is that the E. coli?" didn't add up. Replaced with deadpan "Wouldn't want to drink that."
- HUD: unit centred and callouts below it (see SKILL.md). The old layout (unit beside the face, labels
  left-aligned at the bottom) crowded the face and sat where the platform's captions go.
- Length: the notes added ~15 s. Held ≤ 75 s by splitting long takes at their pauses (`_a/_b/_c` cuts with tight
  gaps), cutting Micky's road answer to "Oh, it'll ride." (the jack drops on the next beat, which is funnier), and
  skipping the "Nole." / "Mick." standoff this once.
- Gotcha: shortening a line's cut renumbers its words, so every `word(id, i)` key on that line must be redone.

## Ep03 v3: Samir's notes on v2 (2026-12-04)

- Micky still pitching his yearly bulb service ("gotta be me") on a job where LED is plainly better read as "corny
  and unethical maybe". Cut Mom's cost question and that brag. Micky now concedes the road ("65? …Now that I think
  about it, these bulbs are pretty brittle." Then the jack drops, which proves him right), and after Nole's flow switch
  and LED-life line he does the savings math himself: "Wow. Standard UV bulbs run 100, 150 a year. That's 500 to a
  grand saved before you ever gotta replace it." Two price tags: orange "$100–150 in bulbs, every year", blue
  "$500–1,000 saved".
- Nole's n9 ends at "…call me anyway." (the line is sliced in RAW): a light service nod, not a pitch.
- **Switch up the flow every day** (Samir: posts are daily). Saved as a standing rule in SKILL.md and in memory.
- ⚠ The $500–1,000 figure is arithmetic (5–7 yr × $100–150), not a products.ts claim. Confirm with Samir before
  putting it in post captions.

## 2026-12-06 · Show name, captions, covers

- Show name **Bulb Busters**. Public numbering restarts: Ep03 Road Rash = **Ep. 01**. Caption on every
  platform is ONLY "Bulb Busters Ep. NN: the <job> 🚐" + 4–5 hashtags (Samir cut all body copy).
- Every posted video opens on a designed cover frame (references/thumbnails.md). Built in Remotion, not
  Figma: same rigs, set and CAD as the episode, regenerated per episode with one command.
- Canopus TikTok connected in GHL 2026-12-06 (ID in memory reference_ghl_canopus_channels).

## 2026-12-06 · Week of Ep. 04 / 05 / 07 (farm, hotel ice, ski lodge)

- **Recast guests AND kids per episode** (Samir: "can't just keep cycling same characters in diff roles"). Only
  Nole, Micky and the inspector recur. New rigs: HIPPIE, GM, OWNER, PJGIRL, SKIGIRL (cast.md).
- Shared engine `social/src/stickman/bb.tsx`: an episode is now a data file (`EpisodeDef`: shots, keys, hold,
  place, front/over layers, SFX), not a 600-line component. New episodes start from Ep05.tsx / Ep07.tsx.
- Tools added: `scripts/stickman/times.tsx <File> <EXPORT>` (shot table), `scripts/stickman/contact.py` (contact
  sheet from the drive bundle), `upscale.mjs`, `props-gen.mjs`.
- Contact sheet caught, before any video render:
  - A held chamber at shoulder height (`a 150`) runs straight across Micky's eyes. Hold big props at chest
    height (`a ≈ 60`) and check the face is clear.
  - A unit held toward a co-star in a two-shot covers *his* mouth while he talks. Drop it to the hip (`a 22 e 12`)
    for that shot.
  - `props-cut` labelled two crops the wrong way round (mug.png was the tree). **Look at every cut prop
    before you wire it in.**
  - A "sip" key at `a 40` leaves the mug at the hip on a big-headed rig. The mug has to reach the mouth
    (`a ≈ 110–130, e ≈ 140`); check it on the contact sheet.
- WhisperX puts "Mmm" in the wrong place in kids' takes. Use `silencedetect` spans and the manual-clip form in
  cut-lines (`{from, to, add: [...]}`).
- Owner/skigirl rig-cut left junk on legR, which crashed rig-measure. Mirror legL into legR and rebuild hips.
- Covers: a shared `TwoShot` in Cover.tsx (Nole calm left, unit up; Micky horror right). Watch the hook-text
  width: "MERCURY ON THE FARM?!" wrapped to 3 lines at 134 px and hit Nole's beanie. Keep it to 2 lines (size 118).
- Claims used this week: Ice Cold $ math = 15 bulbs × $100–150 = $1,500–2,250/yr and 15 × 45 min = 11+ h/yr
  (Samir's 45-min figure; arithmetic, not a products.ts claim). No Light Engine price, so there's no LED dollar figure.
- Ep.06 hospital is blocked on the C-UV200 max water temperature (the brochure's C-UV100 says 40 °C / 104 °F).

## Ep04 v2: Samir's notes on v1 (2026-12-06)

- Customer's why-line names the goal: "So I called a couple guys **to get an upgrade**."
- "Same deal? Like, a new bulb every year?" was lame, so it's cut. The **customer asks** plainly ("How often do you have to
  replace the bulb?") and **Micky answers with the mercury himself**: "Every year. And I gotta come out and do it, 'cause
  it's got mercury. You don't want that around your animals. Or your land." That one line replaced the whole
  "where's that go? / hazmat" exchange.
- **The break is caused by something in the world**, not a plain fumble: a baby goat darts between his boots. Built as
  plant → payoff: the goat trots past his feet on "animals" (he doesn't notice), then trips him on "like—". The
  hippie's "On my land?" now calls back Micky's own warning.
- Disposal wording for LED (Samir-approved): **"safe enough to throw right in the trash."** Spoken only, not on the HUD.
  **Never mention RoHS** (no "all materials RoHS compliant" call-out, ever).
- LED life: Nole always adds **"or even longer"** after 5–7 years, because it depends on usage. products.ts backs "5–7 years
  or longer depending on usage". HUD: "5–7 year LED Light Engine life" + "Or longer, depending on usage".
- Craft: a plant has to sit in clear foreground at phone size. My first try ran the goat *behind* Micky's kit box and
  nobody could see it.


## Ice Cold v2: Samir's notes on v1 (2026-12-06)

- Micky counting "fifteen chambers, fifteen ballasts, fifteen bulbs" was cut. He says it plain: "Got fifteen traditional UV
  systems right on the truck. Ordered 'em online." ("online" is fine; never a brand or a country.)
- **Samir loves the eyes-eyes standoff** when Nole walks in ("Nole." / "Mick.", Western sting) and E3's answer "That's all
  of it. It's a fully integrated system." Use the standoff again when the two first meet.
- Nole jabs on credibility: "Ordered 'em online? How do you even know they work? Mine's an American-made LED UV system, and I
  got the lab tests right here." Backed by BADGES "Made in USA" and labValidated/EFFICACY: the MADE IN USA tag pops, then the
  efficacy card.
- **Breaks have a cause:** the kid sprints past and clips Micky's elbow (Ep04's goat, Ice Cold's kid). Then she peeks in the bin: "...I'm good."
- **The customer confronts the yearly cost** in her own words: "So with yours, that's a hefty bill. Every single year." Then
  she closes: "That's why we're going LED. Fifteen of those. Today."
- **Voices cut off from 0:43:** WhisperX had squeezed the GM's number lines, so the clips ended mid-word. Fixed in cut-lines
  (voice-aware ends/starts) plus the clip-boundary check (pipeline.md); about 40 clips across wk2 had clipped edges.
  Natural pauses are now enforced (`MIN_TURN` 0.42 s).
- Pauses + new beats ran 94 s. To get under 75, cut lines that repeat something on screen (the spoken $ total, already on a
  tag; the inspector's "11 hours", now a tag on the GM's line; Nole's spec lines, HUD-only; the flow switch here; D4; B5),
  plus RATE 1.18. Never the pauses.
- Rig gotcha: a held prop in Nole's free (viewer-right) hand folds outward off-frame in a med single. Let an overlay
  card carry it instead.

### Ice Cold v3 / Farm v4 (Samir 2026-12-06)
- **The customer opens the maintenance topic, not the rival.** Micky jumping straight into his yearly routine
  felt like a pitch out of nowhere. The GM's "What's it take to keep 15 of those running?" goes back in before his brag.
- **Land the accident on the plant, not a scene later.** The goat's first pass (on "animals", ~0:19) is where the
  bulb drops: it bounces out of the kit box and cracks in the dirt. That cut the whole later pull-out scene (~6 s)
  and gave the eyes-eyes standoff room. If a setup and its payoff can be the same moment, make them one.
- **The rival's own line becomes the punchline:** the leftover half of his warning ("...Or your land.") is played
  weak over the broken glass, and the customer echoes it ("On my land?").
- **The customer's closing line is a rhetorical question, not slang:** "Far out" read corny. Use "Dude… why would
  I NOT go with the LED?". "Pays for itself" is not an approved claim, so don't use it.
- The standoff ("Nole." / "Mick.", Ep05) is reusable across episodes: same audio, an EYES helper per set.
- Gotcha: a python replace that appended a comment swallowed the next clip definitions on the same line → "no line
  f_c8". After editing CUTS, grep the episode's ids in the cut-lines output.

### Ep06 "Bedside Manner" v1 (2026-12-06)
- Seated characters: rig them standing and draw the seat as a front overlay. The wheelchair's backrest is masked off,
  and it's scaled so seat-to-floor = the puppet's waist-to-sole (`-skeleton(c).waist[1] * sized(c, s)`). Arms stay
  free to act and the chair rolls with `place`.
- The first full script ran 89.8 s. Cutting the "If?"/"run a little long" exchange, "Working on it", "Real question",
  "What's that?", "Now we're talking" and "Don't give me ideas", plus RATE 1.22, got it to 74.96 s without touching
  the pauses. Script ~20% under what feels right on the page: around 150 spoken words for 75 s with our pauses.
- Long HUD call-outs overflow the chip: keep them to ~32 characters ("LED Light Engine: every 2 years").
- sets.mjs can return an unchanged copy of the reference plate (hosp-fountain take 1). Eyeball every new angle.
- v2 (Samir): **the standoff is mandatory in every episode**, ~0:13, when the second tech arrives. Then Nole's LED
  intro, then maintenance. v1's E4 "pitches louder without turning round" read as Micky ignoring the rivalry: cut.
  The patient's "I'll wait for the other guy" was pointless: cut (a kid/customer aside has to move the story).
  Order now: open → manager → Micky (DING) pitch "...if they fit" → Nole (DING) → standoff → Canopus HUD → no
  mercury → demo/break → spill → upkeep → outbreak/heat → Light Engine → concede → order → install → drink. 72.1 s.
