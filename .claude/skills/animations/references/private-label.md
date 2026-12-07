# Private-label re-skins (Parker, US Water Systems, the next partner)

A private-label render is the same CAD in someone else's paint and label. Nothing about the
geometry, scale or claims changes — only what the unit *wears* and the frame around it.

## Recipe

1. **Gather the spec.** Brand colour (hex if given), logo file, and above all **photos of
   their unit** if they exist: they settle paint, label size and placement, screw and bracket
   finish. No photos → their brand guidelines, and say what you assumed.
2. **Label art.**
   - A logo file (Parker): drop it in `social/public/brand/`. If it ships on its own ground,
     make the card that colour and set `fill: 1`.
   - Only a photo of the label (US Water): flatten it with `scripts/flatten_label.py`, then
     re-set the model number per model with `scripts/relabel.py`, giving
     `public/brand/<partner>-label-<model-id>.png`. Use `{model}` in the livery's sticker URL.
   - The frame mark: their logo. If none was supplied, crop it from the label and ask for a
     vector — mention it in the report.
3. **Add the `Livery`** in `social/src/three/Livery.tsx`, with a comment carrying who asked, the
   date and what each value is matched to:
   ```ts
   export const US_WATER: Livery = {
     cap: '#1C1D20',                       // housing paint (pre-compensate for ACES!)
     accent: '#E53937',                    // flat 2D brand colour for frame elements
     sticker: {url: 'brand/usws-label-{model}.png', aspect: 4, card: '#303B5A', fill: 1, panel: true},
     neutral: true,                        // white studio so the paint keeps its colour
     knob: MATERIAL.stainless,             // thumb screws that would vanish on black
     mark: {url: 'brand/usws-logo.png', aspect: 976 / 240},
   };
   ```
   - `panel: true` — the label spans the sloped top cover edge to edge (US Water, matching
     their photos), the blank plate under it is hidden. Without it the art sits on a card on
     the label plate (Canopus, Parker).
   - Register it in `LIVERIES`.
4. **Frame styling**: add an entry to `FRAME` in `src/compositions/Lineup.tsx` — neutral
   ground, ink SKU, muted flow, chip in their colour with contrast ≥ 4.5:1 (yellow type on
   white fails; Parker's chip is gold on their near-black).
5. **Register compositions** in `src/Root.tsx`: `<Partner>-Model-<id>` per `LINEUP` model and
   `<Partner>-Lineup-All`, with `defaultProps={{livery: '<id>' as const}}`.
6. **Check, render, diff** — see the SKILL workflow. Look at every model's label; the 20 GPM
   and the 2 GPM are the odd ones out (below).

## Per-model label geometry (measured from the CAD)

| Model | Label face | Usable size | Notes |
|---|---|---|---|
| 2 GPM `c-uv200p` | flat front cover (Unit.tsx) | 2.0" wide | No slope. Panel labels span 92% of the cover at y 1.18. Plate-style card is 1.62×0.52. |
| 4 GPM `c-uv200ps` | slope of CPS-0571 | 3.0" × ~1.6" | Blank plate CPS-0452 sits on it. |
| 6 GPM `c-uv200n` | slope of CPS-0461 | 4.0" × ~1.6" | |
| 10 GPM `c-uv200u` | slope of CPS-0593 | 5.9" × ~1.6" | CAD faces −X; turned π/2. |
| 20 GPM `c-uv200` | slope of CPS-0510 | 12" × ~1.9" | No plate. Panel labels are height-limited (~6.5" wide at aspect 4). |

All slopes are ~42°. A panel label fills 92% of the width, capped at 86% of the slope height.

## Tone-mapping compensation

ACES lifts and desaturates. Measured so far:

| Wanted | Paint value | Lit face renders |
|---|---|---|
| Parker gold `#FEB91C` | `#FF9C00` | ~`#ECB236` |
| Black powder coat | `#1C1D20` | near-black with a readable clearcoat rim |

Label art is lit too, so saturated reds read slightly salmon. If the partner cares, push the
label PNG's saturation a touch rather than changing the shared material.

## Bundled scripts

Run with plain `python3` (PIL is in the user site-packages; `-I` hides it).

```bash
S=.claude/skills/animations/scripts
# 1. Flatten: four corners of the label in the photo, TL TR BR BL (measure on the photo —
#    sample where label colour meets housing along each edge and intersect the edge lines).
python3 $S/flatten_label.py photo.png flat.png --size 1800x430 \
  --corners 92.9,54.0 809.5,69.3 764.5,236.6 38.0,208.0
# 2. Re-set the model number for every model; bar = the box to repaint (px in flat.png).
python3 $S/relabel.py flat.png social/public/brand --prefix usws-label \
  --bar 542,347,1259,393 --bar-color 229,57,55 --crop 6,4,1794,426 --out-size 1800x450 \
  --font /path/Montserrat.ttf --size 40 --weight 700 --text "Model No: {sku}"
```

`relabel.py` writes one PNG per model id with the matching SKU. Look at one at full size
before rendering — the replacement text should match the original's cap height and sit
centred in the bar. Montserrat (Google Fonts, OFL) is close to most geometric label faces:
`curl -L -o Montserrat.ttf "https://github.com/google/fonts/raw/main/ofl/montserrat/Montserrat%5Bwght%5D.ttf"`.

## Partners so far

| Partner | Date | Housing | Label | Output |
|---|---|---|---|---|
| Parker Hannifin | 2026-10-09 | Parker gold | Parker logo on its near-black card, on the plate | `out/parker/` |
| US Water Systems | 2026-10-27 | Black, stainless thumb screws | Full-width PulsarLED label per model, model number re-set | `out/uswater/` |
