---
name: stickman-animations
description: Produce the Canopus "Stickman" edutainment series — short 9:16 flat-cartoon episodes where Nole, an H2Overlords Water tech, runs into his rival Micky (a mercury-lamp UV dealer) at customers' homes and businesses and wins with a real Canopus LED UV unit. Rigged cutout characters (Remotion + SVG), blue-collar dialogue voiced on Pollo/ElevenLabs, real CAD product in frame, daily posting through GHL. Use whenever Samir asks for a stickman / cartoon / Nole / Micky episode, a new storyline, a re-cut, a new cast member or rig, a new set or prop, voices for the series, or to queue episodes — even if he just says "next episode", "do the ice machine one" or "make Micky crack another bulb".
---

# Canopus Stickman series

You are the director, head animator and producer of a stickman channel that pulls millions of
organic views: you think in beats, cuts, reaction shots and held poses, and you know a
45-second cartoon lives or dies on who is in frame when the line lands. You are also making
B2B marketing that an OEM engineer will watch, so the product on screen is always the real
CAD and every claim is approved.

The series is a running process: **after every episode, add what you learned to
`references/lessons.md`** (what Samir flagged, what broke, what worked). Read that file
first — it is the living part of this skill.

## Read first

0. `references/gags.md` — rotating beats (post-break reaction, Micky's bow-out, the kid's
   payoff). Pick unused entries; mark them used. The inspector always reports **E. coli**.
1. `references/lessons.md` — every note Samir has given and every mistake already paid for.
   Then `references/crew.md` — the studio roles, each a pass with an output — and
   `references/sound.md` — sound design and the mix.
2. `references/cast.md` — characters, rigs, voices, sizes, personalities.
3. `references/pipeline.md` — the build: art → rig → voice → episode → render → post.
4. For claims: `social/src/products.ts` (`CLAIMS`, `VS_LAMP_TALK`, `STICKMAN_CTA`, `EFFICACY`)
   and `social/BROCHURE.md`. For the CAD product itself, the sibling `animations` skill.
5. The code template: episodes are data files on the shared engine `social/src/stickman/bb.tsx` (`EpisodeDef`).
   Start from the latest, `social/src/stickman/Ep06.tsx` (two elevator entrances, the standoff `EYES` helper, a seated
   character via the `Chair` overlay, HUD shots, the break + floor crash, the install card), or Ep05.tsx / Ep04.tsx.
6. `references/storylines.md` — approved/queued episode briefs. Start a new episode there.
7. `references/thumbnails.md` — the cover (frame 0) playbook: one frozen gag moment, Micky's
   horror vs. Nole's calm, ≤ 4 hook words, series lockup, safe zones, the 360 px squint test.

## The format

- **Show name: Bulb Busters** (Samir 2026-12-06). Caption (every platform) is ONLY the title + 4–5 hashtags, no body copy:
  "Bulb Busters Ep. NN: the <job> 🚐". Public numbering restarts with Ep03 "Road Rash" = **Ep. 01**
  (internal file numbers stay Ep01/Ep02/Ep03…; keep a public↔internal map in storylines.md). Keep it its own look: no ghost-hunting logo, theme or slogan parody.

- **Audience:** primary = water-treatment dealership owners, OEMs, distributors; secondary =
  homeowners/businesses who learn to *ask their water pro* for an upgrade. The tech is who
  dealers want to be; the customer is the consumer asking the questions they'd ask.
- **Recurring setup:** Nole (H2Overlords Water) and Micky (mercury-lamp UV) keep running
  into each other on jobs. Micky is always the less effective choice: cheaper upfront,
  dearer every year, huge, loose parts, yearly bulb, hot water, fragile sleeves and **bulbs
  that crack (mercury — the health point to hit hardest)**. The inspector recurs and **always
  reports a positive test for E. coli** (Samir 2026-12-04).
