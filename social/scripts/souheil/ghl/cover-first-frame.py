"""Delivery copy for posting: prepend ONE frame of the drawn hook card (TikTok's cover is frame 0),
delay audio 33 ms, two-pass encode to ~23 MB (GHL API upload cap is 25 MB).

Copy this file to a scratch folder and run it from social/ (cwd): it writes into its OWN folder
and expects cover-<slug#>-<t>.jpg there. Grab the cover first:
  node_modules/.bin/remotion ffmpeg -ss 1.8 -i out/souheil/souheil-N-ink-1080x1920.mp4 -frames:v 1 -q:v 2 <scratch>/cover-N-1.8.jpg
Edit the (video, cover time) list below per batch.
"""
import subprocess,sys,os
S=os.path.dirname(os.path.abspath(__file__));FF='node_modules/.bin/remotion'
for s,t in ((4,'1.8'),(5,'1.8'),(6,'1.2')):
  f=f'out/souheil/souheil-{s}-ink-1080x1920.mp4';c=f'{S}/cover-{s}-{t}.jpg';o=f'{S}/souheil-{s}-social-cover.mp4'
  d=float(subprocess.check_output([FF,'ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]).decode().split()[0])
  vb=int((23.0*8*1024*1024/(d+0.04)-160000)/1000)
  fc="[1:v]scale=1080:1920,trim=end_frame=1,format=yuv420p[c];[0:v]format=yuv420p[v];[c][v]concat=n=2:v=1:a=0[out];[0:a]adelay=33|33[a]"
  base=[FF,'ffmpeg','-hide_banner','-loglevel','error','-y','-i',f,'-loop','1','-framerate','30','-t','0.0334','-i',c,'-filter_complex',fc,'-map','[out]']
  enc=['-c:v','libx264','-preset','slow','-b:v',f'{vb}k','-passlogfile',f'{S}/pc{s}']
  r=subprocess.run(base+['-map','[a]','-c:a','aac']+enc+['-pass','1','-f','mp4','/dev/null'],capture_output=True,text=True)
  if r.returncode: print(r.stderr[-800:]);sys.exit(1)
  r=subprocess.run(base+['-map','[a]','-map_metadata','-1']+enc+['-pass','2','-c:a','aac','-b:a','160k','-movflags','+faststart',o],capture_output=True,text=True)
  if r.returncode: print(r.stderr[-800:]);sys.exit(1)
  subprocess.run([FF,'ffmpeg','-hide_banner','-loglevel','error','-y','-i',o,'-frames:v','1','-vf','scale=-1:400',f'{S}/check-{s}.jpg'])
  dd=subprocess.check_output([FF,'ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o]).decode().split()[0]
  print(s,os.path.getsize(o),'bytes',dd,'s (src',round(d,3),')')
from PIL import Image
a=[Image.open(f'{S}/check-{s}.jpg') for s in (4,5,6)];cv=Image.new('RGB',(sum(i.width for i in a),400));x=0
for i in a: cv.paste(i,(x,0));x+=i.width
cv.save(f'{S}/firstframes.jpg')
