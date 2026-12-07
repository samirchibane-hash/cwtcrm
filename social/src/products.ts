/**
 * What the ads are allowed to say, and what Canopus actually sells.
 *
 * PRIMARY SOURCE: the Canopus brochure, social/reference/canopus-brochure-v11.pdf (see
 * ../BROCHURE.md for its precedence rules — it shows the older C-UV100 hardware, so model
 * names and specs below still come from the posts).
 *
 * ALSO: the published posts on the Figma "Banners" page (node 2:1995) — model names,
 * claim wording and the badge set are taken from assets that already went out — plus the
 * outreach copy in scripts/templates/. Both have been in front of buyers.
 *
 * PRICING NEVER APPEARS IN A SOCIAL ASSET. Tier pricing in ../../src/data/productModels.ts
 * is confidential per-account B2B pricing, and so is every company name in the CRM.
 */

/** The real model line, as named on published posts. Photos live in public/product/. */
export const MODELS = [
  {sku: 'C-UV200P', flow: '2 GPM', image: 'product/c-uv200p-2gpm.png'},
  {sku: 'C-UV200n', flow: '6 GPM', image: 'product/c-uv200n-6gpm.png'},
  {sku: 'C-UV200u', flow: '10 GPM', image: 'product/c-uv200u-10gpm.png'},
  {sku: 'C-UV200', flow: '20 & 30 GPM', image: 'product/c-uv200-2030gpm.png'},
] as const;

/**
 * Variants that appear on published posts but have no cutout in this repo yet:
 * C-UV200F (RV / residential) and C-UV200+. Ask Samir for the photography before
 * building a campaign around either.
 */
export const MODELS_WITHOUT_PHOTOGRAPHY = ['C-UV200F', 'C-UV200+'] as const;

export const CLAIMS = {
  chemicalFree: 'Chemical-free water disinfection',
  mercuryFree: 'Mercury-free',
  noLamps: 'No lamp replacements',
  lifetime: 'Rated for the life of the product',
  /** Shorter register of the same claim, for tight frames. Samir's preferred wording. */
  longLife: 'Long lifespans',
  compact: 'Space-saving design',
  versatile: 'Versatile compatibility',
  tempNeutral: "Doesn't affect water temperature",
  fastService: 'External maintenance takes seconds',
  /** Samir's wording (2026-09-29); backed by the brochure's instant ON/OFF. */
  onDemand: 'On-demand disinfection',

  // From the brochure (reference/canopus-brochure-v11.pdf, pp. 4–5). See BROCHURE.md for
  // what was deliberately left out ("world's best", "up to 20 GPM", the coliform chart).
  instantOn: 'Instant on/off',
  noHighVoltage: 'No high-voltage ballast',
  noBiofouling: 'No biofouling',
  tempIndependent: 'No temperature dependency',
  rohs: 'All materials RoHS compliant',
  rugged: 'Rugged',
  labValidated: 'UV dose validated by an independent, industry-recognized laboratory',
  /** Samir's spoken wording for the same claim (2026-09-29) — use this in VO. */
  labValidatedSpoken: 'Its performance has been validated by an independent lab.',
  lowCostOfOwnership: 'Low cost of ownership: no yearly lamp replacement',

  /*
   * LED Light Engine service life — Samir, 2026-12-02 (supersedes the 2026-11-08 note).
   * EVERY model's engine is rated 20,000 hours. What differs is how many hours a year it burns:
   *   - 1 & 2 GPM (C-UV200P): NO flow switch → runs continuously → ~2 years
   *     (20,000 h ÷ 8,760 h/yr ≈ 2.3). Use `ledLife2gpm`.
   *   - 4 GPM and up: instant on/off flow switch, LEDs run only while water flows →
   *     5–7 years or longer depending on usage. Use `ledLife` / `flowSwitch*`.
   * NEVER put `flowSwitch`, `flowSwitchWhy` or `ledLife` on a 1/2 GPM asset, and never show
   * a 2 GPM LED switching on/off with the tap. Standard mercury UV lamps: ~1 year.
   * `ledLife` also replaces `lifetime` ("Rated for the life of the product") in any asset
   * that quotes a year figure — the two contradict each other in one frame.
   */
  ledHours: '20,000-hour LED Light Engine',
  ledLife: '5–7 year LED Light Engine life',
  ledLifeShort: '5–7 years',
  /** 1 & 2 GPM only — continuous operation, no flow switch. */
  ledLife2gpm: 'LED Light Engine lasts about 2 years in continuous operation',
  ledLife2gpmShort: 'Every 2 years',
  /** 4 GPM and up ONLY. The 1 and 2 GPM models have no flow switch. */
  flowSwitch: 'Instant on/off flow switch',
  flowSwitchWhy: 'The LEDs run only while water flows',
  lampYearly: 'Standard mercury UV lamps are replaced every year',
} as const;

/**
 * The brochure's LED-vs-standard-UV-lamp table (p. 4), row for row. The lamp fails every
 * row and Canopus passes it. Built to be animated one row per beat.
 */
export const VS_UV_LAMP = [
  'RoHS',
  'Instant ON/OFF',
  'Compact',
  'Rugged',
  'NO mercury',
  'NO biofouling',
  'NO high-voltage ballast',
  'NO temperature dependency',
] as const;

