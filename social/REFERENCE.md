# What the published Canopus posts do

> **The brochure comes first.** [BROCHURE.md](BROCHURE.md) is the primary reference for copy,
> angles and markets. This file covers visual congruence with posts already published.

Scanned from the **Canopus Tech** Figma file, page **Banners** (`2:1995`), 2026-09-21:
~30 square posts, a Brand Kit frame, product cutouts, banners and thumbnails.

This is a reference for congruency, not a template to copy. The point is that a new
animation should be recognisably from the same company — then do something they haven't.

## Brand kit (node `332:20`)

| | |
|---|---|
| Palette | `#FFFFFF` · `#E4F3FC` · `#F59422` · `#1C6698` — exactly four swatches |
| Type | **Aeonik** — Bold / Medium / Regular / Light |
| Logo | Blue mark + "CANOPUS" in light blue caps, "water technologies" letterspaced beneath, small orange wedge in the mark |
| Positioning | "Bringing innovation in water disinfection" · "Innovative, Chemical-Free Water Disinfection" |

**There are no Figma variables in the file** — every colour is a raw fill. `src/brand.ts`
is therefore the closest thing to a token set that exists, and it has to be maintained by
hand against the brand kit.

## The three layouts they actually ship

**1. Product-line authority** (e.g. `748:20`)
Soft photographic interior background, lockup centred at top, a near-white rounded panel
holding a two-weight headline (`Innovative **UV Water Sterilization** For Pure, Safe
Water`) and a paragraph of plain body copy, a row of credibility badges (WQA Member /
IUVA / Made in USA), and the product family lined up across the bottom at a shallow angle.
One unit is shown emitting a cyan beam onto its LED board — that is how Canopus draws UV.

**2. Educational card stack** (e.g. `443:196`, "Inside Your Unfiltered Water")
Pale blue ground with a soft cloud texture, centred blue headline, then three white
pill-shaped cards. Each card: circular photo on the left, an **orange** bold subhead, two
or three lines of body copy. Lockup centred at the bottom. This is where the efficacy
language lives — see `EFFICACY` in `src/products.ts`, quoted verbatim.

**3. Application hero** (e.g. `747:49`, RV / beverage) — *the strongest, and the best
starting point for animation*
Full-bleed photograph of the application, not the product. White lockup top-right. Lower
third: an orange **model chip** (`C-UV200P`) directly above a white two-line headline.
Bottom: a solid orange band carrying three thin-line icons with one- or two-word labels
("Space-Saving Design", "Versatile Compatibility", "2 GPM Max Flow Rate"). A product
cutout sits in a white circular badge bottom-left, overlapping the band.

## Recurring devices

- **Circles and arcs** everywhere: circular photo masks, circular product badges, big
  quarter-circle arcs sweeping off an edge.
- **Very round corners** on cards — closer to pills than to boxes.
- **Orange is a small percentage of the frame** and always means "look here": chips,
  subheads, the one band. Never body copy, never large areas of light frames.
- **Blue is structure**: headlines, deep panels, the product itself.
- **Real photography** of applications and installs, not stock abstractions.
- **Badges** carry the credibility — WQA, IUVA, Made in USA.

## What they have never done (the opening for animation)

- Nothing moves. Every asset in the file is a still.
- No motion device exists for the one thing that is inherently temporal: **water flowing
  through a chamber and coming out disinfected.**
- The line has a clear ladder — 2 → 6 → 10 → 20/30 GPM — never shown as a progression.
- "Chemical-free" and "no lamp to replace" are stated as text, never demonstrated.

## Assets pulled into this repo

| File | Source node | Note |
|---|---|---|
| `public/brand/canopus-lockup.png` | `332:20` | 843×254, transparent — the real lockup |
| `public/brand/canopus-lockup-white.png` | derived | knock-out for photo/colour grounds |
| `public/product/c-uv200p-2gpm.png` | `274:56` | 616×663, transparent |
| `public/product/c-uv200n-6gpm.png` | `274:36` | 464×537, transparent |
| `public/product/c-uv200u-10gpm.png` | `457:28` | 913×1067, transparent |
| `public/product/c-uv200-2030gpm.png` | `274:49` | 566×441, transparent |

Not yet pulled, and worth asking for: application photography (the RV/beverage and
hospitality shots), the badge lockups, C-UV200F and C-UV200+ cutouts, and the Aeonik
font files.
