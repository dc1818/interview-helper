import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {topicLessons,topicPlan} from '../assets/topic-lessons-data.js';import {webLessons} from '../assets/web-lessons-data.js';import {techniqueLessons} from '../assets/technique-lessons-data.js';import {program,readResults} from '../assets/lesson-runner.js';import {run as runPython,skip as noPython} from './sql-runner.mjs';
const Async=Object.getPrototypeOf(async function(){}).constructor,html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').replace(/\r/g,'');
async function run(code){let out='';const say=(...a)=>{out+=a.map(x=>typeof x==='string'?x:String(x)).join(' ')+'\n'};await new Async('console',code)({log:say,error:say,warn:say});return out}
const checked=async(t,code,checks=t.checks)=>readResults(await run(program({...t,checks},{'main.js':code}))).results;
test('the daily list has every written topic, in the planned order, and no title is used twice',()=>{
  assert.equal(topicLessons.length,topicPlan.flatMap(p=>p[1]).length);const daily=JSON.parse(html.match(/const topicTitles=(\[.*?\]);/)[1]),plan=topicPlan.flatMap(p=>p[1]);assert.deepEqual(daily,topicLessons.map(l=>l.title));assert.deepEqual(plan.slice(0,daily.length),daily);
  const all=[...plan,...webLessons.map(l=>l.title),...techniqueLessons.map(l=>l.title)];assert.equal(new Set(all).size,all.length);
});
test('a topic takes its time from web development, and no day gets longer',()=>{
  const days=Function(html.match(/const weekdays=\[[\s\S]*?\n\];/)[0]+';return weekdays')();
  assert.deepEqual(days.map(d=>d.tasks.reduce((n,t)=>n+t[0],0)),[120,120,120,120,120,150,0]);for(const d of days)assert.equal(d.minutes,d.tasks.reduce((n,t)=>n+t[0],0));
  for(const i of [1,3])assert.deepEqual(days[i].tasks.map(t=>[t[0],t[3]]),[[15,'srs'],[30,'odin'],[30,'topic'],[45,'code']]);assert.deepEqual(days[5].tasks.map(t=>t[3]),['srs','sql','odin','topic']);assert.deepEqual(days.map(d=>d.tasks.some(t=>t[3]==='code')),[true,true,true,true,true,false,false]);
});
for(const l of topicLessons)test(l.title+': examples, checks and answers are right',async()=>{
  const t=l.task;assert.ok(t.goal.length<90&&t.todo.length>=2&&(t.example||t.look)&&l.links.length&&l.words.length>=3&&l.category);
  for(const s of l.steps){assert.equal(new Set(s.options).size,3);if(!s.ask&&!s.sql&&!s.py)assert.equal((await run(s.code)).trim(),s.options[s.answer])}
  if(t.sql||t.python)return; // sql.test.mjs and the Python test below run these
  if(t.story){for(const c of t.checks){assert.equal(c.got(t.solution),c.want,c.name);assert.ok(c.did&&c.tip)}const none=t.checks.filter(c=>c.got({})!==c.want);assert.ok(none.length>=2);return}
  const good=await checked(t,t.solution);assert.deepEqual(good.filter(r=>!r.ok),[]);assert.equal(good.length,t.checks.length);assert.ok((await checked(t,t.files['main.js'])).some(r=>!r.ok));
  const lines=t.example.split('\n'),checks=[],want=[];lines.forEach((line,i)=>{const m=line.match(/^(.*); \/\/ (.+)$/);if(m){checks.push({run:[...lines.slice(0,i),m[1]].join('\n')});want.push(m[2])}});
  assert.deepEqual((await checked(t,t.solution,checks)).map(r=>r.error||r.got),want);
});
test('Python lessons: examples, exercises, hints and answers are right',{skip:noPython},()=>{
  const list=topicLessons.filter(l=>l.task.python);assert.ok(list.length>=40);
  const steps=topicLessons.flatMap(l=>l.steps).filter(s=>s.py),say='import io,contextlib\ndef solve(code):\n    out = io.StringIO()\n    with contextlib.redirect_stdout(out):\n        exec(code, {"__name__": "x"})\n    return out.getvalue().strip()';
  runPython([{code:say,tests:steps.map(s=>({name:s.say,args:[s.code],expected:s.options[s.answer]}))}])[0].tests.forEach(t=>assert.ok(t.passed,t.name+' gave '+t.actual));
  const job=(t,code)=>({code,tests:t.checks,function:t.starter.match(/def (\w+)/)[1]});
  runPython(list.map(l=>job(l.task,l.task.solution))).forEach((r,i)=>{assert.equal(r.error,undefined,list[i].title+': '+r.error);assert.deepEqual(r.tests.filter(t=>!t.passed),[],list[i].title);assert.equal(r.tests.length,list[i].task.checks.length)});
  runPython(list.map(l=>job(l.task,l.task.starter))).forEach((r,i)=>assert.ok(r.error||r.tests.some(t=>!t.passed),list[i].title+' passes before anything is written'));
  for(const {title,task:t} of list){const lines=t.example.split('\n').map(x=>x.match(/^(.*?)  # (.+)$/));assert.ok(lines.every(Boolean),title);const r=runPython([{code:t.solution+'\ndef solve():\n    return ['+lines.map(m=>m[1]).join(',')+']',tests:[{name:'x',args:[],expected:null}]}])[0];assert.equal(r.tests[0].actual,'['+lines.map(m=>m[2]).join(', ')+']',title)}
});
test('answers are not always in the same place',()=>{const n=[0,0,0];topicLessons.flatMap(l=>l.steps).forEach(s=>n[s.answer]++);assert.ok(Math.min(...n)>=6,n.join())});
