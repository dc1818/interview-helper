// What comes next in a 45-minute SQL session: solved problems that are due, then new ones. Pure, so it can be tested.
// Which new problem it is, and when harder ones open, is decided in practice-path.js, as for the LeetCode problems.
import {next} from './practice-path.js';import {due} from './problem-reviews.js';
export const sessionMinutes=45,dailyMinutes=15;
const cost={Easy:[10,5],Medium:[15,10],Hard:[25,15]};
/** Planned minutes for a problem, the first time or again from memory. */
export const minutes=(p,again)=>cost[p.level][again?1:0];
/** used: minutes so far today. again: how many of them went to old problems. Returns {p,again,minutes}, or null when the time is up. */
export function step(problems,solved,saved,today,{used=0,again=0}={}){
  const left=sessionMinutes-used,waiting=due(saved,today).map(t=>problems.find(p=>p.title===t)).filter(Boolean),old=waiting[0];
  // Old ones get up to half of the time. With eight or more waiting, they get all of it.
  if(old){const m=minutes(old,true);if(m<=left&&(waiting.length>=8||again+m<=sessionMinutes/2))return{p:old,again:true,minutes:m}}
  const p=next(problems,solved,saved,problems.filter(solved).length);
  if(p&&minutes(p)<=left)return{p,again:false,minutes:minutes(p)};
  return old&&minutes(old,true)<=left?{p:old,again:true,minutes:minutes(old,true)}:null;
}
