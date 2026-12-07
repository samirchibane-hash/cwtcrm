/**
 * Minimal Replicate client for the Souheil pipeline — no SDK dependency.
 *
 * Token: REPLICATE_API_TOKEN, read from the environment or from CWT/.env (gitignored).
 * Never log it, never write it into an artifact.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SOCIAL = path.resolve(HERE, '../..');
const REPO = path.resolve(SOCIAL, '..');
const API = 'https://api.replicate.com/v1';

/** Pinned model choices. Change here, nowhere else. Verified live 2026-11-10. */
export const MODELS = {
  /** WhisperX: whisper large-v3 + wav2vec2 word alignment. ~$0.01–0.03 per video. */
  transcribe: 'victor-upmeet/whisperx',
  /** Gemini 2.5 Flash Image — best multi-reference character consistency. ~$0.04/img. */
  illustrate: 'google/nano-banana',
  /** 2× upscale — nano-banana returns ~768×1344, soft at 1080×1920. ~$0.002/img. */
  upscale: 'nightmareai/real-esrgan',
  /** Cutouts for stickers. ~$0.001/img. */
  cutout: '851-labs/background-remover',
  /** Optional image→video for a hero animation beat. ~$0.18 per 5 s at 720p. */
  animate: 'bytedance/seedance-1-lite',
};

function readToken() {
  if (process.env.REPLICATE_API_TOKEN) return process.env.REPLICATE_API_TOKEN.trim();
  for (const f of [path.join(REPO, '.env'), path.join(SOCIAL, '.env')]) {
    if (!fs.existsSync(f)) continue;
    const m = fs.readFileSync(f, 'utf8').match(/^REPLICATE_API_TOKEN\s*=\s*["']?([^"'\r\n]+)/m);
    if (m) return m[1].trim();
  }
  throw new Error('REPLICATE_API_TOKEN not found (env, CWT/.env or social/.env).');
}

const TOKEN = readToken();
const headers = (extra = {}) => ({Authorization: `Bearer ${TOKEN}`, ...extra});

/**
 * Under $5 of account credit Replicate throttles creates to 6/min, burst 1. Top up to keep
 * jobs truly parallel; until then 429s wait out `retry_after` (with jitter) and retry.
 */
async function api(method, url, body, attempt = 0) {
  const res = await fetch(url.startsWith('http') ? url : API + url, {
    method,
    headers: headers(body ? {'Content-Type': 'application/json', Prefer: 'wait=60'} : {}),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 429 && attempt < 30) {
    const wait = (Number((await res.json().catch(() => ({}))).retry_after) || 10) + Math.random() * 4;
    if (attempt === 0) console.log(`  … throttled by Replicate, retrying in ${wait.toFixed(0)}s`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return api(method, url, body, attempt + 1);
  }
  const text = await res.text();
  if (!res.ok) throw new Error(`Replicate ${method} ${url} → ${res.status}: ${text.slice(0, 400)}`);
  return JSON.parse(text);
}

/** Upload a local file; returns a URL usable as a model input (expires after ~24 h). */
export async function upload(file) {
  const form = new FormData();
  const type = /\.wav$/i.test(file) ? 'audio/wav' : /\.png$/i.test(file) ? 'image/png' : 'image/jpeg';
  form.append('content', new Blob([fs.readFileSync(file)], {type}), path.basename(file));
  const res = await fetch(`${API}/files`, {method: 'POST', headers: headers(), body: form});
  if (!res.ok) throw new Error(`upload ${file} → ${res.status}: ${await res.text()}`);
  return (await res.json()).urls.get;
}

/**
 * Run a model to completion. Official models run by name; community models (whisperx)
 * need a version id, which is resolved from the model's latest version.
 */
export async function run(model, input, {label = model} = {}) {
  const meta = await api('GET', `/models/${model}`);
  const official = meta.is_official || meta.owner === 'google' || meta.owner === 'black-forest-labs' || meta.owner === 'bytedance';
  const t0 = Date.now();
  let p = official
    ? await api('POST', `/models/${model}/predictions`, {input})
    : await api('POST', '/predictions', {version: meta.latest_version.id, input});
  while (!['succeeded', 'failed', 'canceled'].includes(p.status)) {
    await new Promise((r) => setTimeout(r, 1500));
    p = await api('GET', p.urls.get);
  }
  if (p.status !== 'succeeded') throw new Error(`${label} ${p.status}: ${p.error}`);
  console.log(`  ✓ ${label} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return p.output;
}

/** Download a Replicate output URL to disk. */
export async function download(url, dest) {
  const res = await fetch(url, {headers: url.includes('replicate.delivery') ? {} : headers()});
  if (!res.ok) throw new Error(`download ${url} → ${res.status}`);
  fs.mkdirSync(path.dirname(dest), {recursive: true});
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  return dest;
}
