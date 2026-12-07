// Copy to a scratch folder with env.mjs and run there; it reads/writes files in cwd. Videos 4–6 batch, 2026-11-18.
import fs from 'node:fs';import {H} from './env.mjs';
const out={};
for (const s of [4,5,6]) {
  const f=`souheil-${s}-social.mp4`;const size=fs.statSync(f).size;if(size>=25*1024*1024) throw new Error(f+' too big '+size);
  const fd=new FormData();fd.append('file',new Blob([fs.readFileSync(f)],{type:'video/mp4'}),`souheil-${s}.mp4`);fd.append('name',`Souheil ${s} - Ink - 1080x1920.mp4`);
  const r=await fetch('https://services.leadconnectorhq.com/medias/upload-file',{method:'POST',headers:H,body:fd});const t=await r.text();console.log(s,r.status,t.slice(0,300));
  try{out[s]=JSON.parse(t)}catch{}
}
fs.writeFileSync('uploads.json',JSON.stringify(out,null,1));
