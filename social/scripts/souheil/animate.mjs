#!/usr/bin/env node
/**
 * Stage 5 — character acting. Image-to-video from a keyframe (Seedance 1 Lite, 1080p).
 *
 *   node scripts/souheil/animate.mjs <still.png> <out.mp4> "<what moves>" [--duration=4..12] [--last=end.png]
 *
 * Use it for ACTING (camera-locked characters fussing, reacting, walking) — it is excellent
 * at that. Never for a timed gag: it invents its own physics (a goalpost became a soccer net).
 * Gags are Remotion layers. `--last` directs where the shot must end and routes to Seedance
 * Pro (Lite on Replicate has no end-frame support). The prompt says WHAT moves, never style
 * (the keyframe carries it). Pull frames at 0/35/65/97 % and watch before using any clip.
 */
import path from 'node:path';
import {MODELS, upload, run, download} from './replicate.mjs';

const argv = process.argv.slice(2);
const [still, out, motion] = argv.filter((a) => !a.startsWith('--'));
const flag = (k) => argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
if (!motion) throw new Error('usage: animate.mjs <still.png> <out.mp4> "<what moves>" [--duration=4..12] [--last=end.png]');
// --last: a second keyframe the clip must land on. Directing both ends is what keeps
// i2v from inventing its own ending (the goalpost-turns-into-a-soccer-net problem).
const last = flag('last');
// Seedance Lite on Replicate is served by a model without first+last-frame support; any
// clip with --last goes to Seedance Pro (which supports it).
const model = flag('model') ?? (last ? 'bytedance/seedance-1-pro' : MODELS.animate);
const url = await run(
  model,
  {
    image: await upload(still),
    prompt: `${motion} Keep the illustration style, characters and faces exactly as in the image. Smooth, gentle, comedic motion.`,
    duration: Number(flag('duration') ?? 5),
    ...(last ? {last_frame_image: await upload(last)} : {}),
    resolution: flag('resolution') ?? '1080p', // 720p is plenty for stickers and split panels
    camera_fixed: true,
    fps: 24,
  },
  {label: path.basename(out)},
);
await download(Array.isArray(url) ? url[0] : url, out);
