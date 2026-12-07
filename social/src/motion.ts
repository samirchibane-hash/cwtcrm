/**
 * The motion language. Compositions call these — they never hand-tune a spring inline,
 * because five bespoke springs in one ad is what makes an ad look homemade.
 */
import {interpolate, spring, Easing} from 'remotion';

export const ENTER = {damping: 200, mass: 0.6, stiffness: 90} as const;
export const POP = {damping: 14, mass: 0.5, stiffness: 180} as const;
export const GLIDE = {damping: 200, mass: 1.2, stiffness: 46} as const;
/**
 * Settles in ~12 frames. ENTER and GLIDE take 25–40, which is fine for a 90-frame hook
 * and far too slow for an 84-frame beat — half the beat gets spent arriving and the
 * frame reads washed out on the way in.
 */
export const SNAP = {damping: 200, mass: 0.4, stiffness: 170} as const;

type RiseOpts = {delay?: number; distance?: number; config?: Record<string, number>};

/**
 * Standard entrance: fade up. NOTE: this writes its own `transform`, so a `scale()` in
 * the same style object is silently clobbered — put the scale on an inner element.
 */
export const rise = (
  frame: number,
  fps: number,
  {delay = 0, distance = 34, config = ENTER}: RiseOpts = {},
) => {
  const p = spring({frame: frame - delay, fps, config});
  return {
    opacity: interpolate(p, [0, 1], [0, 1]),
    transform: `translateY(${interpolate(p, [0, 1], [distance, 0])}px)`,
  };
};

/** Same entrance, horizontal — for mirrored acts. */
export const glideIn = (
  frame: number,
  fps: number,
  {delay = 0, distance = 60, config = GLIDE}: RiseOpts = {},
) => {
  const p = spring({frame: frame - delay, fps, config});
  return {
    opacity: interpolate(p, [0, 1], [0, 1]),
    transform: `translateX(${interpolate(p, [0, 1], [distance, 0])}px)`,
  };
};

export const stagger = (i: number, step = 5) => i * step;

/** 0 → 1 over a window, eased; for anything that isn't an entrance. */
export const ramp = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/** Fade a beat out at its tail so acts butt-join instead of cutting hard. */
export const tailOut = (frame: number, duration: number, tail = 5) =>
  interpolate(frame, [duration - tail, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
