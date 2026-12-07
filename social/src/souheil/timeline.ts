/**
 * The edit, as data. scripts/souheil/cut.mjs writes public/souheil/<slug>/edit.json; this
 * file turns its source-time decisions into output frames.
 *
 * Beats are anchored to WORD INDICES, never to seconds — re-cutting (removing a stutter,
 * changing the filler budget) shifts every timecode, but word 242 is still "post".
 */
export type Word = {i: number; text: string; start: number; end: number; keep: boolean; reason?: string};
export type Segment = {in: number; out: number};

export type Beat =
  | {kind: 'list'; fromWord: number; toWord: number; items: {at: number; text: string}[]}
  | ({kind: 'split'; fromWord: number; toWord: number; art: string} & Clip)
  | {
      kind: 'statement';
      fromWord: number;
      toWord: number;
      text: string;
      /** Ink: a lightbulb inks on and lights (true/'on'), or lights then dies ('off'). */
      bulb?: boolean | 'on' | 'off';
    }
  /** Ink: a rising line chart, one segment per word in `rises`. */
  | {kind: 'chart'; fromWord: number; toWord: number; rises: number[]}
  /** Ink: an org chart that grows a layer per word (`levels[].at`), `count` boxes per layer. */
  | {kind: 'orgchart'; fromWord: number; toWord: number; levels: {at: number; count: number}[]}
  | ({kind: 'sticker'; fromWord: number; toWord: number; art: string; side?: 'left' | 'right'; /** Height as a fraction of frame (default 0.25). */ size?: number} & Clip)
  /** Ink: a Gantt chart inked onto a whiteboard card; each bar lands on its word. */
  | {kind: 'gantt'; fromWord: number; toWord: number; bars: {at: number; from: number; len: number}[]}
  | ({
      kind: 'cutaway';
      fromWord: number;
      toWord: number;
      art: string;
      /** Book chip: true = from the start of the cutaway; a word index = appears on that word. */
      book?: boolean | number;
      /** Reframe the plate: scale about its bottom edge (lifts the horizon, crops empty sky). */
      plateScale?: number;
      /** Cut-out characters acting on top of the plate (run cycle / idle bob). */
      actors?: {art: string; pose: Pose; motion: 'run' | 'bob'; speedLines?: boolean}[];
      /** A cut-out layer that steps across the scene on given words (e.g. a goalpost shoved back). */
      mover?: {
        art: string;
        steps: number[];
        from: Pose;
        to: Pose;
        /** Brightness at the end of the path (e.g. an idea dimming as it passes approvals). */
        dimTo?: number;
        /** Per-theme placement — each theme's art puts the horizon somewhere else. */
        byTheme?: Partial<Record<'paper' | 'ink', {from: Pose; to: Pose}>>;
      };
    } & Clip)
  | {
      kind: 'kicker';
      fromWord: number;
      toWord: number;
      /** `*accent*` spans; `|` forces a line break. */
      text: string;
      punch?: boolean;
      /** Vertical position (fraction of frame height; default 0.13). */
      y?: number;
      /** Ink: scribble it out on this word (e.g. "Assumption" crossed out on "reality"). */
      strikeAt?: number;
    };

/** An animated clip (image-to-video) that replaces the still in an art slot. */
export type Clip = {clip?: string; clipSeconds?: number};

/** Layer placement in frame fractions: x = centre, y = FEET line (bottom edge), s = width. */
export type Pose = {x: number; y: number; s: number};

export type Edit = {
  slug: string;
  title: string;
  hook: {text: string; fromWord: number; toWord: number} | null;
  focus: {x: number; y: number};
  grade: {contrast: number; saturate: number; brightness: number};
  beats: Beat[];
  /** A theme may tell the story with different beats (Ink uses a team cast, Paper uses Souheil). */
  beatsByTheme?: Partial<Record<'paper' | 'ink', Beat[]>>;
  /** Caption spelling fixes by word index ("Kaiser" → "Kaeser"). Audio is untouched. */
  textFix?: Record<string, string>;
  endCard: {kind: 'book' | 'none'; seconds?: number};
  segments: Segment[];
  words: Word[];
};

export type Shot = {from: number; dur: number; srcFrom: number; seg: Segment; zoom: number};

export type Timeline = {
  shots: Shot[];
  /** Frame where the spoken edit ends (end card starts here). */
  speechEnd: number;
  total: number;
  /** Output frame of a word's start/end; snaps to the nearest kept word if it was cut. */
  at: (wordIndex: number, edge?: 'start' | 'end') => number;
  /** Frame window of a beat, with a short lead-in and hold. */
  window: (b: {fromWord: number; toWord: number}, lead?: number, hold?: number) => {from: number; to: number};
};

