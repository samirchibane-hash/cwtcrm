# Visual language — beats, themes, metaphors

Animations visualise **what he is saying or what he means**, on the word he says it. A beat
that decorates instead of explains gets cut.

## Beat kinds (`edit.json` → `beats[]`, all anchored to word indices)

| kind | What it is | Use when | Face time |
|---|---|---|---|
| `kicker` | Label card over A-roll, top third; `*accent*` span; optional `punch` | A word he leans on ("Assumption" → "*Reality*"); a contrast ("Execution *≠* innovation") | on |
| `list` | Items tick on, each on its word (`items[].at`) | He enumerates ("quality, repeatability, safety…") | on |
| `sticker` | Character art pops in above his head (Paper: cut-out with paper edge; Ink: sketch card) | A person or reaction enters the story (project managers; a failed idea) | on |
| `split` | Art top 54 %, his face pushed into the bottom panel | A two-sided idea he is still explaining (execution vs discovery) | half |
| `cutaway` | Full-screen art, slow push; optional `book` chip; optional `mover` | The image says it better than his face (uncertainty, the goalpost gag) | off |
| `statement` | Full-screen type on theme ground, words land in sequence | The thesis line, once or twice a video, 1.5–3 s (shorter → punch kicker); no `|` breaks | off |
| `chart` | (Ink) Whiteboard card; a rising line inks one segment per word in `rises` | Growth, "quarters looked solid", anything trending | on |
| `orgchart` | (Ink) Whiteboard card; an org chart grows a layer per word (`levels[].at`, `count`) | Processes, procedures, layers of management | on |
| `endCard` | Book cover, name, "Available on Amazon", 2.5 s | Always (unless told otherwise) | off |

Cutaway extras: `mover.dimTo` greys an object as it travels (an idea dying through approvals);
`plateScale` reframes a plate; `book: <word index>` lands the chip on that word.
Statement extras (Ink): `bulb: true` lights a drawn bulb; `bulb: 'off'` lights it, flickers, cracks.

Density target for a ~2 min video: 1 hook, 1–2 statements, 2–3 cutaways, 1 split, 2
stickers, 2–3 kickers, ≤1 list. Space them so no two full-screen beats are adjacent and no
stretch of plain A-roll runs past ~8 s.

**`mover`** — a cut-out layer that lurches from `from` to `to` in steps, one per trigger word
(`steps: [word indices]`). Poses are frame fractions: x = centre, y = **feet line**,
s = width. Per-theme overrides in `byTheme` because each theme's art puts the horizon
elsewhere. This is how timed gags are built (goalpost shoved back on "stretching" /
"pushing" / "post"); image-to-video can't hit a word.

## The Ink cast (Samir, 2026-11-10: "more team-theme rather than on Souheil")

Ink tells the story with a recurring team, not a Souheil caricature — he stays himself in
the A-roll. Model sheet: `public/souheil/_cast/ink-cast.png`; every Ink scene references it.
1. **The Engineer** — young woman, high ponytail, safety glasses on head, rolled sleeves.
2. **The Designer** — lanky, curly hair, round glasses, cardigan, sketchbook.
3. **The Senior Engineer** — stocky, bald, big grey beard, fleece vest, mug.
4. **The Project Manager** — thin, grey suit, square glasses, oversized clipboard. The foil.
5. **The Executive** — large, navy power suit, pearls, tiny phone. Approves the red tape.
The team are the innovators; the PM and Executive are the process. Nobody is a villain —
the system is.

Ink beats live in `edit.json → beatsByTheme.ink` (same words, own beats). The Ink kit in
`src/souheil/ink.tsx` draws everything on with roughjs: `InkList` (boxes, ticks on the word),
`gantt` (bars ink on as he lists planning), kicker `strikeAt` (scribble-out), `bulb` on a
statement (bulb inks on and lights), brush-stroke reveals on every scene, `actors` with a
run cycle + speed lines. Animated clips go in any art slot via `clip` + `clipSeconds`.

Rule of motion: **nothing on screen is a still for more than a beat.** Every art slot is a
clip, a layered performance, or is being drawn on.

## Themes

**Paper City** — the book cover's world: layered paper-cut, cream `#F6EED6`, mustard
`#F2AE16`, sage `#8FA69E`, charcoal `#2B2A27`. Bebas Neue display, Jost captions. Panels land
like sheets of paper (slight rotation, real shadow). Calm, intelligent — the book is woven in
by the look itself. Stars Souheil's caricature (`_character/paper.png`).

