# Pipeline

All in `CWT/social`. Media lives on the external drive (`public/stickman`, `out` are
symlinks to `/Volumes/Backup Plus/CWT-Media/…`): if a listing comes back empty, the drive is
unmounted — ask Samir to plug it in.

## New character (≈ 10 min)

1. Cast options: `node scripts/stickman/cast.mjs <style-ref.png> --set=<set>` (add the set's
   descriptions in cast.mjs). Samir picks.
2. Parts sheet: crop the front view, then
   `node scripts/stickman/rig-parts.mjs <front.png> <out-dir> 3 --who=<who>` (add a `WHO`
   entry: look, blank-face head, torso, leg). Pick the cleanest take.
3. Upscale 2× (Real-ESRGAN via scripts/souheil/replicate.mjs), then
   `python3 scripts/stickman/rig-cut.py <parts-2x.png> public/stickman/cast/<who> [--split=gap]`
   (`--split=gap` when the inseam is dashed — jeans; or legs are sticks).
4. `python3 scripts/stickman/rig-measure.py public/stickman/cast/<who>` → paste the spec into
   Puppet.tsx; overlay the face points on the head image and nudge by eye (a ponytail or
   beard throws the auto face out). Set `size` for height order, torso/trousers scale so the
   head:body ratio matches the cast sheet, arm width/hand up when `size` is small.
5. Check in a two-shot still with Nole.

**Gotchas (2026-12-06):**
- The cast sheet's third (waving) pose can leak the style reference's outfit (red polo, visor). Only the front view
  feeds the rig, so ignore it, but crop the front from the left third.
- Check the auto face points on every new head (`rig-measure`): a moustache pushes the mouth up into it. Put the
  mouth under the moustache and shrink `eyeR` if the eyes crowd it (FM: eyes y345 r92, mouth y605).
- **Seated characters** (wheelchair, chair, stool): rig them standing and draw the seat as a FRONT overlay from
  the actor's position (`Chair` in Ep06.tsx). Mask the seat's backrest, and scale it so seat-to-floor =
  `-skeleton(c).waist[1] * sized(c, s)` (waist to sole). Arms stay free to act; `place` rolls it.

## Props and sets

- `sets.mjs` can hand back an unchanged copy of the reference plate (hosp-fountain take 1). Look at every new angle
  before wiring it in; re-run that one name if it didn't change.
- `props-cut` can label crops the wrong way round (mug.png held the tree). Look at every cut prop.

- Props sheet on white → `python3 scripts/stickman/props-cut.py <sheet-2x.png> <dir> name… [--group=i,j=name]`.
- Sets: `node scripts/stickman/sets.mjs <ref-set.png> <name…>` (add the angle's description
  to `ANGLES`): nano-banana edit of an existing set so the house stays one house.
- Real unit as a held prop: `npx remotion still <bundle> Cutout-<model-id> x.png --frame=0 --image-format=png --scale=2`
  (CAD on a transparent ground), crop to the alpha bbox → `public/product/<model-id>.png`.
  2 GPM and 4 GPM exist.
- Reach poses: solve with `handAt` over an (a, e) grid in a throwaway tsx script (target = screen
  point of the hand), never by eye.
- Held props: Puppet `hold` (see Ep01R2.tsx `holdOf`). Never place a prop near a hand in a
  separate layer.

## Voices (Pollo)

- ElevenLabs premade voice IDs work directly in Pollo even when `list_voices` doesn't list them (Pollo's catalog
  is minimax). Used: Roger (Nole), Bill (Micky), Will (hippie), Jessica (GM), Eric `cjVigY5qzO86Huf0OWal`
  (middle-aged man, the hospital manager). Pollo has no ElevenLabs senior woman: use minimax `speech-2-8-hd`
  (e.g. "English_MatureBoss" for a sharp older woman; kids on minimax too).
- One take per character with all of their lines, blank line between lines; "..." gives a natural beat.
- A pickup line costs ~10 credits; a full episode's four takes ~40.

- One `generate_audio` per character (`elevenlabs` / `eleven-v4`, voiceId from cast.md),
  all that character's lines in one take separated by blank lines. ~10 credits each.
- Download to `public/stickman/<ep>/audio/<who>_all.mp3` →
  `node scripts/stickman/transcribe.mjs <ep> <takes…>` → add the episode's CUTS to
  `scripts/stickman/cut-lines.mjs` → `node scripts/stickman/cut-lines.mjs <ep>`
  (writes `src/stickman/<ep>-lines.json`). Missed words: `{tailTo, add}` or a manual clip.
- SFX: `generate_audio` with `bytedance` / `seed-audio-1-5`, capability `ref2audio`, a
  "sound effect only, no voices" prompt. Measure onset before placing.

## The rig (src/stickman/rig/Puppet.tsx)

- `Puppet` places a character by its feet; `keys` are pose keys (`k(t, pose)`) on global
  frames, springing from the current body. `POSES` holds the library. Idle breath, sway and
  blinks always run. Props: `talk`, `hands` (glove colour), `stride` (walking), `flip`.
- `bodyAt` / `handAt` give a hand's position for anything seated on it — but held props
  should be parented inside the rig (lesson 2026-12-03).
- Arms: `a` from straight down (+ = out/up, 90 horizontal, 180 up), `e` bends the forearm
  further; negative crosses the body.

## Render

```bash
cd social
export TMPDIR="/Volumes/Backup Plus/CWT-Media/tmp/"
BUN="/Volumes/Backup Plus/CWT-Media/tmp/bundle"
rm -rf "$BUN" && npx remotion bundle --out-dir="$BUN" --log=error
npx remotion still "$BUN" <Comp> out.png --frame=N          # contact sheets: several in parallel from one bundle
npx remotion render "$BUN" <Comp> out/stickman/<ep>/<file>.mp4 --jpeg-quality=95 --crf=16 --concurrency=4
```

Long renders: run in the background. After: pull frames from the MP4 with
`npx remotion ffmpeg -ss T -i file.mp4 -vframes 1 frame.png`, confirm audio with
`npx remotion ffprobe`, copy to the Desktop and open it in front for Samir.


## After editing CUTS

Grep the episode's ids in the cut-lines output. A careless edit (a comment appended on the same line) silently
swallowed the next clip definitions and the build failed with "no line f_c8".

## Clip-boundary check (run after every cut-lines, 2026-12-06)

WhisperX word ends run early, and on number-heavy lines ("100, 150", "1,500 to 2,250") it can squeeze a 4 s line into
1.6 s. A clip cut on those times chops the speaker off mid-word. That's what Samir heard in Ice Cold v1 at 0:43.
`cut-lines` now walks each clip's end forward and its start back to where the voice actually stops/starts
(`voiceEnd` / `voiceStart`, −40 dBFS). Then check every clip:

```python
import json,wave,numpy as np
d=json.load(open('src/stickman/wk2-lines.json'))
for k,v in d.items():
    w=wave.open('public/'+v['file']); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
    r=w.getframerate(); db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
    if db(a[-int(r*.04):])>-35 or db(a[:int(r*.02)])>-30: print(k, ' '.join(x['w'] for x in v['words']))
```

Anything flagged gets a manual clip, `[take, null, null, who, {from, to, add: [...]}]`, with spans from
`remotion ffmpeg -i <take>.full.wav -af silencedetect=noise=-38dB:d=0.25 -f null -` and word times spread by spoken length.
