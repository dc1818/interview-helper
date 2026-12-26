// Brings solved LeetCode problems back after a while, so the technique is remembered and not only seen once.
// Pure: the saved record is {title: {step, due, kept, clean, known}}. due is a day such as 2026-12-29, or null once a problem is known.
// kept is the longest wait after which it was still remembered. clean means it was solved right away the first time.
export const gaps=[3,7,21,60];
export const addDays=(day,n)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const plan=(day,step,more)=>({step,due:addDays(day,gaps[step]),...more});
/** First time solved: come back in three days, or in seven if it went well right away. An existing plan is kept. */
export function firstSolved(saved,title,today,clean=false){return saved[title]?saved:{...saved,[title]:plan(today,clean?1:0,{kept:0,clean})}}
/** Solved again alone: wait longer, and after 60 days it is known and stays away. Needed the answer: start over. */
export function reviewed(saved,title,today,alone){
  const r=saved[title]||{step:0},put=x=>({...saved,[title]:x});if(!alone)return put(plan(today,0,{kept:0,clean:false}));
  const kept=Math.max(r.kept||0,gaps[r.step]);if(r.step===gaps.length-1)return put({step:r.step,due:null,kept,clean:!!r.clean,known:true});
  return put(plan(today,r.step+1,{kept,clean:!!r.clean}));
}
/** A harder problem of the same technique, solved without help, also counts as practice for the easier ones that are due soon.
 *  Not for one that was solved today: without a pause in between, nothing was remembered. */
export function covered(saved,titles,today){
  const next={...saved},soon=addDays(today,7);
  for(const t of titles){const r=saved[t];if(r?.due&&r.due<=soon&&r.step<gaps.length-1&&r.due!==addDays(today,gaps[r.step]))next[t]={...r,...plan(today,r.step+1)}}
  return next;
}
/** Problems that are due, longest waiting first. */
export function due(saved,today){return Object.entries(saved).filter(([,r])=>r.due&&r.due<=today).sort((a,b)=>a[1].due<b[1].due?-1:a[1].due>b[1].due?1:0).map(([title])=>title)}
