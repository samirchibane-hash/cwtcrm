// Copy to a scratch folder with env.mjs and run there; it reads/writes files in cwd. Videos 4–6 batch, 2026-11-18.
import fs from 'node:fs';import {api,LOC} from './env.mjs';
const up=JSON.parse(fs.readFileSync('uploads.json'));
const FB='6ac6d390cf68342f29b2371d_nntNk5NPhtlwa19tf5Z5_1520297664491719_page';
const TT='6afe5d01e42f8dda3d2ace43_nntNk5NPhtlwa19tf5Z5_000XkaJePKKSL8KaAvp0yK3IY1yOGn8CSSg_business';
const YT='6afe5644a2cf7f6410df1981_nntNk5NPhtlwa19tf5Z5_UCpCvADuu6om2N-PQ1WPLFRg_profile';
const USER='AKxoD7lQHRRC5nCuFpxI';
const AMAZON='https://www.amazon.com/dp/B0FMYWZ9RT';
// Every 3 days from Thu Nov 19. ET = UTC-5. FB 9:00 AM, YT 12:00 PM, TikTok 7:00 PM ET.
const days={4:'2026-11-19',5:'2026-11-22',6:'2026-11-25'};
const at=(d,hUtc)=>{const t=new Date(`${d}T00:00:00Z`);t.setUTCHours(hUtc);return t.toISOString();};
const C={
4:{fb:`Most companies don't fail at innovation because they lack talent, technology or money.

They fall into what I call the leadership trap.

We promote leaders because they're excellent at running the existing business. They know the products, the market, the customers, the processes. Then we ask them to challenge the very business model that made them successful.

Kodak invented one of the first digital cameras, and its leadership had to weigh that against protecting revenue from film. Nokia was the leader in mobile phones and didn't see the shift from phone-making to a software ecosystem.

Have you seen the leadership trap where you work?

#Leadership #Innovation`,
 tt:`The leadership trap: why great leaders end up blocking innovation (Kodak & Nokia) #leadership #innovation #businesstok #ceo #kodak`,
 ytTitle:`The Leadership Trap: Why Great Leaders Block Innovation`,
 yt:`Kodak invented one of the first digital cameras. Nokia was the leader in mobile phones. The challenge wasn't intelligence, technology or resources, it was leadership so tied to today's revenue it couldn't see disruption.

Souheil Benzerrouk, Ph.D, engineer, CEO and author of Too Big to Innovate.

#Shorts #Leadership #Innovation`},
5:{fb:`The future doesn't wait for your annual strategy meeting.

By the time a large company recognizes a new technology, studies it, forms a committee, builds a business case and gets approval, a smaller competitor may already be on version 3.

The advantage today isn't size or resources. It's the distance between seeing something and acting on it.

The companies that win treat strategy as a daily behavior. They see a signal from the customer, they test it. A new technology emerges, they try it. A product fails, they address it.

How long does it take your company to go from "interesting" to "let's try it"?

#Strategy #Innovation`,
 tt:`Your competitor is on version 3 while you're still in committee. #strategy #innovation #businesstok #startup #leadership`,
 ytTitle:`Why Small Competitors Beat Big Companies (It's Not Size)`,
 yt:`The future doesn't wait for your annual strategy meeting. The advantage today is the distance between seeing something and acting on it.

Souheil Benzerrouk, Ph.D, engineer, CEO and author of Too Big to Innovate.

#Shorts #Strategy #Innovation`},
6:{fb:`Can large companies innovate again?

As organizations grow, they naturally become slower and more risk-averse. Does that mean they're destined to stop innovating? Absolutely not. That's why I wrote Too Big to Innovate.

But innovation has to become intentional. You can't just tell people to start innovating. You have to create the environment where innovation can survive:
→ Smaller teams with more autonomy
→ A separate process for early-stage projects
→ Leaders and managers who can spend funds on experimentation
→ And most importantly, room for experiments to fail

Large companies have the resources. The question is whether they make them available to support innovation, or let ideas be crushed by the weight of the organization itself.

What would make your company more innovative tomorrow?

#Innovation #Leadership`,
 fbComment:`If you want to go deeper, Too Big to Innovate is on Amazon: ${AMAZON}`,
 tt:`Can big companies still innovate? Yes, but only on purpose. #innovation #leadership #businesstok #corporate #businessbooks`,
 ytTitle:`Can Large Companies Innovate Again?`,
 yt:`Big companies get slower and more risk-averse, but they're not destined to stop innovating. Innovation has to become intentional: autonomy for smaller teams, a separate process for early-stage projects, funds for experimentation, and room for experiments to fail.

Too Big to Innovate by Souheil Benzerrouk, Ph.D: ${AMAZON}

#Shorts #Innovation #Leadership`},
};
const results=[];
for (const s of [4,5,6]) {
  const media=[{url:up[s].url,type:'video/mp4'}];const c=C[s];const d=days[s];
  const posts=[
    {label:'facebook',accountIds:[FB],summary:c.fb,scheduleDate:at(d,14),...(c.fbComment?{followUpComment:c.fbComment}:{})},
    {label:'youtube',accountIds:[YT],summary:c.yt,scheduleDate:at(d,17),youtubePostDetails:{title:c.ytTitle,type:'short'}},
    {label:'tiktok',accountIds:[TT],summary:c.tt,scheduleDate:at(d,24),tiktokPostDetails:{privacyLevel:'PUBLIC_TO_EVERYONE',enableComment:true,enableDuet:true,enableStitch:true,videoDisclosure:true,promoteYourBrand:true,promoteOtherBrand:false}},
  ];
  for (const {label,...p} of posts) {
    const body={...p,userId:USER,type:'post',status:'scheduled',media};
    const r=await api(`/social-media-posting/${LOC}/posts`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const id=r.body?.results?.post?._id;
    console.log(`v${s} ${label.padEnd(8)} ${p.scheduleDate} → HTTP ${r.status} ${id??JSON.stringify(r.body).slice(0,300)}`);
    results.push({video:s,label,id,status:r.status,scheduleDate:p.scheduleDate});
  }
}
fs.writeFileSync('scheduled.json',JSON.stringify(results,null,1));
