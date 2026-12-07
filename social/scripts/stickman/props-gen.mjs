/**
 * A props sheet in the series' style (nano-banana, a set plate as the style reference), on white,
 * for props-cut.py.   node scripts/stickman/props-gen.mjs <style-ref.png> <out.png> "<what to draw>"
 */
import {run, upload, download} from '../souheil/replicate.mjs';

const [ref, out, what] = process.argv.slice(2);
const prompt =
  'Same flat 2D cartoon illustration style, thick black outlines, flat colours and soft cel shading as the ' +
  'reference image. A PROPS SHEET on a flat pure white background: each item drawn LARGE, separated by generous ' +
  'white space, nothing overlapping, nothing cropped, no shadows on the ground, no text, no letters, no logos. ' +
  `Items, left to right: ${what}`;
const o = await run('google/nano-banana', {prompt, image_input: [await upload(ref)], aspect_ratio: '16:9', output_format: 'png'}, {label: out});
console.log('  →', await download(Array.isArray(o) ? o[0] : o, out));
