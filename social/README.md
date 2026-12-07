# Canopus social assets

Animated posts for Canopus Water Technologies — feed, Stories/Reels and email GIFs —
rendered in code so a claim, a colour or a model name can never drift from what Canopus
actually sells.

Stack: [Remotion](https://remotion.dev) (React → video) + React 18 + TypeScript,
**Figma** for layout and brand assets, **Pollo AI** for live-action b-roll.

**Read [BROCHURE.md](BROCHURE.md) first**. The official brochure is the reference point
for copy, angles and markets. **Then [REFERENCE.md](REFERENCE.md)** — what the ~30 published Canopus posts
actually look like, where the palette comes from, and the three layouts they ship.

## Run it

```bash
npm install                       # once
npm run studio                    # visual editor + scrubbable timeline
npm run render:mercuryfree        # 1080×1080 MP4 — feed (IG/FB/LinkedIn)
npm run render:mercuryfree:story  # 1080×1920 MP4 — Stories / Reels
npm run render:mercuryfree:gif    # 600×600 GIF   — outreach email
npm run still:mercuryfree         # 1080×1080 PNG — static post
```

Output lands in `out/` (gitignored — renders are regenerable).

## Layout of the project

| File | What it owns |
|---|---|
| `src/brand.ts` | Colours, gradients, radii, type scale, layout constants, sampled from the Figma brand kit. **The only place a colour may be defined.** |
| `src/fonts.ts` | Inter, loaded through `@remotion/google-fonts`. |
| `src/motion.ts` | The motion language: `ENTER`/`POP`/`GLIDE` springs, `rise()`, `glideIn()`, `ramp()`, `tailOut()`. Never hand-tune a spring in a composition — add a preset here. |
| `src/products.ts` | Approved claims, model names, audiences, CTA. Copy comes from here, not from your head. |
| `src/clips.ts` | Registry of Pollo b-roll and whether each file is on disk. |
| `src/ui/` | `Canvas`, `Stage`, `Lockup`, `Pill`, `Text`, and the schematics (`FlowChannel`, `LampVsLed`, `LifeBar`, `TempHold`). |
| `src/compositions/` | One file per campaign, exporting `Core` + `Square`/`Story`/`Email`. |
| `src/Root.tsx` | Registers every deliverable and its dimensions/duration. |
| `scripts/pollo-clips.mjs` | Generates and downloads b-roll; budget-guarded. |

## Campaigns

| Composition | Story | Formats |
|---|---|---|
| `Applications.tsx` | **C-UV200P — one 2 GPM module, three applications**: ice machines → RVs → emergency units, then the efficacy cards. Live Pollo footage. | Square / Story / Email |
| `MercuryFree.tsx` | "The UV-C lamp you never replace" — mercury-free → no lamp replacements → temperature untouched | Square / Story / Email |
| `PointOfUse.tsx` | **C-UV200P — one 2 GPM module, four points of use**: RV galley (family) → gas-station ice machine (middle-aged) → fast-food soda fountain (kids) → home kitchen sink (mother). Applications intro verbatim; each beat opens on copy, with a media window that runs a 3D cut-away of the installed unit (CAD) then crossfades to lifestyle footage. Beats without a clip hold their 3D. | Square / Story / Email |
| `RvGalley.tsx` | **C-UV200P under an RV galley sink.** Applications intro copy and spine, with the footage replaced by one continuous 3D shot from the CAD: hero turntable → galley → unit drops in and connects → tap opens, LED switches on, treated water reaches the faucet → efficacy → end card. The RO in the set is unlabelled pre-treatment context — the story is the LED UV-C. | Square / Story / Email |

`MercuryFree` was built to prove the pipeline end to end before the Figma file was
scanned, then re-skinned onto the real palette, lockup and model names. It is a working
reference for the mechanics — beats, mirroring, the three formats — not an example of a
layout Canopus has ever published. See REFERENCE.md for those.

`RvGalley` cold 105 · hook 110 · galley 115 · install 120 · treat 128 · pour 100 ·
efficacy 96 · dinner 78 · end 140 = **992 frames = 33.1s** (Veo lifestyle footage bookends the 3D), timed to `audio/vo-rv-galley.mp3`.

Spines: `Applications` hook 90 · ice 84 · rv 84 · emergency 84 · efficacy 84 · end 72 =
**498 frames @30fps = 16.6s**. `MercuryFree` hook 96 · mercury 84 · life 84 · temperature
78 · end 78 = **420 frames = 14s**.

## The three rules that decide what a frame may contain

**1. Never let a generative model draw the product.**
Pollo will happily render a "UV-C reactor". It will be invented hardware, and an OEM
engineer is exactly the audience that spots it. Everything Canopus-specific in a frame is
a real photo / Figma export, one of the code-drawn schematics in `src/ui/` — which are
deliberately *diagrams*, not renders — or **a render of the manufacturer's CAD** (see
"3D" below). Pollo is for context only: water, glassware, production lines, hands, rooms.

