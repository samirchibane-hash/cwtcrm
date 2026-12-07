# Case study — the 2 GPM RV galley film (`RvGalley`, Sept 2026)

The house reference for an installed-in-context product video. Source:
`social/src/compositions/RvGalley.tsx`, set in `social/src/three/Galley.tsx`.
Outputs: `out/c-uv200p-rv-galley-1080x1080.mp4`, `-1080x1920.mp4`, `-email.gif`
(`npm run render:rvgalley`, `:story`, `:gif`). Its sibling `PointOfUse.tsx` reuses the same
pieces across four settings (RV galley, gas-station ice machine, soda fountain, home sink).

## The brief it answered

C-UV200P (2 GPM) for RV & marine OEMs, dealers and installers. Show the real unit going into
a real-feeling galley and switching on — without a generative model ever drawing the product.
Focus is the **LED UV-C**; the RO in the set is unlabelled pre-treatment context, because UV
needs pre-treatment and that's how a real galley is plumbed.

## Spine (frames @30fps, timed to the voiceover)

| Beat | Frames | Frame shows | VO |
|---|---|---|---|
| hook | 110 | Copy first ("LED UV-C water disinfection, on demand.") + the unit on a slow quarter-turn, low-right under the headline | — music, the headline gets the floor |
| cold | 105 | Veo footage: family arriving at a lakeside campsite | "On the road, water sits in tanks and lines for days." |
| galley | 115 | 3D: wide establishing dolly on the cut-away galley, push past the RO to the empty slot | "So the last thing it meets before the tap… is light." |
| install | 120 | 3D, same shot: unit drops in on `ENTER`, tubing grows and connects | "The C-UV200P fits wherever the line runs." |
| treat | 128 | 3D, same shot: tap opens off-screen, LED snaps on in close-up, x-ray, water turns beam-cyan downstream | "No warm-up. No mercury. No lamp to replace." |
| pour | 100 | Footage: mother pours at the galley tap | "It's on the moment the tap is." |
| efficacy | 104 | The two efficacy cards | "Its performance has been validated by an independent lab." |
| dinner | 78 | Footage: family at dusk | — music |
| end | 140 | Lockup, SKU chip, CTA, the lit unit turning on a deep-blue card | "Canopus. Innovation in disinfection." |

Total 1000 f = 33.3 s.

## What made it work — reuse these decisions

1. **Copy hooks in frame 1.** Lifestyle footage only after the hook, never before.
2. **One scene, one camera across galley → install → treat.** Only the copy cuts. The
   continuity is the argument: one system, the viewer watches the unit go in and switch on.
3. **Scene state is a pure function of the frame** (`sceneState(g, fps)` → `drop`, `connect`,
   `ghost`, `lever`, `travel`, `glow`, `xray`, `treatedTo`, `stream`…). Every value is a
   `spring` or `ramp` of the frame — no wall clock, no accumulated state — so any frame
   renders identically alone or in sequence, and retiming a beat is editing one constant.
4. **Physical timing.** Flow at 0.5 in/frame (~15 in/s, a believable 1/4" line). LED on in
   3 frames, because "instant" is the claim. The stream at the faucet turns treated exactly
   when the treated front has travelled `ROUTE_LENGTH.toFaucet`.
5. **Events locked to words.** The slot appears on "light"; the LED snaps on under "No
   warm-up"; the pull-back reveals the running tap on "It's on the moment the tap is".
   Measure the VO with silence detection and key the beat constants to it.
6. **The camera stays inside the set's footprint** (x ≲ 13 in the galley) — past that the
   open door's hinge edge crosses the lens as a white slab.
7. **True scale.** A 28" galley, 10" sumps, a 3.6" unit. The camera makes it big.
8. **The set is generic and on-palette** — no RO, pump or faucet brand. Only the unit is real.
9. **Footage never shows the unit**, and two clips cast by Veo as different families are
   cut as separate vignettes with 3D between them, never back to back.
10. **VO argues, the frame specifies.** The voice never reads the headline. One ElevenLabs
    take ("Brian", US), cut by silence; pronounce Canopus "CAN-uh-pus" (script "Canna-pus").
    Music bed at 0.16 under the VO.

## The camera keys (pattern to copy)

```ts
const SCENE_CAM: CamKey[] = [
  {f: 0,         pos: [24, 25, 106], target: [0, 12.5, -2], shift: [0, 205]},          // establish
  {f: 34,        pos: [20, 22, 98],  target: [0, 12.5, -2], shift: [0, 205]},          // slow drift
  {f: I - 6,     pos: [11.5, 10.5, 34], target: [7, 8.6, -8.5], fov: 28, shift: [0, 150]}, // push to slot
  {f: I + 30,    pos: [13, 9.6, 14], target: [7.2, 8.1, -8.5], fov: 28, shift: [0, 140]},   // square up
  {f: T - 1,     pos: [12.4, 9.3, 12], target: [7.2, 8.1, -8.5], fov: 28, shift: [0, 140]}, // creep
  {f: SCENE_LEN, pos: [11.6, 9.7, 7.6], target: [7.5, 7.9, -8.4], fov: 28, shift: [0, 150]}, // close on LED
];
```

Establish wide → push to the subject → hold with a slow creep → close in on the payoff. Lens
shift keeps the subject below the copy block.

## Formats

- **Square 1080²** is the master (`Core`).
- **Story 1080×1920** embeds `Core` at top 420 in an `overflow: hidden` box with a bottom fade;
  lockup top 150, CTA bottom 330 (Instagram chrome); furniture fades for the end card, and
  the ground ramps to match the end card colour.
- **Email GIF**: a 1080 composition downscaled at render time — never CSS-scale a
  `ThreeCanvas`. `--every-nth-frame=32 --scale=0.2778` kept it under 1 MB with footage in.

## Making the next one (e.g. "the 2 GPM video for US Water", or a new setting)

- **Partner version of the film**: wrap the composition in `<LiveryProvider livery={…}>` —
  `Unit` already reads paint, sticker and (via `stickerUrl`) the per-model label from the
  livery. Swap the lockup/end card for the partner's mark and keep the frame free of Canopus
  branding. Copy and claims still need Samir's sign-off for a partner audience.
- **New setting**: a new set file in `src/three/` modelled on `Galley.tsx` (inches, axes
  documented at the top, `MARKS` for camera targets, routes built with `pipe()`), and a
  `sceneState` for its events. Appliances (ice machine, soda fountain) hold the unit
  *inside*: frost the housing with a blue outline so the lit unit reads as inside.
- Budget a still per beat and look at each before any video render.
