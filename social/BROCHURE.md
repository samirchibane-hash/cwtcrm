# The Canopus brochure — primary reference

**File:** [`reference/canopus-brochure-v11.pdf`](reference/canopus-brochure-v11.pdf) (v11, Jan 2024,
12 pages). Page renders at 700 px wide are in `reference/brochure-pages/p01–p12.jpg`. Read
those with the image viewer, since `pdftoppm` isn't installed on this machine.

Samir designated this brochure (2026-09-29) as **the reference point for all Canopus
social/campaign work**. When writing copy, choosing an angle or picking a market, start
here. `REFERENCE.md` (the published Figma posts) now serves only to keep new work
visually congruent with what already went out.

## Precedence — read this before quoting anything

The brochure is for the **C-UV100 generation** (blue powder-coated boxes, 1 / 2 / 10 GPM).
The published posts and `src/products.ts` sell the **C-UV200 line** (2 / 6 / 10 / 20–30 GPM).
So:

| Topic | Source of truth | Why |
|---|---|---|
| Company story, mission, expertise, positioning | **Brochure** | Official voice |
| Feature/benefit language, the LED-vs-lamp comparison | **Brochure** → mirrored in `CLAIMS` | Approved wording |
| Markets and applications | **Brochure** | pp. 5, 12 |
| Model names, flow rates, product photos | **`products.ts` / posts (C-UV200)** | Brochure models are the previous generation. Never show a C-UV100 in a new ad without Samir asking for it |
| Per-model specs (dose, power, ports, dimensions) | **Neither, until confirmed** | Brochure specs are C-UV100 numbers; don't transfer them to C-UV200 models |
| Efficacy verbs & percentages | **`EFFICACY` in `products.ts`** | Brochure says "inactivate most harmful bacteria, viruses and parasites", which is looser. Keep the stricter per-organism wording |
| CTA domain | **`CTA` in `products.ts`** (CanopusWater.co) | Brochure prints canopuswatertechnologies.com; Samir chose the .co for social |

## Don't lift these, even though the brochure says them

- **"The world's best UV disinfection product"** is an unsubstantiated superlative. OEM
  engineers discount it, and it's a liability in an ad.
- **"Flow rates up to 20 GPM"** is out of date (the C-UV200 line goes to 30 GPM).
- **"Bluetooth enabled"** (p. 5) contradicts **"WIFI enabled"** (p. 6). Ask before using either.
- **"400C"** in the spec tables is a typo for 40 °C.
- The **Coliform / E. coli bar chart** (p. 4) has no stated source or test conditions, and its
  Post-UVC bars are drawn as zero. Don't animate it into a claim. Use the bioassay reports
  in `~/Downloads/A16…/A17… Canopus MS2 Bioassay Report` if a number is needed.

## Content, page by page

**p1 Cover.** Lockup, one hero unit on a pale teal gradient, flowing-line water wave at the bottom.

**p3 Who we are.** "Developer and manufacturer of non-chemical water disinfection products
for residential, industrial and commercial applications … a unique systems approach to a
market in dire need for innovation."
*Mission:* "Safely and non-chemically disinfecting water to the highest quality standards as
listed by the EPA, NSF, and WQA."
*Expertise:* team behind "hundreds of successful commercial products" across semiconductor,
specialty materials, power and energy, medical and industrial. Also offers design services
from concept through prototype, which is a strong **OEM** angle.

**p4 LED vs standard UV lamp.** A comparison table in which the standard lamp gets ✗ and
Canopus gets ✓ on every row:
RoHS · Instant ON/OFF · Compact · Rugged · NO mercury · NO biofouling · NO high-voltage
ballast · NO temperature dependency.
This is the single best animation opportunity in the brochure: eight binary rows, one per
beat, lamp on one side and LED on the other.

**p5 Features & benefits.**
- High-intensity UV-C LED against Cryptosporidium, Giardia, E. coli
- NO chemicals, NO mercury, NO high voltage; all materials RoHS compliant
- Reaction chamber for the highest possible UV dose, **validated by an independent,
  industry-recognised laboratory**
- Long life, low cost of ownership: **NO yearly lamp replacement**
- Compact, for installation in tight spaces
- Instant ON/OFF
- App-connected monitoring (see the Bluetooth/WiFi caveat)
- Stable operation, independent of temperature

*Framing line:* "Water is the most valuable commodity for human existence. With limited
resources, an aging infrastructure, and a new-found awareness of the potential harmful
effects of long-term exposure to chlorine, chemical-free water disinfection is becoming the
most important step in the water treatment process."

**p5 Applications.** POE/POU residential (drinking, pools, irrigation) · commercial
(restaurants, health centres, pools & spas) · medical, pharmaceutical, biotech ·
semiconductor · wastewater.

**p6 Canopus Connect.** App for WiFi-enabled units: control, service-hours monitoring,
LED-replacement alerts. Available on Google Play and the App Store.

**pp7–11 Spec sheets (C-UV100 generation, reference only).** All of them run at 10–100 PSI,
85–240 VAC 50/60 Hz, 40 °C max water temperature, natural convection cooling (no fans), with
options for a UV detector with low-UV alarm, WiFi readouts and battery backup. The model
numbers and per-model figures do **not** carry over to C-UV200.

**p12 Markets.** "Our scalable products address a broad range of markets": **Industrial ·
Pool and Spa · Residential**. Sign-off: "Canopus Water Technologies Inc. — **Innovation in
Disinfection**", @CANOPUSWATER, Made in USA badge.

## Visual language

Congruent with the Figma posts and a useful second source for them:
- **Ground:** pale teal-to-white vertical gradient, with a fine-line flowing **water wave**
  (many thin cyan strands) crossing the lower third. This is a motion device waiting to
  happen.
- **Headlines:** orange model name / section title over a black all-caps heavy subhead.
- **Panels:** solid orange (applications) and deep blue (features) blocks with white text
  and orange bullets. Spec rows use thin line icons in rounded squares with blue labels.
- **Photos:** market tiles with an orange caption bar.
- Orange appears as a fill more often here than in the posts. **The posts' rule wins for
  social** (orange is small and means "look here").