**2. Nothing from the CRM ever appears in a social asset.**
`src/data/productModels.ts` holds confidential per-account tier pricing and the database
holds real prospect and customer names. Model names are fine. Prices, company names,
logos of other companies, order volumes and pipeline numbers are not.

**3. Claims come from the approved outreach copy.**
`src/products.ts` mirrors `scripts/templates/uvc-intro.md` and `uvc-wqa-intro.md` — lines
that have been in front of OEM buyers for months. A new claim needs Samir's sign-off
before it goes in a frame, and a number needs a source. "Unchanged" is a claim;
"0.2 °C rise" is a measurement nobody took.

## Structure: one claim per beat

Each act is a poster: an audience pill, one headline, one supporting line, one schematic.
Consecutive acts mirror (text left → text right) so beat two reads as a new thought
instead of a stall. Every frame names its audience, because one ad speaks to OEM
engineers and to cooler brands only if each frame says which.

### The layout template (1080 canvas)

Start from this rather than re-deriving it. Numbers are canvas px.

**Hook**
| Element | Position |
|---|---|
| Lockup | top 84, left 90, size 80 |
| Eyebrow | top 252, left 90 — "For {audience}" |
| Headline | +26 below eyebrow, 82px/1.02, max 900 wide |
| Sub | +30 below headline, 30px muted, max 720 wide |
| Hero schematic | top 700, left 80, width 920 — bleeds toward the bottom edge |

**Act, text left** (mirror it by swapping `left: 90` for `right: 90` + `textAlign: right`)
| Element | Position |
|---|---|
| Pill | top 92, left 90 |
| Headline | top 196, width 880 |
| Sub | +26 below headline, width ≤ 760 |
| Schematic | `<Stage top={396}>` — centres itself in what's left of the frame |

**End card** — centred column: lockup 112 · model chips (`2 / 6 / 10 GPM`) · the lifetime
line · CTA in brand orange. A UV glow rises behind it.

**Story (1080×1920)** — lockup top 150; the 1080 square `Core` at top 420 inside an
`overflow: hidden` box with a `bottomFade` mask; CTA at bottom 330. Those offsets keep the
content clear of Instagram's own chrome (~250 top, ~330 bottom).

**Email (600×600)** — `Core` scaled 0.5556 from 1080-space, starting 34 frames in so
frame 1 already carries the message (Outlook shows the first frame only).

## Colour roles

The brand kit gives four swatches and no guidance, so these roles are read off the
published posts:

- **Blue `#1C6698`** — structure: headlines, deep panels, the product, the logo.
- **Orange `#F59422`** — a small percentage of any frame, and always "look here": model
  chips, sub-heads, the one CTA or spec band. Never body copy, never a large light area.
- **Ice `#E4F3FC` / white** — the ground. Canopus creative is light; a dark ad does not
  read as theirs. The exception is the end card, which flips to the deep blue.
- **Beam `#7FD8F5`** (derived) — emitted UV-C, matched to how their own product
  photography shows it. Not violet: nothing in their published work is violet.

## Figma

Figma is where layouts and brand assets are decided; Remotion is where they are animated.
The Figma MCP is connected (team *eComm Incubator*, pro). It has **no "list my files"
call** — every read tool needs a file key — so keep the file key to hand:

**Canopus Tech — `wAvblWoZXYv46V3gDoLLOz`**, page *Banners* = node `2:1995`,
Brand Kit = `332:20`.

`get_metadata` on the Banners page returns ~325k characters and will blow the context
window — it gets written to a file instead. Query that file with `jq`/python rather than
reading it.

Typical loop:

