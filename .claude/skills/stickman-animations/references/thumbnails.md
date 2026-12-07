# Bulb Busters covers (thumbnails)

Every posted episode opens on ONE designed cover frame. TikTok and Reels use frame 0 as the cover,
GHL drops a separate thumbnail, and a published TikTok cover can't be changed. So the cover is
baked into the video file itself. That frame is the click: on the profile grid, on Explore and
in shares, it's the only thing people see before deciding.

Built in Remotion, not Figma (Samir 2026-12-06: "if there's another method to create better
thumbnails, go for it"). The cover uses the episode's own rigs, set plate and real CAD render,
so it matches the episode exactly. It's one `<Still>` per episode in `social/src/stickman/Cover.tsx`
with the shared parts (`CoverPlate`, `Burst`, `SeriesLockup`, `HookText`).

## The playbook (animation-series thumbnail craft)

1. **One frozen moment.** The episode's gag at its peak, before the payoff: the bulb mid-shatter,
   the soda going flat, the ice machine spitting. A cover is a question the video answers, so
   never show the resolution (no kid's sip, no installed unit glamour shot).
2. **Two characters, max.** Usually **Micky's horror vs. Nole's calm** on the same frame, the
   whole series in one glance. Faces big: a head ≥ ~300 px wide on the 1080 frame, still
   readable at 360 px. Push the expressions further than in the episode (eyes wide, mouth wide
   open, hands flung). Nole stays a bit taller than Micky, even here.
3. **≤ 4 words of hook text**, 2 lines, ~150 px, white with a thick ink outline, ONE word in
   brand orange. The text adds what the picture can't say ("GLASS BULBS / IN AN RV?!"). It never
   repeats the caption title and never names a product. Curiosity, not a claim, so no claims
   language on the cover at all.
4. **Same series lockup in the same spot every episode:** the ink "BULB BUSTERS" chip with the
   cracked-bulb icon + orange "EP. NN" chip, centred at y ≈ 262. Viewers learn to spot the
   series in the grid. No ghost-hunting logo, slogan or theme parody.
5. **Pop the cast off the set:** the set plate blurred and darkened with a vignette, a comic
   burst behind the gag (warm on Micky's side), and a cool cyan glow behind the Canopus unit.
   Warm vs. cool = rival vs. hero.
6. **The product is the real CAD render**, in Nole's closed hand (`hold`), same as the episode.
7. **Safe zones (1080×1920):** everything important inside the profile-grid crop, the centre
   1080×1440 (y 240–1680). Clear of the top nav (y < 230), the right action rail (x > 940) and the
   caption/UI band (y > 1560). Hook text in the top third, faces in the middle third.
8. **The 360 px squint test:** scale the PNG to 360 px wide and to the 3:4 grid crop. In 1.5 s
   you should get: who's freaking out, about what, and that it's a series. If not, simplify
   (fewer elements, bigger faces, fewer words).

## Steps (per episode)

1. Pick the frozen moment and the 2–4 hook words. Check that the hook isn't the caption title.
2. Add `CoverEpNN` in `Cover.tsx` (copy the last one: plate, burst, puppets with `still()`
   poses, the gag props, `SeriesLockup`, `HookText`) and register
   `<Still id="BulbBusters-Cover-EpNN">` in `Root.tsx`. Typecheck.
3. Render the still from the bundle on the drive:
   `remotion still <bundle> BulbBusters-Cover-EpNN out/stickman/covers/bulb-busters-epNN-cover.png`.
4. Run the squint test (360 px + 3:4 crop contact sheet) and fix.
5. Prepend it: `python3 scripts/stickman/cover-first-frame.py <episode.mp4> <cover.png> <out.mp4>`
   (1 cover frame, audio delayed 33 ms, ≤ 23 MB for GHL). Check frame 0 of the output.
6. Show Samir the cover with the video; he approves both before anything is queued.

## Log

- Ep. 01 (internal Ep03 "Road Rash", RV job), 2026-12-06: Nole left (winking, the 6 GPM up beside
  his head, unit cheated 1.15×), Micky right (hands to cheeks, `gasp` mouth, sweat + tremble
  `ShockMarks`), cracked bulb + mercury beads falling across his vest, warm burst behind him.
  Hook "GLASS BULBS / IN AN RV?!", "RV" orange. Four renders to get there:
  - Medium-shot scale (s ≈ 1.05) is far too big for a two-shot cover: heads 600 px, product lost.
    Use **s ≈ 0.8**, both on ONE floor (head-top ≈ 740), feet run into the UI band, which is fine.
  - The open talking mouth is a D-grin, so on a cover it reads "excited". Use `<Puppet gasp>` (horror O).
  - Hands flung sideways crossed Nole's face. Hands-to-cheeks (`a 165, e 12`) reads as horror instantly
    and keeps the arms in his own silhouette.
  - Nole holds the unit on the OUTER side (viewer-left hand when he's on the left), `a 18 e 140`,
    or the unit hides behind Micky / falls off the frame edge.
  - Text block and lockup sit at left 40 / right 140 (off-centre on purpose: clears the right rail),
    lockup top 330, hook top 448 at 134 px, so the 4:5 crop doesn't clip the lockup.
  - Remotion's bundled ffmpeg has no `setsar`; the cover script doesn't need it.

## Building it (2026-12-06)

- Week-2 covers all use the shared `TwoShot` in `social/src/stickman/Cover.tsx`: Nole calm on the left with the
  unit up, Micky's horror on the right, the gag object (cracked bulb + beads, the goat, ice) in the burst at
  `gag`. A new cover is about 8 lines: `set`, `unit`, `hook`, `hot` word, `over` for the gag props. Register it
  as `BulbBusters-Cover-EpNN` in Root.tsx.
- Hook text must stay on 2 lines: "MERCURY ON THE FARM?!" wrapped to 3 at size 134 and hit Nole's beanie. Use
  `size` 112–118 for long hooks ("Mercury in / a hospital?!").
