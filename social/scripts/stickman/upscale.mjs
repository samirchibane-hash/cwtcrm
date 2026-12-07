/**
 * 2× Real-ESRGAN upscale of one or more images (parts sheets, props sheets) — writes <name>-2x.png beside each.
 *   node scripts/stickman/upscale.mjs <img…>
 */
import {MODELS, run, upload, download} from '../souheil/replicate.mjs';

await Promise.all(process.argv.slice(2).map(async (src) => {
  const out = await run(MODELS.upscale, {image: await upload(src), scale: 2}, {label: src});
  console.log('  →', await download(Array.isArray(out) ? out[0] : out, src.replace(/\.png$/, '-2x.png')));
}));
