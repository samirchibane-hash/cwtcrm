"""Bulb Busters delivery copy: prepend ONE frame of the designed cover (TikTok/Reels cover = frame 0),
delay the audio by that frame (33 ms), two-pass encode to ~23 MB (GHL upload cap is 25 MB).

Run from social/ (cwd):
  python3 scripts/stickman/cover-first-frame.py <episode.mp4> <cover.png> <out.mp4>

Render the cover first (from the bundle on the external drive, see pipeline.md):
  node_modules/.bin/remotion still <bundle> BulbBusters-Cover-EpNN out/stickman/covers/bulb-busters-epNN-cover.png
"""
import os, subprocess, sys, tempfile

FF = 'node_modules/.bin/remotion'
src, cover, out = sys.argv[1:4]
d = float(subprocess.check_output([FF, 'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).decode().split()[0])
vb = int((23.0 * 8 * 1024 * 1024 / (d + 0.04) - 160000) / 1000)
fc = "[1:v]scale=1080:1920,trim=end_frame=1,format=yuv420p[c];[0:v]format=yuv420p[v];[c][v]concat=n=2:v=1:a=0[out];[0:a]adelay=33|33[a]"
log = os.path.join(tempfile.gettempdir(), 'bb-cover-pass')
base = [FF, 'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-loop', '1', '-framerate', '30', '-t', '0.0334', '-i', cover, '-filter_complex', fc, '-map', '[out]', '-map', '[a]']
enc = ['-c:v', 'libx264', '-preset', 'slow', '-b:v', f'{vb}k', '-pix_fmt', 'yuv420p', '-passlogfile', log]
for p, tail in ((1, ['-c:a', 'aac', '-f', 'mp4', os.devnull]), (2, ['-c:a', 'aac', '-b:a', '160k', '-map_metadata', '-1', '-movflags', '+faststart', out])):
    r = subprocess.run(base + enc + ['-pass', str(p)] + tail, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-1200:]); sys.exit(1)
size = os.path.getsize(out)
print(out, size, 'bytes', '(OK for GHL)' if size < 25 * 1024 * 1024 else '(TOO BIG for GHL)')
