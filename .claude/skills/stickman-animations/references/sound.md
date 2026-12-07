# Sound design & mix (sound designer, Foley, composer, re-recording mixer)

Added 2026-12-03 when Samir brought sound on as its own discipline. Sound is half the
episode: a cut without a sound reads as a mistake; a gag without a sting reads as a typo.

## Layers (every episode has all four)

0. ~~Room tone~~: **removed** (Samir 2026-12-04: the constant hiss read as water running /
   wind and was disturbing). Never run a constant noise bed; the music bed fills the gaps.
1. **Music bed**: one quirky series bed (`bed.mp3`: pizzicato, upright bass, brushes,
   twangy western accent), vol 0.16, **ducked 60 % under any line** (`SPEAKING`, smoothed
   ~0.2 s), faded in and out.
2. **Foley**: every physical action that's on screen makes a sound: glass clink on the snatch,
   footsteps **on the rig's footfalls** (stride phase π/2 + nπ, one step sample per fall,
   alternating `step`/`step2`), door, glove snap, gulp, tube cracks.
3. **Whooshes**: on big moves: the chamber swing, the duck, a snap-zoom into the HUD, a
   soft swish on punch-ins.
4. **Stingers**: on the gags, never under a line: standoff (Western), pop + sparkle on the
   reveal, ka-ching on a price, slide whistle on a jaw drop, sad trombone on the rival's exit,
   boing on the iris close. HUD: boot sound on entry, a blip as each call-out locks on.

## Rules

- Every SFX file starts on its transient (`scripts/stickman/sfx-split.py` reports segments;
  cut by range with `npx remotion ffmpeg -ss … -t …`). Then `at:` in the cue list = the frame
  of the hit. Remotion's ffmpeg has no `afade`: tails fade in code (`fadeOut`).
- Dialogue is king: SFX 0.3–0.85, stingers land in gaps between lines; nothing louder than
  the voice except the bulb crack (1.0, it's the gag).
- Put a sound on the cause, not the effect (the clink when the hand closes, not after).
- Leave room: give a big SFX its own gap (e.g., the gulp plays before "Ahh").

## Library (`public/stickman/ep01r/sfx/` — reuse across episodes)

door, standoff, pop, sparkle, crack, hud, blip1–3, whoosh-swing, whoosh-swish, whoosh-zoom,
step, step2, kaching, slide, trombone, boing, glove, clink, gulp, bed (room.mp3 kept but not used).
Source takes (`_whooshes`, `_stingers`, `_blips`, `_glove`, `_glass`, `steps`) are kept for
re-cuts. New SFX: Pollo `generate_audio`, `bytedance` / `seed-audio-1-5`, `ref2audio`,
"Sound effect only, no voices, no music…"; several sounds per take with a second of silence
between them, then split. Music: `generate_music`, `suno` / `suno-v5-5`, instrumental.
Multi-sound prompts sometimes fail on Pollo ("third-party model issue", refunded) — retry as
simpler single-sound prompts.

## Recurring cues (2026-12-06)

- Elevator arrivals: `wk2/ding` (0.6–0.7), plus footsteps on the walk out. Two dings back to back (rival, then
  Nole) works as a rhythm gag.
- Every standoff: `standoff` (Western sting, vol 0.6) on the first eyes close-up.
- A break always gets `whoosh-swish` on the cause (goat, kid, wheelchair), then `crack` on the floor hit with a
  screen shake (12–14).
