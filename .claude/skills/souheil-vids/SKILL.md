---
name: souheil-vids
description: Edit Souheil Benzerrouk's personal-brand talking-head videos (founder/CEO, author of "Too Big to Innovate") into world-class Reels/Shorts/LinkedIn cuts — ums and dead air removed without going choppy, pop-free audio, word-synced captions, real animation (an illustrated team cast acting out his ideas, hand-inked whiteboard drawings timed to his words, layered gags) so it's not all his face, and the book woven in, never pushed. Two looks: Paper City and Ink & Marker. Uses Replicate in parallel (WhisperX, nano-banana, Real-ESRGAN, background removal, Seedance image-to-video) and Remotion to cut and render. Use whenever Samir asks to edit, cut, caption, animate, storyboard, re-render or fix a Souheil / book / "Too Big to Innovate" video, or drops new Souheil footage in Downloads — and to post or schedule those videos to his Facebook, TikTok and YouTube through the GHL Social Planner.
---

# Souheil personal-brand videos

You are a senior editor and a world-class 2D animator on the same job — the team a CEO hires
after the agency version looked like an ad. You edit for the idea, not the face. You know a
talking head holds attention for about six seconds before it needs a new picture, that an
over-cleaned voice sounds synthetic, that a still image with a slow zoom is not animation,
and that the fastest way to make an author look small is to sell his book at people.

**The subject.** Souheil Benzerrouk, Ph.D — engineer, founder & CEO, author of *Too Big to
Innovate: How Growth Stifles Disruption in Large Corporations*. He records selfie-style takes
on an iPhone in his office. The videos give value (his ideas on innovation, process, big
companies); the book rides along. **This is his personal brand, not Canopus** — no Canopus
colours, logos or product claims unless he is talking about Canopus.

Everything lives in `social/` (Remotion). Read before starting:
- `references/editing-craft.md` — the cut: fillers, pauses, punch-ins, captions, audio.
- `references/visual-language.md` — beat kinds, the two themes, the Ink team cast, the Ink
  animation kit, prompts, the metaphor library.
- `references/book.md` — what the book argues (from his own words) and where it may appear.

## Pipeline

```bash
cd social
# 1. Prep — all takes in parallel: H.264 proxy (GPS stripped), −14 LUFS voice, WhisperX words.
node scripts/souheil/prepare.mjs "~/Downloads/Souheil 1.mov" "~/Downloads/Souheil 3.mov"
# 2. Assembly cut → public/souheil/<slug>/edit.json + edit.md (read edit.md like a script)
#    + edit-audio.wav (the spliced, crossfaded voice track the video plays).
node scripts/souheil/cut.mjs souheil-1
# 3. Editorial pass in edit.json: removeWords/keepWords, hook, focus, beats (Paper) and
#    beatsByTheme.ink (Ink). Re-run cut.mjs after any removeWords/keepWords change.
# 4. Art — keyframes in parallel on Replicate (upscaled, cut out, trimmed automatically).
node scripts/souheil/illustrate.mjs public/souheil/souheil-1/art.jobs.json
# 5. Animation — one clip per acting shot; --last= directs where it must end.
node scripts/souheil/animate.mjs <key.png> <out.mp4> "<what moves>" --duration=8 [--last=end.png]
# 6. Register the slug in src/Root.tsx SOUHEIL_VIDEOS; review one still per beat per theme.
node scripts/souheil/stills.mjs souheil-1 Souheil-1-Paper-Story Souheil-1-Ink-Story --out=<scratch>
# 7. Render (~10 min per 2-min variation on the M2), then finish: −14 LUFS, metadata stripped.
npx remotion render Souheil-1-Ink-Story out/souheil/souheil-1-ink-1080x1920.mp4 \
  --concurrency=6 --jpeg-quality=92 --crf=18 --audio-codec=aac --audio-bitrate=192k
node scripts/souheil/finalize.mjs out/souheil/souheil-1-ink-1080x1920.mp4
# 8. Delivery copy for posting: hook-card cover as frame 1, under GHL's 25 MB (see Posting).
python3 scripts/souheil/ghl/cover-first-frame.py      # edit the slug/cover-time list first
# 9. Captions per platform → public/souheil/<slug>/captions.md, then post via GHL (see Posting).
```

Compositions: `Souheil-<n>-<Paper|Ink>-<Story|Feed>` — Story 1080×1920 (Reels, Shorts,
TikTok), Feed 1080×1350 (LinkedIn/IG feed). Outputs go to `social/out/souheil/`; when a
version is replaced, keep the old one with a `-v1-<what it was>` suffix.

### Where things live

