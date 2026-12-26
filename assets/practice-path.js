// Decides which LeetCode problem comes next, from what the learner solved and still remembers. Pure, so it can be tested.
// Harder problems wait until the easier ones of the same technique were remembered. Well-known ones drop out.
/** For how many days a problem was remembered. Solving it right away counts as three. */
export const remembered=r=>Math.max(r?.kept??([0,3,7,21][r?.step]||0),r?.clean?3:0);
const byGroup=(problems,p,stage)=>problems.filter(q=>q.group===p.group&&q.stage===stage);
/** Easy problems that aren't needed: a medium one of the same technique was solved right away. */
export function skippable(problems,p,solved,saved){
  return p.level==='Easy'&&!solved(p)&&problems.some(q=>q.group===p.group&&q.level!=='Easy'&&solved(q)&&saved[q.title]?.clean);
}
/** Whether the learner is ready for a problem. */
export function open(problems,p,solved,saved){
  if(p.stage===1||solved(p))return true;
  const best=(stage,days)=>problems.filter(q=>q.group===p.group&&q.stage<=stage&&solved(q)&&remembered(saved[q.title])>=days).length;
  if(p.stage===2)return byGroup(problems,p,1).every(q=>solved(q)||skippable(problems,q,solved,saved))&&best(1,3)>=1;
  const second=byGroup(problems,p,2);
  if(p.stage===3)return second.some(solved)&&best(2,7)>=1;
  return second.some(solved)&&best(3,7)>=2;
}
/** The next new problem, or null when all are solved. Every other one is a harder one, once some are open. */
export function next(problems,solved,saved,count){
  const left=problems.filter(p=>!solved(p)&&!skippable(problems,p,solved,saved)),ready=left.filter(p=>open(problems,p,solved,saved));
  const basics=ready.filter(p=>p.stage===1),harder=ready.filter(p=>p.stage>1).sort((a,b)=>a.stage-b.stage);
  // If nothing is ready yet, the easiest one still waiting is better than nothing.
  return(count%2?harder[0]||basics[0]:basics[0]||harder[0])||left.sort((a,b)=>a.stage-b.stage)[0]||null;
}