1. `get_design_context` / `get_variable_defs` on the frame → reconcile against `brand.ts`.
2. `download_assets` → `public/brand/` for the lockup, product photography, cutouts.
3. Build the beat in Remotion; `remotion still` it.
4. `get_screenshot` of the Figma frame and compare against the still before rendering video.

If no Canopus file exists yet, `create_new_file` and build the brand board there
(1080×1080 and 1080×1920 frames using the template above), so layout changes can happen in
Figma and come back here as numbers.

Brand assets pulled so far are listed at the bottom of REFERENCE.md: the real lockup
(plus a derived white knock-out) and transparent cutouts of all four photographed models.
Still missing and worth asking for: application photography, the WQA/IUVA/Made-in-USA
badge lockups, C-UV200F and C-UV200+ cutouts, and the **Aeonik** font files — the brand
kit specifies Aeonik, which is a commercial licence, so the pipeline currently renders in
Figtree as a stand-in (see `src/fonts.ts` for the one-file swap).

## Voiceover & music

Both come through the Pollo MCP. **Voiceover:** `elevenlabs / eleven-v3`, voice `JBFqnCBsd6RMkjVDRZzb`
("George"; Pollo's voice list doesn't include any ElevenLabs IDs). Record the whole script as one take
(10 credits) rather than one take per line (10 each), then cut it by silence
(`npx remotion ffmpeg -i vo.mp3 -af silencedetect=noise=-35dB:d=0.25 -f null -`) and place each line
with `<Audio trimBefore trimAfter>`. Spell initialisms for the TTS ("L-E-D U-V-C", "R-Vs"). **Music:**
`suno / suno-v5-5`, instrumental, 18 credits for two takes. Use it as a bed at roughly 0.16 volume under the VO.
Files live in `public/audio/`. The GIF render drops audio.

## Pollo AI

Connected through the **Pollo MCP** on Samir's account (Lite plan). Verified 2026-09-21
with `pollo_estimate_generation_cost`, 4s / 720p / 16:9:

| Model | Credits | Use |
|---|---|---|
| `pollo-v2-5` | 4 | default for b-roll |
| `sora-2` | 30 | only when a clip has visible people doing something specific |
| `seedance-2-0-fast` | 64 (25 promo) | not worth it here |
| `nano-banana` (image) | 4 | stills |

Balance that day: **274 credits** — about 9 Sora clips, or 68 on v2.5. Always call
`pollo_estimate_generation_cost` before generating, because prices move.

`npm run clips:mercuryfree` is the API-key path (`POLLO_API_KEY` in `social/.env` or
`CWT/.env`, both gitignored). **API credits are a separate bucket from the MCP/web-app
credits.** `--dry-run` spends nothing and prints the payloads. The script generates one
clip at a time, never regenerates a file already on disk, and stops when the balance
wouldn't cover the next one. Pollo outputs expire upstream after 14 days, so it downloads
on success. Prompts live in the script with the guardrails that shaped them.

After downloading a clip, flip its `ready` flag in `src/clips.ts` — compositions branch on
it, so the ad still renders on a machine that has never spent a credit.

## Pollo API (the credits live here now)

Samir's paid credits are in the **API** bucket (`Pollo_API_KEY` in `CWT/.env`), not the
web-app/MCP bucket — the MCP showed 4 credits while the API held 1,334. Notes from 2026-09-29:

- Base `https://pollo.ai/api/platform`, header `x-api-key`. Status is
  `GET /v1/generation/{taskId}/status` (not `/v1/task/…`).
- Veo 3.1 **Lite is not API-enabled**; **Veo 3.1 Fast** is: `POST /v1/generation/google/veo-3-1-fast/video`,
  `{input: {prompt, duration: 4, resolution: '720p', aspectRatio: '16:9', generateAudio: false}}` = 7 credits.
- ElevenLabs works though it's undocumented: `POST /v1/generation/elevenlabs/eleven-v3/text2speech`,
  `{input: {prompt, voiceId}}` = 10 credits.
- **Log every taskId to disk before polling.** A crashed poller lost two IDs once and the
  clips had to be paid for twice.

## 3D (CAD-driven)

`RvGalley` renders the real unit from its STEP file with `@remotion/three` (React Three
Fiber). Every frame is deterministic: `ThreeCanvas` advances the scene once per video
frame, and nothing reads the wall clock.

