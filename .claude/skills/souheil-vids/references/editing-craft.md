# Editing craft — the cut

The standard: a viewer should never notice an edit, and never wait for one.

## The assembly (cut.mjs does this; know why)

- **Words are keep-regions; gaps are negotiable.** Every gap between two kept words is cut
  down to a pause that fits the punctuation before it:

  | Before the gap | Pause kept |
  |---|---|
  | Mid-phrase | ~0.12 s |
  | Comma | ~0.20 s |
  | Sentence end | ~0.32 s |
  | Sentence end after a >1.2 s raw pause (a new thought) | ~0.45 s |

  Varying the pause is what keeps it from sounding "retarded choppy" (Samir's words): a
  machine cut has one rhythm; a human breath has several.
- The kept pause splits 55 % after the last word / 45 % before the next, with floors of
  70 ms / 60 ms — aligned word ends land early and a clipped "s" is the most audible flaw.
- Cut points are then checked against the waveform (since 2026-11-18): if the planned point
  isn't quiet (≤ −35 dB over the 20 ms crossfade), it moves to the nearest quiet video-frame
  boundary between the real neighbouring words, or else the best trade of quiet against
  distance (1.5 dB per frame). It never reaches past a removed word (+0.2 s slack, because
  removed words' aligned starts run late too). Each shot's audio has a one-frame fade at each
  end. Together: no clicks, no clipped consonants, no "uh" tails.
- After every cut, audit it: dB at each splice, plus every join read as text ("…weight | of
  the organization") to catch a doubled or lost word. `timeFix` re-times a misaligned word.
- Removals under 0.1 s are left in — a jump for 3 frames is worse than the pause.
- Shots shorter than 5 frames merge into their neighbour.

## Fillers

- Cut transcribed fillers (um, uh, er, ah, hmm) **except ~1 per 30 s** (`keepEvery`),
  never in the first 8 s (the hook is clean), never one longer than 0.45 s.
- Prefer keeping a filler at a thought transition ("…very different, *um*, because…") —
  that's where people naturally breathe.
- "You know", "I mean", "like", "so" are *not* auto-cut. Cut them by hand only when they're
  pure noise; often they carry his voice.
- Captions never show fillers, even kept ones.

## The editor's pass (you, every time)

Read `edit.md` top to bottom like a script and add to `removeWords`:
- **Stutters/restarts**: "to, to, to a problem", "I, I already". (Auto-caught when adjacent;
  check anyway.)
- **False starts**: "the project managers start by trying or…" → he restarts with "They
  strive to…". Cut the abandoned fragment.
- **Repeated tics**: he says "and so on and so forth" — keep the first, cut repeats.
- **Self-corrections**: "Not that prog— a process is bad" → cut only "prog—", keep "Not
  that a process is bad". Check the meaning survives every cut.
- **Never cut** a qualifier that changes the claim ("not", "most", "sometimes", "in my
  experience") or the example that grounds an abstraction.

Target: ~20–30 % shorter than the raw take, 1:30–2:15 for a single-idea video.

## Framing and jump cuts

- Selfie A-roll can't be reframed by the camera, so the edit punches in: framing alternates
  1.00× / 1.11× **only on a visible jump (≥0.5 s removed) and never twice inside 2.5 s**.
  Changing zoom on every one of ~50 cuts would be seasick.
- A slow 2 % push inside each shot keeps a locked-off phone alive.
- Hook gets 1.08×; a `kicker` with `punch: true` hits 1.14× for its emphasis word.
- `focus` (x, y as frame fractions) is where his face sits; zooms pivot there. Set it per
  video from a frame — he isn't always centred.

## Hook (first 3 s)

- First frame is already talking — no logo, no intro, no "hey guys".
- Hook title card on screen for ≤2.8 s, 2–4 words, his argument as a tension
  ("Process vs *progress*"). It must make sense with the sound off.
- If his strongest line is buried at 1:40, you may cold-open on it (move that segment first
  in `segments` order) — but only if it stands alone without its setup.

## Captions

- ≤3 words and ≤18 characters a page, broken at punctuation; a page holds until the next
  starts (≤+0.5 s) so text never flickers off mid-thought.
- Active word marked (Paper: mustard; Ink: highlighter block). On illustration grounds,
  captions switch to ink type on a ground-colour pill — white dies on cream.
- Position: 63.5 % down (his chest), seam of a split at 50 %. Clear of Reels/TikTok UI:
  top ~10 %, bottom ~20 %, right ~12 %.
- Hidden during full-screen statements (the statement *is* the text).
- A cut can leave "…new project, They strive" — the caption lower-cases it; check names.

## Audio

- **One continuous track.** `cut.mjs` splices the voice itself into `edit-audio.wav`:
  sample-accurate, a 20 ms equal-power crossfade at every splice (reading 20 ms past each
  out-point so the timeline length is unchanged). The composition plays only that file.
  Per-shot `<Audio>` popped at every cut on v1 — never go back.
- Voice normalised to −14 LUFS integrated (social platform target) in `prepare.mjs`; the
  rendered mix still lands ~3 dB low, so `finalize.mjs` lifts the audio (video untouched)
  and caps true peak at −1 dBTP.
- To check splices without ears: max sample-to-sample step within ±5 ms of each splice vs
  the local median. A click is >20×; video 2 measured ≤10× (normal speech).
- No music bed yet — if added, duck it ~−26 dB under voice, never with lyrics.
- SFX (paper rustle / marker squeak) only on entrances, quieter than you think.

## Cover frame

The first frame of every posted copy is the hook card fully drawn, with a caption on screen
and his eyes open. TikTok uses frame 0 as the cover and it can't be changed after posting.
The render itself starts mid-sentence (first frame already talking); the cover frame is added
to the delivery copy only (see SKILL.md → Posting).

## Review before render

`stills.mjs` renders one frame per beat per theme as a contact sheet. Look for: unreadable
type, a sticker on his face, captions on a busy area, art cropped badly in 4:5, a beat
that lands on the wrong word. Then render and pull 3 frames from the MP4 itself.
