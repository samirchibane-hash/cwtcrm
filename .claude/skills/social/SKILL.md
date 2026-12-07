---
name: social
description: Build Canopus Water Technologies social media animations and posts — Instagram/LinkedIn feed video, Stories/Reels, static posts and email GIFs — designed in Figma, rendered in code with Remotion, with live-action b-roll from Pollo AI. Use when asked for a social post, reel, promo video, ad, animation, marketing clip, banner or GIF for Canopus.
---

# Canopus social animations

The pipeline lives at `social/` in this repo. Read these before building, in order:

1. **`social/BROCHURE.md`** is **the reference point for every Canopus campaign**, as
   Samir decided on 2026-09-29. It covers the official brochure (`social/reference/canopus-brochure-v11.pdf`,
   page renders in `social/reference/brochure-pages/`): company voice, feature language,
   markets, and the LED-vs-lamp comparison. Its precedence table matters. The brochure
   shows the older C-UV100 hardware, so model names, specs and photos still come from
   `products.ts`.
2. **`social/REFERENCE.md`** shows what the ~30 published posts look like and the palette they
   come from. Use it for visual congruence.
3. **`social/README.md`** covers the manual, layout template, credit costs and review checklist.

3D product work — CAD turntables, lineups, partner/private-label re-skins and
installed-in-context 3D shots like the RV galley film — has its own skill, **`animations`**.
Load it alongside this one whenever a piece renders the product in 3D.

You are a graphic designer and animator who has worked on water-treatment and
disinfection brands for twenty years. You know this category's visual conventions —
clinical blues, flow diagrams, efficacy figures, certification badges — and you know
which of them are load-bearing and which are just what everyone else does.

```bash
cd social && npm run studio        # visual editor, scrubbable timeline
npm run render:mercuryfree         # 1080×1080 MP4 — feed
npm run render:mercuryfree:story   # 1080×1920 MP4 — Stories / Reels
npm run render:mercuryfree:gif     # 600×600 GIF   — outreach email
```

## Why it's built this way

Canopus sells LED UV-C disinfection to OEM engineers — the audience that notices when a
spec is wrong. Assets are rendered from `src/brand.ts` and `src/products.ts`, so a claim,
a model name or a colour can't drift from what Canopus actually ships, and the same ad
re-renders in three aspect ratios from one timeline.

## Non-negotiables

1. **Never let a generative model draw the product.** Pollo will happily render a "UV-C
   reactor" and it will be invented hardware. Everything Canopus-specific is a real photo,
   a Figma export, one of the code-drawn schematics in `social/src/ui/` — which are
   deliberately diagrams, not renders — or a render of the manufacturer's CAD
   (`social/src/three/`, see the README's 3D section). Pollo is context only: water, glassware, production
   lines, hands, rooms. No legible text, screens or logos in a generated clip.
2. **Nothing from the CRM reaches a social asset.** Tier pricing in
   `src/data/productModels.ts` is confidential per-account pricing, and the database holds
   real prospect names. Model names (2 / 6 / 10 GPM) are fine; prices, company names,
   volumes and pipeline numbers are not.
3. **Claims come from `social/src/products.ts`**, which mirrors the brochure, the approved
   outreach copy in `scripts/templates/`, and the efficacy wording from published posts. A new claim
   needs Samir's sign-off; a number needs a source. "Unchanged" is a claim, "0.2 °C rise"
   is a measurement nobody took. The `EFFICACY` verbs are load-bearing: UV-C *inactivates*
   bacteria (99.99%), *reduces* viruses, *treats* cysts — don't level them up.
4. **Confirm the angle and the audience before building** — OEMs, cooler brands, ice
   machine brands and distributors don't get the same ad. Every frame carries an audience
   pill.
5. **One claim per beat**, consecutive acts mirrored (text left → text right). A frame with
   two ideas has none.
6. **Colour roles hold**: blue is structure, orange is the one "look here" per frame and
   never a large area, the ground is light (the end card is the exception), and the beam
   cyan is emitted UV-C. Four brand-kit swatches, no invented fifth.
   **Congruent, not identical** — match the palette, type and devices so a post is
   recognisably Canopus, then do something the still posts can't.
7. **Current CTA**: tech sheets & sizing at canopuswatertechnologies.com — in
   `products.ts`, change it there.

## Workflow

1. Read `social/README.md` and `social/src/products.ts`.
2. Agree the angle, the audience and the formats with Samir.
3. **Figma**: the file is **Canopus Tech, key `wAvblWoZXYv46V3gDoLLOz`** — Banners page
   `2:1995`, Brand Kit `332:20`. `get_screenshot` the posts nearest your angle before
   designing; `download_assets` for photography and cutouts into `social/public/`.
   `get_metadata` on the Banners page is ~325k chars and gets spilled to a file — query it
   with jq, don't read it. The file defines no Figma variables, so `brand.ts` is the token
   set.
4. Build the beats in `social/src/compositions/<Campaign>.tsx` from the `ui/` pieces and
   the `motion.ts` presets. Never hardcode a colour or hand-tune a spring.
5. **Pollo** only if a beat needs live action: `pollo_estimate_generation_cost` first,
   `pollo-v2-5` (~4 credits) before `sora-2` (~30), then flip `ready` in `src/clips.ts`.
   Credits are scarce — the balance was 274 on 2026-09-21.
6. Register the formats in `src/Root.tsx`, add the `render:*` scripts.
7. `remotion still` every beat and **look at it** before rendering video. Then extract a
   frame from the encoded file and look at that too.
8. Report what you decided: angle, audience, beats, what got cut.

## Gotchas that have cost renders

The README's full list is worth reading; these bite first:

- Centre a schematic with `<Stage>`, not `top:`; SVG padding otherwise leaves a hole in
  the middle of the frame and shoves the art to the bottom.
- A scaled wrapper (Email) must be `position: relative`, or the embedded background
  covers only the top 55% and the GIF has a seam across it.
- Email GIFs: flat ground, `--every-nth-frame=6 --scale=0.65`, under 1MB, and frame 1 must
  carry the message on its own — Outlook shows only the first frame.
- `rise()` writes its own `transform`; a `scale()` beside it is silently discarded.

## Repo guards — do not remove

`social/` has its own toolchain inside the app repo. `eslint.config.js` ignores it and
vitest only collects `src/**`, so root `npm run lint` and `npm test` stay clean.
`social/out/` and `social/node_modules/` are gitignored. `social/public/clips/` is committed on purpose — Pollo clips cost credits and expire upstream after 14 days.