/**
 * Stickman series — what Nole lands on Micky (the rival, a mercury-lamp dealer) and tells
 * customers. Samir's positioning, 2026-12-03: the lamp system is always the less effective
 * choice — cheaper upfront, dearer every year. Brochure-backed rows are marked; the rest are
 * Samir's own field points.
 *
 * VOICE: these are blue-collar techs on a job site, not a brochure (Samir). Short, plain,
 * contractions, trade talk, a bit of ribbing. Keep the meaning, never the sales-sheet wording.
 * Never name a brand or a country: "cheap stuff online", not a nationality.
 * HEAT: no Canopus unit heats the water, any model (Samir, settled). Use `heat` anywhere.
 */
export const VS_LAMP_TALK = {
  /** Brochure p4/p6 ("NO yearly lamp replacement"). */
  yearlyCost: "Sure, it's cheaper. Till you're buyin' a new bulb every year.",
  /** Brochure: Compact. */
  size: "His is three feet of steel. Mine fits in my hand.",
  /** Brochure: NO high-voltage ballast. Lamp kits are loose parts; Canopus is one unit. */
  parts: "Chamber, bulb, sleeve, O-rings, ballast... Mine's one piece.",
  /** Samir. Lamps run hot nonstop and warm the water sitting in the line. Ours don't. */
  heat: "That lamp's cookin' all day. Warms up the water sittin' in your line.",
  /** Samir. Plus the approved contrast: CLAIMS.fastService (ours: external, takes seconds). */
  service: "Every year he's drainin' it down, pullin' the bulb, scrubbin' the quartz.",
  /** Samir. Sleeves AND bulbs crack going back in. */
  fragile: "Them sleeves crack if you look at 'em funny.",
  /**
   * Brochure: NO mercury. Samir: the bulb cracks too, and mercury is the health point to hit
   * hardest. True and plain: the bulb has mercury in it; never "your water is poisoned".
   */
  mercury: "And if that bulb cracks? That's mercury, man. In your house.",
  /**
   * Samir 2026-12-06: Canopus LED UV withstands the elevated water temperatures hospitals use for Legionella
   * remediation; mercury UV lamps have temperature limits and hot water is a real problem for them. Backed in
   * print by `tempIndependent`. No C-UV200 max temperature figure yet: never put a number on it.
   */
  hotWater: "Them lamps got temperature limits. Run hot water through 'em and you got problems.",
  /** Samir. Phrase as UV dose, never a country. */
  knockoffs: "Half that cheap stuff online don't even put out enough UV to do anything.",
} as const;

/**
 * Stickman series end card (Samir 2026-12-03): the series speaks to the trade first and
 * teaches homeowners to ask for it — one consumer line, one trade line.
 */
export const STICKMAN_CTA = {
  consumer: 'Ask your water pro for Canopus LED UV',
  trade: 'Dealers · OEMs · Distributors',
  target: 'CanopusWater.co',
} as const;

/** Markets and applications, as the brochure lists them (pp. 5, 12). */
export const MARKETS = {
  headline: 'Our scalable products address a broad range of markets',
  tiles: ['Industrial', 'Pool and Spa', 'Residential'],
  applications: [
    'POE & POU residential: drinking, pools and irrigation',
    'Commercial: restaurants, health centers, pools and spas',
    'Medical, pharmaceutical and biotechnology',
    'Semiconductor',
    'Wastewater',
  ],
} as const;

/**
 * Efficacy wording, verbatim from the published "Inside Your Unfiltered Water" post.
 * Do not paraphrase these into stronger claims — "inactivates", "reduces" and "treats"
 * are doing different work, and the 99.99% figure attaches to bacteria only.
 */
export const EFFICACY = {
  bacteria: {
    verb: 'inactivate',
    detail:
      'the most common waterborne bacteria including E-coli, Legionella, and Salmonella by at least 99.99%',
  },
  viruses: {
    verb: 'reduce',
    detail: 'waterborne viruses including Rotavirus, Hepatitis A, and Polio',
  },
  cysts: {
    verb: 'treat',
    detail: 'microbial cysts including Giardia, Cryptosporidium and Microsporidia',
  },
} as const;

/** Credibility marks used on published posts. Only claim one we actually hold. */
export const BADGES = ['WQA Member', 'IUVA', 'Made in USA'] as const;

/** Who a given asset is talking to — every frame says which seat it addresses. */
export const AUDIENCES = {
  oem: 'Water treatment OEMs',
  coolers: 'Water cooler OEMs',
  ice: 'Ice machine OEMs',
  ro: 'RO & filtration OEMs',
  hospitality: 'Hospitality',
  residential: 'Residential',
  rv: 'RV & marine',
  distributor: 'Distributors',
  /** LedLife (2026-11-08): one pill for the whole sell-through channel. */
  channel: 'Dealers, distributors & OEMs',
} as const;

/**
 * Reads as one sentence, so `line` and `target` are joined by a space — not the dot
 * separator the old "Tech sheets & sizing · domain" lockup used.
 *
 * NOTE the domain: canopuswater.co, not the canopuswatertechnologies.com address the
 * outreach templates sign off with. Samir specified this one for social.
 */
export const CTA = {
  line: 'Discover LED UV-C at',
  target: 'CanopusWater.co',
} as const;

export const COMPANY = {
  name: 'Canopus Water Technologies Inc.',
  short: 'Canopus',
  tagline: 'Bringing innovation in water disinfection',
  /** Brochure sign-off (p. 12). */
  brochureTagline: 'Innovation in Disinfection',
  /** Brochure mission (p. 3). */
  mission:
    'Safely and non-chemically disinfecting water to the highest quality standards as listed by the EPA, NSF, and WQA.',
  /** The WiFi-enabled companion app shown in the brand kit. */
  app: 'Canopus Connect',
} as const;
