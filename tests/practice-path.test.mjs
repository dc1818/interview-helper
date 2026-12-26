// What comes next, and a simulated learner who studies for a long time.
import test from 'node:test';import assert from 'node:assert/strict';
import {open,next,remembered,skippable} from '../assets/practice-path.js';import {problems} from '../assets/algorithm-problems.js';import * as R from '../assets/problem-reviews.js';
const at=t=>problems.find(p=>p.title===t),has=set=>p=>set.has(p.title),group=(g,stage)=>problems.filter(p=>p.group===g&&p.stage===stage);
test('every technique starts with three problems, and harder ones wait',()=>{
  for(const g of new Set(problems.map(p=>p.group)))assert.equal(group(g,1).length,3,g);
  const none=()=>false;assert.deepEqual(new Set(problems.filter(p=>open(problems,p,none,{})).map(p=>p.stage)),new Set([1]));assert.equal(next(problems,none,{},0).title,'Two Sum');
});
test('a harder problem opens when its technique is remembered',()=>{
  const g='Two pointers',solved=new Set(group(g,1).map(p=>p.title)),t=[...solved],p=at('Container With Most Water');
  assert.equal(open(problems,p,has(solved),{[t[0]]:{step:0,kept:0}}),false);assert.equal(open(problems,p,has(solved),{[t[0]]:{step:1,kept:3}}),true);assert.equal(open(problems,p,has(solved),{[t[0]]:{step:1,kept:0,clean:true}}),true,'solved right away counts');
  const mixed=at('Palindromic Substrings'),hard=at('Trapping Rain Water');solved.add(p.title);
  assert.equal(open(problems,mixed,has(solved),{[t[0]]:{kept:3}}),false);assert.equal(open(problems,mixed,has(solved),{[t[0]]:{kept:7}}),true);
  assert.equal(open(problems,hard,has(solved),{[t[0]]:{kept:7}}),false);assert.equal(open(problems,hard,has(solved),{[t[0]]:{kept:7},[t[1]]:{kept:7}}),true);
});
test('easy problems are left out when a medium one went well right away',()=>{const s=new Set(['Longest Substring Without Repeating Characters']),easy=at('Maximum Average Subarray I');assert.equal(skippable(problems,easy,has(s),{[[...s][0]]:{clean:true}}),true);assert.equal(skippable(problems,easy,has(s),{[[...s][0]]:{clean:false}}),false);assert.equal(remembered(undefined),0)});
test('a new problem added later appears by itself',()=>{const all=new Set(problems.map(p=>p.title)),saved=Object.fromEntries([...all].map(t=>[t,{kept:60,known:true}])),more=[...problems,{title:'New',group:'Heaps',level:'Hard',stage:4}];assert.equal(next(problems,has(all),saved,0),null);assert.equal(next(more,has(all),saved,0).title,'New')});
// Two learners: one remembers most things, one often needs the answer. New problems on three days a week, one review a day, none on Sunday.
function study(miss,cleanEvery,week=[1,3,5]){
  let saved={},solved=new Set(),count=0,seed=7,worst=0,finished=0,stages=[];const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const review=(t,day)=>{const alone=random()>miss;saved=R.reviewed(saved,t,day,alone);if(alone)saved=R.covered(saved,easier(at(t)),day)},easier=p=>problems.filter(q=>q.group===p.group&&(q.stage<p.stage||q.stage===p.stage&&q.level==='Easy'&&p.level!=='Easy')).map(q=>q.title);
  for(let i=0;i<900;i++){const day=R.addDays('2027-01-04',i),w=(i+1)%7;if(!w)continue;let due=R.due(saved,day);worst=Math.max(worst,due.length);
    if(week.includes(w)){const p=due.length>=8?null:next(problems,has(solved),saved,count);if(p){const clean=random()<cleanEvery;solved.add(p.title);stages.push(p.stage);saved=R.firstSolved(saved,p.title,day,clean);if(clean)saved=R.covered(saved,easier(p),day)}else if(due.length)review(due[0],day);count++;if(!next(problems,has(solved),saved,0)&&!finished)finished=i}
    due=R.due(saved,day);if(due.length)review(due[0],day)}
  return{finished,worst,stages,solved:solved.size,known:Object.values(saved).filter(r=>r.known).length};
}
for(const [name,miss,clean] of [['remembers well',.1,.4],['often needs the answer',.4,.05]])for(const week of [[1,3,5],[1,2,3,4,5]])test(`a learner who ${name}, ${week.length} days a week, gets through everything without a pile of reviews`,t=>{
  const r=study(miss,clean,week);t.diagnostic(JSON.stringify({weeks:Math.round(r.finished/7),worst:r.worst,solved:r.solved,known:r.known}));
  assert.ok(r.finished>0,'finished');assert.ok(r.worst<=20,'at most '+r.worst+' waiting');assert.ok(r.known>=r.solved*.6,r.known+' known');
  const half=r.stages.length/2,average=x=>x.reduce((a,b)=>a+b,0)/x.length;assert.ok(average(r.stages.slice(half))>average(r.stages.slice(0,half)),'it gets harder');
});