**Ink & Marker** — a professor at a whiteboard: black brush-pen, one mustard highlighter wash.
Caveat Brush display, Inter captions with a highlighter block. Panels wipe on left→right as if
inked live; stickers are cards on the page. Most explanatory; LinkedIn-native. Stars the
team cast (see above), fully animated: acting clips, drawn-on whiteboard layer, layered gags.

Rejected in storyboard (2026-11-10): *Bold Satire* (big-head cartoon, cobalt) — best
likeness and most thumb-stopping, but risked reading goofy for a Ph.D author. Revisit only if
Samir asks for a punchier TikTok cut.

Adding a theme: a `THEMES` entry in `src/souheil/theme.ts`, a `themes` entry (style prompt +
character path) in `scripts/souheil/themes.json`, a character sheet job, then panels.

## Short videos (35–55 s)

Scale density down: 1 hook, 1–2 statements, 2–4 cutaways, 1–2 splits/stickers, 1 list or
gantt. Videos 4–6 (2026-11-18) landed at 50–64 % face with no plain A-roll stretch over 3.3 s.

## Writing art prompts

- Describe the **scene and the joke**, not the style — `themes.json` appends the style,
  likeness rules and "no text".
- `withCharacter: true` for any panel he appears in. For other people (the project
  manager), say "a separate character, NOT the man from the reference".
- Stickers: "full body, isolated on a plain flat background, no scenery", `cutout: true`.
- Cutaways: say where to leave empty space (captions sit ~63 % down; a book chip ~80 %).
- For a layered gag: generate the full scene first, then two edits of it — "remove X and
  fill with background" (the plate) and "isolate only X on a plain background" (the mover).
- Ink scenes start with the cast prefix ("Using the five characters from the reference model
  sheet — keep each one's design exactly (…) — illustrate this scene: …"), with
  `refs: [_cast/ink-cast.png]`. Objects with no characters (a binder stack) drop the cast ref.
- nano-banana sneaks in text: podium numbers, calendar months. Say "blank, no numbers or
  letters" for any object that normally carries type.
- Some ideas won't draw. A balance scale with one item per pan failed three times, including
  a reference edit; the fix was a clearer acting picture (she hugs a film mountain, he offers
  a tiny camera). Change the picture, not the prompt wording.
- A letterboxed result (black bars baked into the image) is fixed with a reference edit:
  crop the bars, then "extend into a full-bleed 9:16 scene".
- `plateScale` also scales a clip (pivot bottom-centre); use ~1.15–1.3 when the art sits
  small in the frame. Don't use it if the top of the subject would crop.
- A mover landing on a target: measure the target in the plate (pixel search on the mustard
  wash), then set `to` = target x and feet y. v6's binders were s 0.34 to fall between two
  crouching characters onto the bulb.
- Seedance can repaint the whole background (the vault clip turned the page grey); add "the
  background stays plain off-white paper the whole time" and re-run.
- Review every image at contact-sheet size before using it. Re-roll faces that drift.

## Metaphor library (the book's world)

Reach for these before inventing new ones — repeated motifs make a series feel authored.

| Idea he expresses | Picture |
|---|---|
| Innovation / an idea | Glowing lightbulb (with a tiny skyline inside — the cover) |
| The large corporation | Paper skyline; a lumbering ocean liner; an elephant in a suit |
| Process for execution | Straight conveyor belt, identical boxes |
| Process for discovery | Lantern on a forking path into fog; a compass |
| Uncertainty | Fog, unmarked paths, a map with blank edges |
| Bureaucracy smothering ideas | Red tape round the lightbulb; a stamping machine |
| Stage-gates / moving targets | Goalpost shoved back by a project manager |
| Planning theatre | Gantt chart that keeps growing; a clipboard taller than the PM |
| Assumptions vs reality | A neat blueprint cracking; a thought bubble popping |
| Failure ambiguity (idea or process?) | Cracked bulb, him scratching his head |
| Startup vs incumbent | Speedboat vs tanker; a kayak darting past a cruise ship |
| Growth stifling disruption | A pot-bound plant; a giant too big for the doorway |
| Leaders challenging their own success | Sawing off the branch she sits on |
| Protecting today's revenue | Hugging a mountain of film rolls; tied to a money sack as a wave rises |
| Missing the shift | Admiring the old product through a telescope while the new one sprouts behind |
| Speed vs approval | Startup go-kart already gone while management stamps paperwork at the start line |
| Intentional innovation | A greenhouse nurturing a bulb seedling; the vault opened to the team |
| Ideas crushed by the organization | A binder stack dropping onto a glowing bulb in lurches |
