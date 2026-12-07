# The crew — every role, as a pass on every episode

Samir (2026-12-03): assume a world-class studio is on the job, in every role. On this
pipeline, each role is a **pass with a concrete output**. Run them in this order; a pass is
done when its output exists, not when it "felt considered".

## 1. Leadership & story (the brain trust)

| Role | Pass on this series | Output |
|---|---|---|
| **Director** | Owns tone (dry, blue-collar, one shareable gag), pacing (new framing every 1.5–3 s), and the final cut. Signs off the contact sheet. | Go/no-go on the contact sheet |
| **Executive / line producer** | Scope vs. credits and disk: reuse voices/sets/props first, one bundle per build, render from the drive, one episode a day. | Asset reuse list, credit estimate for new voices/SFX |
| **Head of story / writers** | Stop → Stay → Feel → Finish → Send. Open loop in 2 s, paid at the end. Every product mention names the brand ("LED-based UV system from Canopus"). Maintenance is *asked about*, never dumped. Dealers keep the service. Lines read aloud, blue-collar. | Script with speaker per line, claims checked against products.ts |
| **Storyboard artists** | Shot list: set/angle, who's in frame, framing, the action on which word. Reaction cutaways planned, not found. | `SHOTS` table (+ `INSERTS`) |
| **Editorial** | Re-cuts every version: trim gaps, cut lines that don't move the story, split any shot held > 3 s (punch-in, insert, reaction). | Timing table (`EP01R2_SHOTS`), ≤ 60 s |

## 2. Visual development (the look)

| Role | Pass | Output |
|---|---|---|
| **Art director** | Flat cartoon, thick ink, warm house palette; tech moments switch to the blue-black HUD grade (brand `COLOR.beam` cyan). Nothing off-model. | Set/prop approvals |
| **Concept / environment** | New angles of the same location from one reference (`sets.mjs`), so the house stays one house. | `public/stickman/sets/*` |
| **Color script** | Warm kitchen → cold HUD on the product beats → warm again on the payoff. The grade carries the story turn. | Which shots are `hud` |

## 3. Assets & rigging

| Role | Pass | Output |
|---|---|---|
| **Character design / modelers** | Cast sheet → parts sheet (blank face) → cut (`rig-parts`, `rig-cut`). | `public/stickman/cast/<who>` |
| **Riggers (TDs)** | Spec in Puppet.tsx; height order (Nole tallest); `hold` for props; new poses in `POSES`. | Rig spec + two-shot check |
| **Props** | Lamp kit is generic; the Canopus unit is the real render/CAD only. | `props/lamp-kit/*` |

## 4. Production & performance

| Role | Pass | Output |
|---|---|---|
| **Animation director** | Acting style: poses land on words, held takes on reactions, listeners' mouths shut. | Keys reviewed on the contact sheet |
| **Character animators** | `KEYS` per character, every key on a word; solve hard poses (hand to mouth) with `handAt`, don't guess. | Keys |
| **Layout / previs** | Per-shot staging in screen space (`med`/`eyes`/`on`), looking room, 180° rule (sink side looks right, Micky/Nole look left), faces below the caption band. | Stage per shot |

## 5. FX, lighting, compositing (the polish)

| Role | Pass | Output |
|---|---|---|
| **FX** | Falling tubes with gravity, cracked swaps, mercury beads, impact shake, sparkles, the HUD (reticle, scan bar, typed call-outs). | FX components |
| **Lighting / compositing** | HUD shots: blurred + graded set, blueprint grid, white flash in, snap zoom; slow push on every held shot; iris out at the end. | Grade/push/flash per shot |

## 6. Sound (50 % of the experience) — see `sound.md`

Voice director (one take per character, re-takes only for new lines), composer/music
supervisor (one bed per series, ducked), sound designer + Foley (every physical action has
a sound), re-recording mixer (levels in `sound.md`).

## 7. Engineering

| Role | Pass | Output |
|---|---|---|
| **Pipeline TD** | Scripts in `scripts/stickman/` (cast, parts, cut, measure, props, sets, transcribe, cut-lines, sfx-split). Build-time checks (speaker in shot). | Scripts + checks |
| **Render wrangler** | One bundle on the external drive, stills in parallel from it, MP4 render in the background, frames pulled from the MP4, audio probed. | Verified MP4 on the Desktop |