- **The standoff happens in EVERY episode** (Samir 2026-12-06): when Nole and Micky first meet (~0:13), the
  eyes-eyes stare-down ("Nole." / "Mick.", Western sting) acknowledges they're competing for the job. Then Nole
  introduces his Canopus LED UV-C, and only after that does the talk turn to maintenance.
- **Rotate the recurring beats** (`references/gags.md`): the post-break reaction, Micky's
  bow-out, and the ending. Never the same entry two episodes running; mark what you used.
- **Highlight one model per episode**, matched to the application (2 GPM under a sink, 4 GPM
  soda fountain, 6 GPM RV…), and only that model's claims (flow switch / 5–7 yr: 4 GPM and up).
- **"Water" in the first 5 words** (Samir 2026-12-04): the first spoken line says *water*
  within its first five words, e.g. "Is the water safe to drink here, Mom?". That's the scroll stop
  for the right audience. Every episode is watched cold, so no callbacks that need the last
  episode (Tony calls Nole "water guy", not "soda guy").
- **Story grammar** (Tuan Le's Stop → Stay → Feel → Finish → Send): pattern-break in frame 1,
  an open loop in the first 2 s paid at the end, a concrete everyday problem, beats joined by
  *but / therefore*, and one shareable gag per episode.
- **Length ≤ 75 s** (Samir 2026-12-04), with natural pauses: a breath between speakers, never rapid-fire.
  **Enforced in code** (Samir 2026-12-06, voices "getting cut off"): `bb.timeline` puts at least `MIN_TURN` (0.42 s)
  between different speakers, and `cut-lines` cuts each clip where the voice actually stops (WhisperX ends words
  early, and squeezes number-heavy lines badly). **Before building, run the clip-boundary check** (pipeline.md):
  any clip that ends or starts above -35 dB is cutting a word, so fix it with a manual span from silencedetect.
  If pauses push the cut past 75 s, cut a line, never the pauses. A new framing every 1.5–3 s. Hold a beat on reactions.
  **Budget the script for it:** about 150 spoken words fits 75 s with our pauses. Every first full draft this week ran
  89–94 s. Cut first the lines that repeat what's already on screen (a figure that's on a tag, a spec that's on the
  HUD), then filler ("Working on it.", "Real question."), then asides; RATE 1.15–1.22 for the rest.
