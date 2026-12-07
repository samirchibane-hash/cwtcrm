"""
Split a multi-sound SFX take on its silences, and report each sound's onset.
  python3 scripts/stickman/sfx-split.py <take.mp3> name1 name2 …   → <dir>/<name>.mp3 (onset trimmed to ~0)
  python3 scripts/stickman/sfx-split.py <take.mp3>                 → just print segments
Uses Remotion's bundled ffmpeg (npx remotion ffmpeg). Sound-design rule: every SFX file
starts on its transient, so `at:` in an episode is the moment of the hit.
"""
import array, os, subprocess, sys, tempfile, wave

src, names = sys.argv[1], sys.argv[2:]
def ff(*a):
    subprocess.run(['npx', 'remotion', 'ffmpeg', '-v', 'error', '-y', *a], check=True, cwd=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
tmp = tempfile.mktemp(suffix='.wav')
ff('-i', os.path.abspath(src), '-ac', '1', '-ar', '16000', '-f', 'wav', tmp)
w = wave.open(tmp); n = w.getnframes(); data = array.array('h', w.readframes(n)); w.close(); os.remove(tmp)
hop = 160  # 10 ms
rms = [(sum(x * x for x in data[i:i + hop]) / hop) ** 0.5 for i in range(0, len(data) - hop, hop)]
peak = max(rms) or 1
th = peak * 0.06
segs, on, quiet = [], None, 0
for i, r in enumerate(rms):
    if r > th:
        if on is None: on = i
        quiet = 0
    elif on is not None:
        quiet += 1
        if quiet > 25:  # 250 ms of quiet closes a sound
            segs.append((on, i - quiet + 1)); on = None
if on is not None: segs.append((on, len(rms)))
segs = [s for s in segs if s[1] - s[0] >= 5]
for i, (a, b) in enumerate(segs): print(f'  seg {i}: {a/100:.2f}–{b/100:.2f}s')
for name, (a, b) in zip(names, segs):
    out = os.path.join(os.path.dirname(os.path.abspath(src)), f'{name}.mp3')
    ff('-ss', f'{max(0, a/100 - 0.01):.3f}', '-t', f'{(b - a)/100 + 0.2:.3f}', '-i', os.path.abspath(src), out)
    print('  →', name)