| File | What it owns |
|---|---|
| `scripts/step-to-glb.mjs` | STEP → GLB via OpenCascade (WASM, no CAD app needed). One named mesh per solid (`part#0…`), units = inches. `npm run model:c-uv200p` rebuilds `public/models/c-uv200p.glb` from `~/Downloads/C-UV200p-CPS-0407 (1).STEP`. |
| `src/three/Unit.tsx` | The unit: part → finish map, the front label, the x-ray and the LED light cone. Geometry is never edited, only finished. |
| `src/three/Galley.tsx` | The set (RV galley cabinet, generic 3-stage tankless RO, 12 V pump, sink, faucets) and the tubing routes. `variant="kitchen"` drops the pump and latch for a home sink base. Real-world inches, the unit at true scale. |
| `src/three/Commercial.tsx` | Gas-station ice machine and fast-food soda fountain sets. The unit goes **inside** these appliances (under the sink only for RV/residential): the housing frosts over with a blue outline so the lit unit reads as inside, with no other internals modelled. |
| `src/three/Flow.tsx` | Tubing that grows, fills and carries particles that turn beam-cyan once treated. |
| `src/three/CameraRig.tsx` | Keyframed camera: position, target, FOV and a lens shift that frames the subject under the copy. |
| `src/three/Studio.tsx` | Lighting and an in-scene Lightformer environment (no HDRI download). |
| `src/compositions/UnitTurntable.tsx` | `Dev-UnitTurntable` — one revolution, LED on at ½, x-ray at ¾. Check it after re-converting or re-finishing. |

**The rest of the line** (`src/three/Lineup.tsx`, `src/compositions/Lineup.tsx`): the 4, 6,
10 and 20 GPM from CAD, finished to match the 2 GPM — same product blue, same Canopus
sticker. `npm run models:lineup` re-converts the STEPs from `~/Downloads`, and
`npm run render:lineup` writes a hero PNG and a turntable MP4 per model plus a true-scale
lineup still to `out/lineup/`. Finishes come from, in order: per-model overrides, the model's
cover part list (6 and 20 GPM carry no colour), the CAD's own colour tags (4 and 10 GPM tag
their covers blue), part-number conventions (ATS = heatsink, PI = push-in fitting,
PF11M…BL = black thumb knob), then stainless — pipe connectors included (silver, like the
base they bolt to). The 4 and 10 GPM exports face −X and are turned. The Canopus sticker
fills the blank label plate (CPS-0452) on the sloped top cover of the 4/6/10 GPM; the 20 GPM
has no plate, so a plate-sized sticker is centred in the same spot on its upper front panel.
**Private-label liveries** (`src/three/Livery.tsx`): the same CAD re-skinned for a partner —
paint, label, studio, thumb-screw finish and frame mark. `Parker-*` (gold, logo on the
plate) and `USWater-*` (black, full-width PulsarLED label per model, `out/uswater/`). The
recipe, the per-model label sizes and the label-extraction scripts are in the `animations`
skill (`.claude/skills/animations/`). Scene content that loads textures goes inside
`<Loaded>`, or a still can capture the canvas before the assets arrive.
Don't use drei `<Html>` in a one-frame still — it positions on a later tick and can be
captured unplaced; project labels through the camera yourself (see `LineupAll`).

