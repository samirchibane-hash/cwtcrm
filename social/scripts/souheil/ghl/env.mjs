import fs from 'node:fs';
export const env=Object.fromEntries(fs.readFileSync('/Users/samir/CWT/.env','utf8').split('\n').filter(l=>/^[A-Z_]+=/.test(l)).map(l=>{const i=l.indexOf('=');return [l.slice(0,i),l.slice(i+1).trim().replace(/^["']|["']$/g,'')]}));
export const LOC=env.GHL_LOCATION_ID;
export const H={Authorization:`Bearer ${env.GHL_ACCESS_TOKEN}`,Version:'2021-07-28',Accept:'application/json'};
export const api=async(path,opt={})=>{const r=await fetch('https://services.leadconnectorhq.com'+path,{...opt,headers:{...H,...(opt.headers||{})}});const t=await r.text();let j;try{j=JSON.parse(t)}catch{j=t};return {status:r.status,body:j};};