const ZOOM_A = 1.0;
const ZOOM_B = 1.11;
/** Change framing only on a visible jump (≥0.5 s removed) and never twice inside 2.5 s. */
const ZOOM_MIN_GAP_S = 2.5;
const ZOOM_JUMP_S = 0.5;

export function buildTimeline(edit: Edit, fps: number): Timeline {
  const shots: Shot[] = [];
  let cursor = 0;
  let zoom = ZOOM_A;
  let lastChange = -Infinity;
  edit.segments.forEach((seg, k) => {
    const srcFrom = Math.round(seg.in * fps);
    const dur = Math.max(1, Math.round(seg.out * fps) - srcFrom);
    if (k > 0) {
      const removed = seg.in - edit.segments[k - 1].out;
      if (removed >= ZOOM_JUMP_S && (cursor - lastChange) / fps >= ZOOM_MIN_GAP_S) {
        zoom = zoom === ZOOM_A ? ZOOM_B : ZOOM_A;
        lastChange = cursor;
      }
    }
    shots.push({from: cursor, dur, srcFrom, seg, zoom});
    cursor += dur;
  });
  const speechEnd = cursor;
  const endSeconds = edit.endCard.kind === 'none' ? 0 : edit.endCard.seconds ?? 2.5;

  const srcToOut = (t: number): number | null => {
    for (const s of shots) {
      if (t >= s.seg.in - 1e-3 && t <= s.seg.out + 1e-3) return s.from + Math.round((t - s.seg.in) * fps);
    }
    return null;
  };
  const kept = edit.words.filter((w) => w.keep);
  const at = (i: number, edge: 'start' | 'end' = 'start') => {
    const w = edit.words[i]?.keep
      ? edit.words[i]
      : kept.reduce((best, k) => (Math.abs(k.i - i) < Math.abs(best.i - i) ? k : best), kept[0]);
    const f = srcToOut(edge === 'start' ? w.start : w.end);
    return Math.min(speechEnd, Math.max(0, f ?? 0));
  };
  const window = (b: {fromWord: number; toWord: number}, lead = 4, hold = 8) => ({
    from: Math.max(0, at(b.fromWord) - lead),
    to: Math.min(speechEnd, at(b.toWord, 'end') + hold),
  });
  return {shots, speechEnd, total: speechEnd + Math.round(endSeconds * fps), at, window};
}

/** `*word*` marks the accent span in authored text. */
export const parseAccent = (text: string) =>
  text.split(/(\*[^*]+\*)/).filter(Boolean).map((p) => ({text: p.replace(/\*/g, ''), accent: p.startsWith('*')}));

const FILLER = /^(u+m+|u+h+m*|e+r+m*|e+r+|a+h+|h+m+|m+h*m+)[,.]?$/i;

export type CaptionPage = {from: number; to: number; words: {text: string; from: number; to: number}[]};

/**
 * Caption pages: ≤3 words and ≤18 characters, broken at punctuation. Kept fillers are
 * heard but not written — captions read clean, the voice stays human.
 */
export function captionPages(edit: Edit, tl: Timeline, fps: number): CaptionPage[] {
  const pages: CaptionPage[] = [];
  let cur: CaptionPage | null = null;
  let prevText = '';
  for (const w of edit.words) {
    if (!w.keep || FILLER.test(w.text.trim())) continue;
    const fixed = edit.textFix?.[String(w.i)];
    let text = (fixed ? w.text.replace(/^[\w'-]+/, fixed) : w.text).replace(/[—–]/g, '').trim();
    if (!text) continue;
    // A cut can leave a capital mid-sentence ("…new project, They strive"). Lower it.
    // Only function words — never a name ("…is, Siemens" must stay capitalised).
    if (/,$/.test(prevText) && /^(The|They|Their|There|These|Those|This|That|It|Its|It's|And|But|So|Or|We|You|He|She|When|What|Which|Who|A|An|In|On|At|To|For|Of|With|As|If|Now|Then)\b/.test(text))
      text = text[0].toLowerCase() + text.slice(1);
    prevText = text;
    const from = tl.at(w.i);
    const to = tl.at(w.i, 'end');
    const chars = cur ? cur.words.map((x) => x.text).join(' ').length + 1 + text.length : 0;
    if (!cur || cur.words.length >= 3 || chars > 18 || from - cur.to > fps * 0.6) {
      cur = {from, to, words: []};
      pages.push(cur);
    }
    cur.words.push({text, from, to});
    cur.to = to;
    if (/[.?!,;:]$/.test(text)) cur = null;
  }
  // Each page holds until the next begins (max +0.5 s), so captions never flicker off mid-thought.
  pages.forEach((p, k) => {
    const next = pages[k + 1];
    p.to = next ? Math.min(next.from, p.to + Math.round(fps * 0.5)) : p.to + Math.round(fps * 0.5);
  });
  return pages;
}