**Orientation as installed**: vertical, white chamber at the bottom, LED head on top (the
CAD's own +Y). Ports are 1/4" push-in on the ±X sides; inlet −X, outlet +X.

**The inside of the chamber is not modelled.** The STEP is a customer outline with no
internals, so the x-ray shows light and water dots, never invented parts.

Product finishes live in `brand.ts` under `MATERIAL`, sampled from the product photo;
set pieces use the brand palette only.

## Gotchas that have cost renders

- **Every `@remotion/*` package must be on the same version.** Installing
  `@remotion/three` let npm float the rest to a newer patch, and every still failed with
  "Rendered 0/1". `npx remotion versions` tells you.
- **Never CSS-scale a `ThreeCanvas`.** It sizes its canvas from the on-screen (already
  scaled) box, so the 600px Email shrank the 3D twice into the top-left third. The
  RvGalley Email is a 1080 composition downscaled at render time (`--scale=0.2778`, every 27th frame → a
  300px GIF under 1MB with the footage beats in).
- **Keep close-up cameras inside the cabinet's footprint** (x ≲ 13 in the galley). Past
  that, the open door's hinge edge crosses the lens as a white slab.
- **Chrome renders black in a studio with nothing to reflect.** Satin (metalness ≈ 0.5)
  reads as steel; 0.85 read as a black bracket.
- **Stills can pass while the MP4 is broken.** A still renders one fresh frame; a video
  renders frames in sequence in the same tab, so state carries over. Flipping a live
  material's `transparent` didn't take mid-sequence — the ice-machine housing kept writing
  depth and erased the unit's blue head in the MP4 only. Materials that fade are created
  `transparent` from the start (opacity 1 when solid), or set `needsUpdate` when the flag
  changes. Always check a frame from the encoded file, and for any fade, render a range that
  starts BEFORE the fade (`--frames=A-B`).
- **Opaque particles inside a translucent tube get washed grey** — opaque meshes draw
  first. The flow dots are `transparent` so they sort after the tube wall.

- **A schematic centred by its top edge leaves a hole in the frame.** SVGs carry internal
  padding, so `position: absolute; top: N` puts the artwork wherever the padding decides.
  Use `<Stage>`, and crop the `viewBox` to the artwork (`LampVsLed` does both).
- **A wide strip does not fill a square.** `LampVsLed` started side-by-side and left the
  bottom third of the frame empty; stacked top-to-bottom it both fills the frame and reads
  as "this replaces that".
- **`AbsoluteFill` inside a scaled box needs that box to be `position: relative`.**
  Without it the Email variant's background resolved against the 600px wrapper and covered
  only the top 55% of the frame — a visible seam straight across the GIF.
- **A gradient ground blows the GIF budget.** 256 colours mostly spent on dither:
  2.2MB → 806KB by rendering Email on flat ink with `--every-nth-frame=6 --scale=0.65`.
  Keep email GIFs under ~1MB.
- **Live footage blows it again, much harder.** The same settings that hold a schematic ad
  at 806KB put the footage ad at 2.3MB. An ad carrying video needs
  `--every-nth-frame=15 --scale=0.55` (819KB). Per-campaign GIF settings, not one rule.
- **ENTER and GLIDE are too slow for a short beat.** They settle in 25–40 frames, so in an
  84-frame beat the frame reads washed out for the first half-second, three times in a row.
  Use `SNAP` (~12 frames) for anything shorter than a hook.
- **A Story whose end card is full-bleed colour needs its own ground to match.** The
  embedded `Core` is clipped to a 1080 box, so a deep-blue end card otherwise reads as a
  blue band floating in a light frame with a hard seam across it. Both Stories ramp
  `endGround` in at `OFFSET.end`.
- **`rise()` writes its own `transform` AND its own `opacity`.** A `scale()` beside it is
  silently clobbered — put the scale on an inner element. A second `opacity` has to be
  multiplied into `rise()`'s, not set after it; `tsc` flags that one as TS2783.
- **Story furniture has to step aside for the end card.** The persistent lockup and CTA
  sit on top of an end card that carries its own, so the last three seconds showed the CTA
  twice. `Story` fades the furniture out across `OFFSET.end`.
- **Embedded `Core` needs `embedded`**, which drops both the background and the vignette.
  Leaving the vignette in stacks two of them and darkens the corners twice.
- **Negative `Sequence from`** is how the email GIF skips its own intro.
- Extract a frame from the *encoded* file before calling a render done —
  `npx remotion ffmpeg -ss <seconds> -i out/x.mp4 -vframes 1 frame.png`. (Use `-ss`; a
  `select=eq(n\,150)` filter fights zsh quoting.)

## Review checklist

1. Every claim traceable to `src/products.ts`.
2. No CRM pricing, company names or pipeline data anywhere in frame.
3. No AI-generated Canopus hardware.
4. Each act names its audience.
5. Text inside the safe areas in the Story; nothing important in the bottom 330px.
6. Email GIF under 1MB, frame 1 readable on its own.
7. You looked at a still of every beat, and at a frame from the encoded file.

## Repo notes

`social/` lives inside the CRM repo but has its own toolchain: its own `package.json`,
`node_modules/` and `tsconfig.json`. `eslint.config.js` ignores it, and the app's vitest
only collects `src/**`, so `npm run lint` and `npm test` at the repo root are unaffected.

`vercel.json` deliberately has **no** `ignoreCommand`: a social-only commit will trigger a
CRM rebuild. That wastes a build minute, which is cheaper than an ignore rule that one day
skips a real deploy.
