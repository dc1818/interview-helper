// The web development lessons beyond the course: every example, exercise and answer is right.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {gapLessons} from '../assets/web-gaps-data.js';import {webLessons,solutionFiles} from '../assets/web-lessons-data.js';import {techniqueLessons} from '../assets/technique-lessons-data.js';import {topicLessons} from '../assets/topic-lessons-data.js';
import {program,readResults} from '../assets/lesson-runner.js';import {run as runPython,skip as noPython} from './sql-runner.mjs';
const Async=Object.getPrototypeOf(async function(){}).constructor,html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').replace(/\r/g,'');
async function run(code,ms=15){let out='';const say=(...a)=>{out+=a.map(x=>typeof x==='string'?x:Array.isArray(x)?JSON.stringify(x):String(x)).join(' ')+'\n'};await new Async('console',code)({log:say,error:say,warn:say});await new Promise(r=>setTimeout(r,ms));return out}
const value=name=>Function(html.match(new RegExp('^const '+name+'=.*;$','m'))[0]+';return '+name)();
test('added lessons stand behind the course, so saved progress keeps its meaning',()=>{
  const course=value('odinLessons'),n=course.length-gapLessons.length;assert.equal(n,53);assert.deepEqual(course.slice(n).map(l=>[l.title,l.stage]),gapLessons.map(l=>[l.title,l.stage]));
  const all=[...course.map(l=>l.title),...techniqueLessons.map(l=>l.title),...topicLessons.map(l=>l.title)];assert.equal(new Set(all).size,all.length);
  const stages=value('odinStages');for(const l of course.slice(n))if(l.stage>11)assert.ok(stages[l.stage][2].includes(l.title));
});
for(const l of gapLessons)test(l.title+': examples and exercise are right',async()=>{
  const t=l.task;assert.ok(t.goal.length<90&&t.todo.length>=2&&(t.example||t.look)&&t.hint&&l.words.length>=3&&l.question&&l.answer);
  for(const s of l.steps){assert.equal(new Set(s.options).size,3);assert.ok(s.options[s.answer]&&s.because);if(s.js)assert.equal((await run(s.code)).trim(),s.options[s.answer],s.code)}
  for(const c of t.checks)assert.ok(c.name&&(t.python||'want' in c));
  if(t.page||t.python||t.types)return; // the browser test runs pages and types, and the Python test below runs Python
  const results=async(files,checks=t.checks)=>readResults(await run(program({...t,checks},files))).results;
  assert.deepEqual((await results(solutionFiles(l))).filter(r=>!r.ok),[]);assert.ok((await results(t.files)).some(r=>!r.ok));
  const lines=t.example.split('\n'),checks=[],want=[];lines.forEach((line,i)=>{const m=line.match(/^(.*); \/\/ (.+)$/);if(m){checks.push({run:[...lines.slice(0,i),m[1]].join('\n')});want.push(m[2])}});
  assert.ok(want.length);assert.deepEqual((await results(solutionFiles(l),checks)).map(r=>r.error||r.got),want);
});
test('Python lessons: examples, exercises and answers are right',{skip:noPython},()=>{
  const list=gapLessons.filter(l=>l.task.python),steps=list.flatMap(l=>l.steps).filter(s=>s.py);assert.equal(list.length,4);
  const say='import io,contextlib\ndef solve(code):\n    out = io.StringIO()\n    with contextlib.redirect_stdout(out):\n        exec(code, {"__name__": "builtins"})\n    return out.getvalue().strip()';
  runPython([{code:say,tests:steps.map(s=>({name:s.say,args:[s.code],expected:s.options[s.answer]}))}])[0].tests.forEach(t=>assert.ok(t.passed,t.name+' gave '+t.actual+t.error));
  const job=(t,code)=>({code,tests:t.checks,function:t.starter.match(/def (\w+)/)[1]});
  runPython(list.map(l=>job(l.task,l.task.solution))).forEach((r,i)=>{assert.equal(r.error,undefined,r.error);assert.deepEqual(r.tests.filter(t=>!t.passed),[],list[i].title)});
  runPython(list.map(l=>job(l.task,l.task.starter))).forEach((r,i)=>assert.ok(r.error||r.tests.some(t=>!t.passed),list[i].title));
  for(const {title,task:t} of list){const lines=t.example.split('\n').map(x=>x.match(/^(.*?)  # (.+)$/));assert.ok(lines.every(Boolean),title);const r=runPython([{code:t.solution+'\ndef solve():\n    return ['+lines.map(m=>m[1]).join(',')+']',tests:[{name:'x',args:[],expected:null}]}])[0];assert.equal(r.tests[0].actual,'['+lines.map(m=>m[2]).join(', ')+']',title)}
});
test('answers are not always in the same place, or always the longest',()=>{const n=[0,0,0],steps=gapLessons.flatMap(l=>l.steps);let longest=0;steps.forEach(s=>{n[s.answer]++;const L=s.options.map(o=>o.length);if(L[s.answer]>Math.max(...L.filter((_,j)=>j!==s.answer))*1.6&&Math.max(...L)>25)longest++});assert.ok(Math.min(...n)>=30,n.join());assert.ok(longest<steps.length/4,longest+' of '+steps.length)});