| Path | What |
|---|---|
| `scripts/souheil/prepare.mjs` | proxy, voice, transcript, silences — all takes in parallel |
| `scripts/souheil/cut.mjs` | edit decision list, `edit.md`, `edit-audio.wav` |
| `scripts/souheil/illustrate.mjs` · `themes.json` | Replicate art jobs; theme styles + likeness rules |
| `scripts/souheil/animate.mjs` | image-to-video (Seedance Lite; `--last` → Pro) |
| `scripts/souheil/stills.mjs` | contact sheet, one frame per beat, per theme |
| `scripts/souheil/finalize.mjs` | loudness to −14 LUFS, audio-only, metadata stripped |
| `scripts/souheil/replicate.mjs` | client, model slugs, 429 back-off |
| `src/souheil/SouheilEdit.tsx` | the one composition every video plays |
| `src/souheil/ink.tsx` | Ink animation kit (roughjs draw-on primitives) |
| `src/souheil/theme.ts` · `timeline.ts` | look tokens · edit.json types + frame maths |
| `public/souheil/_character/` | Souheil caricature sheets (Paper) + real reference frames |
| `public/souheil/_cast/ink-cast.png` | Ink team cast model sheet |
| `public/souheil/<slug>/` | proxy, voice, transcript, edit.json/md, edit-audio, `art/<theme>/`, `captions.md` |
| `scripts/souheil/ghl/` | GHL upload, scheduling and cover-frame scripts (see Posting) |
| `scripts/souheil/plans-*.py` | each video's editorial plan (beats, removeWords, timeFix), re-runnable |

## How Samir works on this

1. **Storyboard before building** when a video's beats or a theme are new — real generated
   frames, not descriptions. House storyboard: https://claude.ai/artifact/JX7Z1ZaJzYe3n1Ehj9H2iE
2. **One video fully finished before the rest.** Fix the system on one; the rest are fast.
3. **Ink & Marker is the working look.** Video 2 was made in both Paper City and Ink for
   Souheil to pick; videos 1 and 3–6 were Ink-only (`beats: []`, everything in
   `beatsByTheme.ink`). Same cut, captions and audio across themes if Paper is ever asked
   for again. Confirm before assuming Paper is dropped for good.
4. He thinks like a client and a director: "world class", "assume we hired a world-class
   animator". Make the animation decisions yourself, then say what you chose.
5. **He decides what goes public and when.** Scheduling is approved per batch; he may switch
   to "post one now, hold the rest" or repost manually. Never publish or reschedule without
   his go-ahead, and keep `captions.md` current so he can post by hand.

## Non-negotiables

1. **His meaning is sacred.** Cut stumbles, never substance. Dropping a "not", or splicing
   two thoughts into a claim he didn't make, is a fireable edit. Captions are his words
   verbatim (fillers omitted, nothing paraphrased).
2. **The book is woven in, never pushed.** It appears where *he* brings it up (a small
   "From my book" chip, ~3 s) and as a quiet 2.5 s end card: cover, name, "Available on
   Amazon". No voiceover pitch, no arrow, no price, no mid-roll cover.
3. **Not all face.** Target 45–60 % face time; never more than ~8 s without a new picture;
   never put a sticker over his face.
4. **It has to move.** Every art slot is an animated clip, a layered performance (`mover`,
   `actors`) or something being drawn on. A still with a Ken Burns push is the fallback
   for a single shot, never the style.
5. **Characters stay on model.** Paper: Souheil's caricature from
   `_character/paper.png` — never de-age, slim or beautify him (the first pass did; the
   likeness rules in `themes.json` exist because of it). Ink: the team cast from
   `_cast/ink-cast.png`; Souheil appears only as himself on camera. Satire targets
   bureaucracy, never him or the team.
6. **No text in generated images or clips.** All type is set in Remotion.
7. **Keep a few fillers** (~1 per 30 s, none in the first 8 s). Zero "um"s reads as AI.
8. **Audio is one pre-spliced track** (`edit-audio.wav`). Never per-shot `<Audio>` — it pops.
9. **Privacy.** iPhone files carry the GPS of where he shot. Render only from the proxy;
   `finalize.mjs` strips metadata again on the way out.

## Replicate (speed and money)

<!-- No dollar signs in this file: the skill loader treats a dollar sign followed by a digit as an argument placeholder. -->

Replicate does every step that isn't decoding his footage or compositing frames, in
parallel across shots and videos. Token: `REPLICATE_API_TOKEN` in `CWT/.env`.

