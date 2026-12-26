// Brings solved LeetCode problems back after a while, so the technique is remembered and not only seen once.
// Pure: the saved record is {title: {step, due}}, and due is a day such as 2026-12-29.
export const gaps=[3,7,21,60];
export const addDays=(day,n)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
/** First time solved: come back in three days. An existing plan is kept. */
export function firstSolved(saved,title,today){return saved[title]?saved:{...saved,[title]:{step:0,due:addDays(today,gaps[0])}}}
/** Solved again alone: wait longer. Needed the answer: start over with a short wait. */
export function reviewed(saved,title,today,alone){const step=alone?Math.min((saved[title]?.step??0)+1,gaps.length-1):0;return{...saved,[title]:{step,due:addDays(today,gaps[step])}}}
/** Problems that are due, longest waiting first. */
export function due(saved,today){return Object.entries(saved).filter(([,r])=>r.due<=today).sort((a,b)=>a[1].due<b[1].due?-1:a[1].due>b[1].due?1:0).map(([title])=>title)}
