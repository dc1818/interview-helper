// The back-end lessons: every example, starter and answer runs on the practice server.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {serverLessons} from '../assets/server-lessons-data.js';import {program,readResults} from '../assets/lesson-runner.js';import {solutionFiles} from '../assets/web-lessons-data.js';
import {sqlJob} from '../assets/sql-tasks.js';import {run as runPython,skip as noPython} from './sql-runner.mjs';import {runServer} from './server-lab.mjs';
const Async=Object.getPrototypeOf(async function(){}).constructor,html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').replace(/\r/g,'');
async function run(code){let o='';const say=(...a)=>{o+=a.map(x=>typeof x==='string'?x:JSON.stringify(x)??String(x)).join(' ')+'\n'};await new Async('console',code)({log:say,error:say,warn:say});await new Promise(r=>setTimeout(r,20));return o}
test('back-end lessons match the course, in order',()=>{const course=Function(html.match(/^const odinLessons=.*;$/m)[0]+';return odinLessons')();assert.deepEqual(serverLessons.map(l=>l.title),course.slice(22,22+serverLessons.length).map(l=>l.title))});
for(const l of serverLessons)test(l.title+': examples and exercise are right',async()=>{
  const t=l.task;assert.ok(l.words.length>=3&&l.links.length&&l.question&&l.answer);assert.ok(t.goal.length<90&&t.todo.length>=2,'goal');
  for(const s of l.steps){assert.equal(new Set(s.options).size,3);assert.ok(s.options[s.answer]&&s.because,s.say);
    if(s.js)assert.equal((await run(s.code)).trim(),s.options[s.answer],s.code);
    if(s.visit){const [name]=Object.keys(s.files||{}).filter(n=>/^(app|index)\.js$/.test(n)),r=await runServer({env:{},...s.with,checks:[{name:'x',did:'x',run:(/const s=/.test(s.visit)?'':'const s=await start();\n')+s.visit,want:0}]},{...(name?{}:{'app.js':s.code}),...s.files});assert.equal(r.results[0].error||r.results[0].got,s.options[s.answer],s.code)}}
  if(t.story||t.sql)return;
  if(!t.server){const good=readResults(await run(program(t,solutionFiles(l)))).results;assert.deepEqual(good.filter(r=>!r.ok),[]);assert.ok(readResults(await run(program(t,t.files))).results.some(r=>!r.ok));return}
  for(const c of t.checks)assert.ok(c.did&&'want' in c,c.name);
  const good=await runServer(t,t.solution);assert.deepEqual(good.results.map((r,i)=>[t.checks[i].name,r.ok||r.error||r.got]),t.checks.map(c=>[c.name,true]));if(t.preview)assert.ok(good.page,'no page to show');
  const start=await runServer(t,t.files);assert.ok(start.results.some(r=>!r.ok),'the starter already passes');
});
test('SQL steps and exercises are right',{skip:noPython},()=>{
  const sql=serverLessons.filter(l=>l.task.sql),steps=serverLessons.flatMap(l=>l.steps).filter(s=>s.sql);
  const job=(t,code)=>sqlJob(t,code);
  runPython(steps.map(s=>job({tables:s.tables,checks:[{name:s.say,want:s.options[s.answer]}]},s.code))).forEach((r,i)=>assert.ok(r.tests[0].passed,steps[i].code+' gave '+r.tests[0].text+r.tests[0].error));
  runPython(sql.map(l=>job(l.task,l.task.solution))).forEach((r,i)=>assert.deepEqual(r.tests.filter(t=>!t.passed),[],sql[i].title));
  runPython(sql.map(l=>job(l.task,Object.values(l.task.files)[0]))).forEach((r,i)=>assert.ok(r.error||r.tests.some(t=>!t.passed),sql[i].title));
});
test('answers are not always in the same place, or always the longest',()=>{const n=[0,0,0],steps=serverLessons.flatMap(l=>l.steps);let longest=0;steps.forEach(s=>{n[s.answer]++;const L=s.options.map(o=>o.length);if(L[s.answer]>Math.max(...L.filter((_,j)=>j!==s.answer))*1.6&&Math.max(...L)>25)longest++});assert.ok(Math.min(...n)>=steps.length/4,n.join());assert.ok(longest<steps.length/4,longest+' of '+steps.length)});