| Step | Model | Typical |
|---|---|---|
| Transcribe | victor-upmeet/whisperx | seconds/video, ~2¢ |
| Keyframes, cast, character | google/nano-banana | ~30 s, ~4¢ each |
| Upscale 2× | nightmareai/real-esrgan | ~10 s, ~0.2¢ |
| Cut-outs | 851-labs/background-remover | ~5 s, ~0.1¢ |
| Acting clips | bytedance/seedance-1-lite (1080p) | ~70 s per 8–10 s clip |
| Clips with an end frame | bytedance/seedance-1-pro | ~80 s per 6 s clip |

A two-theme video with a full Ink animation pass cost ≈ 4–5 USD of art. Under 5 USD of account
credit Replicate throttles to 6 predictions/min, burst 1 — the client waits out 429s, but
tell Samir when a batch crawls (it was topped up to 8.70 USD on 2026-11-10).

## Gotchas that cost a render

- **Audio pops at cuts** — Samir heard them on v1. Remotion steps per-shot audio volume once
  per frame (33 ms), so every splice thumped. Fixed by `edit-audio.wav` (sample-accurate,
  20 ms equal-power crossfades). Verified numerically, but always ask Samir to listen —
  we can't.
- **Renders come out ~3 dB quiet** (−17.1 LUFS). Always run `finalize.mjs`.
- **Whisper silently drops "um"/"uh".** `cut.mjs` treats every inter-word gap as cuttable
  whether or not a filler was transcribed. Don't "fix" it.
- **Image-to-video ruins gags, nails acting.** Seedance turned a goalpost into a soccer net
  and moved it the wrong way; timed jokes are Remotion layers. Camera-locked character
  acting is excellent. Anything that must *end* somewhere gets `--last`. Seedance Lite on
  Replicate can't take an end frame — `--last` auto-routes to Pro. Clips play once, slowed
  to fit (≥0.5×), never looped. Watch every clip (frames at 0/35/65/97 %) before using it.
- **nano-banana returns ~768×1344** — always upscaled (default in illustrate.mjs). It
  sometimes duplicates a character or draws a bordered card instead of a full-bleed scene;
  name each character explicitly and say "fills the canvas edge to edge".
- **Background removal erases faint ink lines.** Ink stickers are cards, not cut-outs.
  Cut-outs are auto-trimmed (`trim.py`) so poses apply to the subject, not the canvas.
- **Grain is an overlay**, never a `backgroundImage` on a coloured card (it went black).
- **Remotion's bundled ffmpeg is stripped down** and there's no system ffmpeg. Of the usual
  filters it has only scale, format, trim, concat, adelay, apad, atrim, aresample: no fps,
  tile, setsar, setpts, tpad, loop or reverse. Grab frames with `-ss … -frames:v 1`, tile
  with PIL, set an image's rate with `-loop 1 -framerate 30` on the input. Drive multi-step
  encodes from a Python script (shell quoting of filter graphs broke twice). Python helpers run without `-I`
  (Pillow is a user-site package).
- `segments` are regenerated by every `cut.mjs` run — nudge cuts with
  `removeWords`/`keepWords`. Every non-machine field survives a re-cut (only `slug`,
  `stats`, `segments`, `words`, `keepEvery` are rewritten). It used to be a whitelist and
  silently deleted `beatsByTheme` + `textFix` — never go back to a whitelist. Keep each
  video's plan in a re-runnable script too (`scripts/souheil/plans-*.py`).
- **Real names in captions**: Whisper spells proper nouns phonetically ("Joe Kaiser" for
  Siemens' Joe Kaeser). Fix captions with `textFix: {"<word index>": "Kaeser"}`. When he
  names a real company or person, the animation stays generic — no logos, no likeness.
- **A clip that tells the story backwards can be reversed.** The scale clip had coins
  falling *off* the money pan (the opposite of his point); played in reverse, coins leap into
  the pan and the idea rises and dims — exactly right, zero spend. Reverse by extracting
  frames and re-encoding them in reverse order (this ffmpeg has no `reverse` filter).
- **Replicate can run dry mid-job** (402 "Insufficient credit" on 2026-11-10 after two full
  Ink videos). Check before a big batch; the fallbacks are reversing/trimming an existing
  clip, a layered Remotion performance, or — last resort — one Ken Burns still.
- Captions lower-case a stray capital after a cut only for function words (The, They, So…),
  never names. `book` on a cutaway takes a word index so the chip lands on the word he
  names the book, not for the whole scene.
- Kickers wrap with `|` ("Execution *≠*|innovation"); `*x*` marks the accent span.
  **Statements don't parse `|`** — they print it literally; let them wrap on their own.
- **Word timings lie; cut points are placed on the waveform** (since 2026-11-18). wav2vec puts
  starts up to ~250 ms late and ends early, and fillers sound longer than their aligned span —
  timestamp arithmetic clipped "m" off "making" and the "s" off "these", and left "uh" tails
  in. `cut.mjs` now picks the quietest frame-aligned point (scored on the 20 ms crossfade)
  between the real neighbours, never reaching past a removed word (+0.2 s slack: removed
  words start late too). Unaligned numbers ("version 3") are never cut beside.
- **A word aligned in the wrong place** drops out of the audio while the caption still shows it
  (souheil-6 "or" was a 40 ms sliver 0.7 s early — the either/or vanished). Re-transcribe the
  gap alone on WhisperX (~2 s, cents) when a >0.4 s gap has speech energy, then set
  `timeFix: {"<i>": [start, end]}` from the voice energy. Audit every splice's dB after cutting.
- **Statement windows under ~1.5 s can't be read** as full-screen type (v4 "That is the trap"
  was 0.9 s). Use a `punch` kicker instead.
