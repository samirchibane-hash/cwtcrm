/**
 * Registry of Pollo-generated b-roll. Files live in public/clips/ and the composition
 * checks `ready` before rendering one, so an ad still renders (schematic fallback) on a
 * machine that has never spent a credit.
 *
 * Flip `ready` to true in the same commit that adds the mp4.
 *
 * GUARDRAIL: none of these may contain Canopus hardware. The product is a real photo
 * (public/product/) or a code-drawn schematic — never something a model invented.
 */
export type Clip = {
  name: string;
  ready: boolean;
  /** What the shot is for — keeps the prompt and the beat in sync. */
  intent: string;
};

export const CLIPS: Record<string, Clip> = {
  'ice-machine': {
    name: 'ice-machine',
    ready: true,
    intent: 'Commercial ice machine dispensing ice into a glass — the ice-machine OEM beat.',
  },
  rv: {
    name: 'rv',
    ready: true,
    intent: 'RV at a campsite, filling a bottle from the exterior hookup — the mobile-water beat.',
  },
  emergency: {
    name: 'emergency',
    ready: true,
    intent: 'Field water distribution station filling a container — the emergency-unit beat.',
  },
  /*
   * RV lifestyle b-roll (Veo 3.1 Lite via Pollo MCP, 2026-09-29, 4s 720p 16:9, 8 credits
   * each). One family cast identically across all four prompts so the cuts read as one
   * family: mother (dark brown hair, chambray shirt), father (light beard, navy henley),
   * daughter ~9 (blonde ponytail, yellow tee), son ~7 (curly brown hair, light-blue tee).
   * Faucet-only framing in the galley shots — nothing under the sink, so nothing a model
   * could draw as Canopus hardware.
   *
   * Reviewed 2026-09-29: no legible text/logos, hands clean. CASTING DRIFTED — Veo cast
   * the two galley shots (pour, refill) as a different family from arrival/dinner. Cut them
   * as separate RV-family vignettes, not as one continuous family. Clips carry Veo audio;
   * ClipCard plays them muted.
   */
  'rv-arrival': {
    name: 'rv-arrival',
    ready: true,
    intent: 'Golden-hour lakeside campsite, family unloading the trailer — establishes the RV life.',
  },
  'rv-pour': {
    name: 'rv-pour',
    ready: true,
    intent: 'HERO: mother fills a glass at the galley drinking faucet and hands it to her daughter, who drinks.',
  },
  'rv-refill': {
    name: 'rv-refill',
    ready: true,
    intent: 'Son fills a steel bottle at the galley drinking faucet and heads out the door.',
  },
  'rv-dinner': {
    name: 'rv-dinner',
    ready: true,
    intent: 'Dusk picnic table by the trailer, pitcher pouring water into glasses, family laughing.',
  },
  /*
   * Point-of-use lifestyle (PointOfUse.tsx). Veo 3.1 Fast via the Pollo API (Lite isn't
   * API-enabled), 4s 720p 16:9, no audio, 7 credits each — 2026-09-29.
   * Reviewed: pou-soda and pou-kitchen clean. pou-ice-station has a pseudo-branded red cup
   * and shelf tags at the far LEFT edge (x < 60 of 1280) and a tiny mark on the dispenser
   * screen bezel — both fall outside/too small in the 900×630 media window crop, so it's
   * approved for the window ONLY. Never use it full-bleed.
   */
  'pou-ice-station': {
    name: 'pou-ice-station',
    ready: true,
    intent: 'Middle-aged man at a gas-station fountain counter fills a cup with ice from an unbranded ice dispenser and takes a sip.',
  },
  'pou-soda': {
    name: 'pou-soda',
    ready: true,
    intent: 'Two kids (~9–11) laughing as they fill cups at an unbranded self-serve soda fountain in a bright fast-food restaurant.',
  },
  'pou-kitchen': {
    name: 'pou-kitchen',
    ready: true,
    intent: 'Mother at a bright home kitchen sink fills a glass of water from the faucet and drinks, morning light.',
  },
  /*
   * LedLife (C-UV200u 10 GPM). Veo 3.1 Fast via the Pollo API, 4s 720p 16:9, no audio,
   * 7 credits each — 2026-11-08. Task IDs in public/clips/.veo-tasks-led-life.json.
   * Reviewed: no text, logos or equipment in frame; nothing under the sink.
   */
  'home-whole': {
    name: 'home-whole',
    ready: true,
    intent: 'Father and daughter at a sunlit family-kitchen faucet, filling a glass and washing hands — the whole-home beat.',
  },
  'well-water': {
    name: 'well-water',
    ready: true,
    intent: 'Woman fills a glass at an outdoor spigot on a farmhouse, red barn behind, and drinks — the private-well beat.',
  },
};

export const clipReady = (key: string) => Boolean(CLIPS[key]?.ready);