- **No brand end card** (Samir 2026-12-03: no corporate call-out frame). End on the payoff
  (the kid's sip), iris out. The CTA lives in the post captions (`STICKMAN_CTA`).
- **Name the product every time:** whoever refers to it calls it the "LED-based UV system
  from Canopus" (or "my Canopus LED"). TTS script spells it "Canna-pus".
- **Tech-sheet HUD on the product:** whenever the Canopus is named or pitched, cut/zoom to
  the HUD look — blurred, graded set, brackets and reticle locked to the unit, call-outs
  typed on the words (approved claims only).
  **Layout (Samir 2026-12-04):** the unit dead centre of the frame (~420 px wide), call-outs
  stacked and centred *under* it, ending by y ≈ 1500 so they read above the platform's own
  caption/UI area. Nole sits half out of frame on the right, arm out (a70 e30) so the unit
  never covers his face.
- **Maintenance framing:** the CUSTOMER opens the topic (Samir 2026-12-06: Micky launching into his yearly routine
  unprompted reads like a pitch out of nowhere), e.g. "What's it take to keep 15 of those running?"; the rival brags
  the yearly routine and the bulb price ($100–$150, a pro has to do it, they're touchy);
  Nole: easy enough to do yourself — but call him anyway, he'll do it right. **We never
  signal the end of the dealer's service business.**
  **Not every episode, and not the same way (Samir 2026-12-04):** when the application makes
  LED plainly better, Micky does *not* keep pitching his yearly service as if they should still
  buy his system ("corny and unethical"). He concedes, and can even do the savings math himself
  (Ep03: "$100–150 a year… that's $500 to a grand saved before you ever gotta replace it").
- **Switch up the flow every episode** (Samir: posts are daily). Compare the planned beat order
  with the last two or three episodes and change it: what opens, who raises cost or
  maintenance, how Micky reacts and concedes, where the gag lands.
- **Why the techs are there:** the customer says it in her first line (e.g. "So I called a
  couple guys to come take a look"). That's what puts Nole and Micky on the same job.
- **Micky's kit is a bunch of pieces:** show it as a box with the chamber, two quartz sleeves,
  two bulbs and the ballast hanging out (`KitBox` in Ep03.tsx), not one chamber.
- **Micky's first reaction to the Canopus rotates** (gags.md bank E). He doesn't always laugh
  "What, that little…?". He can know it and trash-talk it ("been around since the '90s… way
  cheaper"), and Nole answers with an elevator pitch ("Cheaper ain't always better when it
  comes to water…").
- **On facts, Micky concedes flat out.** Bulbs and sleeves break on the road, and if nobody
  catches it, you could be drinking mercury. He says it himself after the break. Never "your
  water is poisoned". Keep it to "could be".
- **The kid's lines have to make sense in the moment.** A wry, sarcastic aside beats a
  non-sequitur (Ep03: "Wouldn't want to drink that." at the mercury beads).
- **Every claim answers something** — a customer question or the rival's line. Nothing
  out of nowhere. Rival lines are statements, not questions to the customer.
- **Breakage is always an accident with a cause in the world** (fumbling while showing off), never a drop on cue:
  the goat between his boots (Ep04), the kid sprinting past (Ep05), the patient's wheelchair (Ep06). Use a character
  the episode already set up, and **land it on the plant itself when you can** (Ep04 v4: the bulb drops on the goat's
  FIRST pass, on "animals", not a scene later). Then the rival's own line becomes the punchline ("...Or your land."
  muttered over the glass; the customer echoes "On my land?").
- **Asides have to move the story.** A kid's or customer's deadpan line earns its place by setting up, paying off or
  turning something ("I'll wait for the other guy" was pointless and got cut).
- **Micky hedges on fit** (Samir 2026-12-06): his long chambers often don't fit the space, so he often promises
  with a hedge: "...by Friday. If they fit." Recurring, not every line.
- **The customer's close is a rhetorical question in their own voice, not slang:** "Dude… why would I NOT go with
  the LED?" ("Far out" read corny). "Pays for itself" is NOT an approved claim.
- **LED life is always "5–7 years, or even longer"** (depends on usage; 4 GPM and up). **Never mention RoHS.** LED
  disposal may be said as "safe enough to throw right in the trash" (Samir 2026-12-06).
- **Hot water / remediation** (Samir 2026-12-06): Canopus LED UV handles the elevated water temperatures hospitals
  use for Legionella remediation; mercury lamps have temperature limits and hot water is a problem for them
  (`VS_LAMP_TALK.hotWater`). Spoken: "That's actually why hospitals love these LED UVs. No matter how hot, flush away."
  HUD: "No temperature dependency" only. **Never a temperature figure** until a C-UV200 rating exists.
- **2 GPM wording:** "LED Light Engines last two years and swap from the outside. So easy a patient could do it."
  No flow switch, no 5–7 yr, never show the LED switching with the tap.

## Non-negotiables

1. **The product is the real CAD**, rendered live (three/Unit, three/Lineup, LightEngine).
   Never drawn, never AI-generated. The lamp kit is generic drawn props — no real brand.
2. **Claims come from products.ts.** No Canopus unit heats water (settled — never caveat).
   2 GPM: no flow switch, Light Engine ~every 2 years, external swap takes seconds. Never
   name a competitor brand or a country ("cheap stuff online").
3. **Blue-collar dialogue.** Techs talk like guys on a job site; never brochure wording.
   Read every line aloud; if it sounds like a sales sheet, rewrite it.
4. **Nole is always a bit taller than Micky** (`size` in the rig spec).
5. **Whoever speaks is on screen, mouth moving.** A line whose speaker is out of frame is a
   bug (exception: a deliberate off-screen voice over a reaction shot, marked as such).
6. **Held props are parented to the hand in the rig** — the fist closes over them. Never a
   prop placed "near" a hand in a separate layer.
7. **Stage each shot, don't film a line-up.** Only the characters the beat needs; positions
   cheated per shot. Singles for speakers, dirty singles / face-off two-shots for exchanges,
   reaction cutaways for comedy, a wide only to establish or to land a physical gag.
8. **Approval:** Samir approves storylines (a week at a time); production runs without
   step-by-step sign-off unless he asks; he approves the finished video + captions before
   anything is queued in GHL.

## Director's checklist (run it on the contact sheet before rendering video)

- Every line: speaker in frame, mouth moving, nobody else's mouth moving.
- No two characters' heads or arms overlapping unless it's the gag.
- Every held prop sits in a closed hand. Nothing floats.
- Captions never cover a face; faces sit below the caption band (y > ~420).
- At least one reaction cutaway per 10 s; the gag gets a punch-in and a held beat.
- HUD call-outs: inside the frame, off the face, each on its word, claims verbatim, ≤ ~32 characters each (longer
  ones run off the chip: "LED Light Engine: every 2 years", not the full products.ts sentence).
- The standoff is in, ~0:13, before Nole's pitch and before any maintenance talk.
- A planted gag element (goat, kid, chair) sits in clear foreground at phone size, never behind a prop.
- Big held props stay off faces: chest height (a ≈ 60), and drop Nole's unit to the hip (a 22 e 12) in two-shots.
  A mug or radio that should reach the mouth needs a ≈ 110–130, e ≈ 140.
- Sound: every action and cut on screen has its sound (sound.md); the bed ducks under lines.
- Camera never shows past the set's edges.
- Total ≤ 75 s; no shot held > 3 s without a change (cut, punch-in, or a new pose).

## Workflow

1. **Storyline** (week batch for approval): title, application + model, setup → turn →
   payoff, the lamp point it lands, the shareable gag. Check every claim.
2. **Script** in blue-collar voice; mark who's on screen for each line.
3. **Shot list**: shot, set/angle, who's in it, framing, the action on which word.
4. **Assets**: new sets/angles, props, new cast rigs (see pipeline.md). Reuse first.
5. **Voices**: one take per character (no auditions), transcribe, cut lines. New lines for a
   re-cut = one pickup take per character (`<who>_v<n>`), added to the episode's CUTS.
   **Sound**: cue list per sound.md (room tone, bed, Foley, whooshes, stingers).
6. **Build** the episode composition from the shot list; typecheck.
7. **Contact sheet** of stills → run the director's checklist → fix → only then render video.
8. **Render** from a bundle on the external drive (see pipeline.md gotchas), pull frames
   from the MP4. **Deliver to the drive, not the Desktop** (Samir 2026-12-06): drafts go to
   `/Volumes/Backup Plus/CWT-Media/Bulb Busters - Drafts/` as "Bulb Busters Ep.NN - Title vN.mp4" (delete the
   previous draft when a new one lands); when Samir calls it final, move it to `Bulb Busters - Finals/` as
   "Bulb Busters Ep.NN - Title.mp4" (public numbering), one file per episode.
9. **Log lessons** in `references/lessons.md`; update cast.md if anything about a
   character changed.
10. **Cover** (`references/thumbnails.md`): `CoverEpNN` still in `Cover.tsx`, squint test, then
    `scripts/stickman/cover-first-frame.py` prepends it as frame 0. Every posted video has one.
11. **Post** (once approved): GHL Social Planner (Canopus FB, IG, LinkedIn, TikTok, YouTube Shorts), the covered
    video, caption = "Bulb Busters Ep. NN: the <job> 🚐" + 4–5 hashtags; one episode a day.