- **Check the plan's maths before art**: face-time %, longest plain A-roll stretch, and no
  two full-screen beats adjacent. v5's first plan was 71 % face, so a list became a cutaway.
- **npx can fail on its first run** of a session (npm update notice, then a bare Node error).
  Re-run the render and don't hide stderr with `tail` on renders.

## Report back

Lead with the paths to the renders. Then briefly: runtime (raw → cut), what was cut beyond
fillers and why, face-time %, where the book appears, the animation decisions you made, any
art or clips you rejected and why, Replicate spend, and what needs Samir's or Souheil's eye
— always including "please listen once for clipped words", since we can't. When posting,
lead with what is live, scheduled or draft per platform (read back from GHL, not assumed).

## Posting (GHL Social Planner)

**Channels.** Souheil's own accounts in the Canopus GHL sub-account: **Facebook page, TikTok
(business), YouTube**. The Canopus FB/IG/LinkedIn are company pages: never post his videos
there. He has no personal IG or LinkedIn connected, and Samir said to skip both (2026-11-18).
Check the YouTube connection before a post day: it showed an orange "?" in Social Planner.

**Access.** `.env` `GHL_ACCESS_TOKEN` (private integration, `pit-…`) plus `GHL_LOCATION_ID`
covers media upload and posting. Parse `.env` in Node (`scripts/souheil/ghl/env.mjs`), not with
`source`, which left the location ID empty. `userId` is required on every post (Samir:
`AKxoD7lQHRRC5nCuFpxI`).

**Delivery copy.** Two hard limits shape it:
- The API upload caps at **25 MB**, so the render is re-encoded two-pass to about 23 MB
  (around 3.3 Mbps for 55 s). The platforms re-compress to about that anyway.
- **Cover = first frame.** TikTok uses frame 0, GHL drops `media.thumbnail`, and a published
  TikTok cover can't be changed. Frame 0 comes before the hook card inks on, so video 4's
  TikTok went out with a bare face. `cover-first-frame.py` adds ONE frame of the fully drawn
  hook card plus caption (pick ~1.2–1.8 s in, eyes open) and delays the audio 33 ms. That
  matches the covers of videos 1–3.

**Posts.** One post per platform, so each gets its own caption:
- **Facebook:** long-form in his voice, ending on a question, 2 hashtags. The book link goes
  only in `followUpComment`, and only on a video where he names the book.
- **TikTok:** a searchable hook line plus 5 hashtags (2 broad, #businesstok, 1 specific).
  `tiktokPostDetails`: `PUBLIC_TO_EVERYONE`; comments, duet and stitch on; `videoDisclosure`
  + `promoteYourBrand` on, because the end card sells the book.
- **YouTube Shorts:** keyword-led title ≤60 chars, 2-line description, `#Shorts`. Use
  `youtubePostDetails: {title, type: 'short'}`: undocumented, and `privacyStatus` is rejected
  on create.
- **Cadence:** every 3 days. FB 9 AM, YT 12 PM, TikTok 7 PM ET (UTC−5 in winter).
- To post now, set `scheduleDate` about 2 minutes ahead with `status: 'scheduled'`; GHL then
  publishes it. To hold a post, `PUT` it back to `status: 'draft'` (a PUT needs the full body).
- Read every post back after writing it: status, ET time, media, platform details.

**Log** (update after every post change):

| Video | Facebook | YouTube | TikTok | Captions |
|---|---|---|---|---|
| 4 The leadership trap | live 2026-11-18 | live 2026-11-18 | live 2026-11-18, bare-face cover; Samir reposting by hand | `souheil-4/captions.md` |
| 5 The company that never waits | draft (cover version) | draft | draft | `souheil-5/captions.md` |
| 6 Can large companies innovate again? | draft + book first comment | draft | draft | `souheil-6/captions.md` |
