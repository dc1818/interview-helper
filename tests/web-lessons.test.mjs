import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {webLessons,solutionFiles} from '../assets/web-lessons-data.js';import {program,readResults,showValue} from '../assets/lesson-runner.js';
const Async=Object.getPrototypeOf(async function(){}).constructor;
async function run(code){let output='';const say=(...a)=>{output+=a.map(x=>typeof x==='string'?x:x instanceof Error?String(x):JSON.stringify(x)??String(x)).join(' ')+'\n'};await new Async('console',code)({log:say,error:say,warn:say});await new Promise(r=>setTimeout(r,5));return output}
test('lessons match the course, in order',()=>{const line=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').split(/\r?\n/).find(l=>l.startsWith('const odinLessons='));const course=Function(line+';return odinLessons')();assert.deepEqual(webLessons.map(l=>l.title),course.slice(0,webLessons.length).map(l=>l.title))});
for(const l of webLessons){
  test(l.title+': every printed answer is what the code prints',async()=>{for(const s of l.steps){assert.equal(new Set(s.options).size,3);assert.ok(s.options[s.answer]);if(!s.ask)assert.equal((await run(s.code)).trim(),s.options[s.answer],s.code)}});
  if(!l.task.page)test(l.title+': the answer passes and the starter does not',async()=>{
    const good=readResults(await run(program(l.task,solutionFiles(l)))).results;assert.deepEqual(good.filter(r=>!r.ok),[]);assert.equal(good.length,l.task.checks.length);
    const start=readResults(await run(program(l.task,l.task.files))).results;assert.ok(start.some(r=>!r.ok));
    // Every value promised in the example is what the answer really gives.
    if(l.task.example){const lines=l.task.example.split('\n'),load=l.task.modules?"const {label}=await load('./main.js');\n":'',checks=[],want=[];
      lines.forEach((line,i)=>{const m=line.match(/^(.*); \/\/ (.+)$/);if(!m)return;checks.push({run:load+[...lines.slice(0,i),m[1]].join('\n')});want.push(m[2])});
      const got=readResults(await run(program({...l.task,checks},solutionFiles(l)))).results;assert.ok(want.length);assert.deepEqual(got.map(r=>r.error||r.got),want)}
  });
}
test('answers are not always in the same place',()=>{const n=[0,0,0];webLessons.flatMap(l=>l.steps).forEach(s=>n[s.answer]++);assert.ok(Math.min(...n)>=8,n.join())});
test('every exercise says what to do, shows what it should give, and explains each check',()=>{for(const l of webLessons){const t=l.task;assert.ok(t.goal&&t.goal.length<90,l.title);assert.ok(t.todo.length>=2,l.title);assert.ok(t.example||t.look,l.title);for(const c of t.checks){assert.ok(c.name&&c.run&&'want' in c,l.title);if(!c.did)assert.ok(!/__|files\[|\bload\(/.test(c.run),c.name+' shows code the learner has never seen')}}});
test('values read the way people write them',()=>assert.deepEqual([{a:'x',b:[1,null]},undefined,()=>1,new Error('no'),''].map(v=>showValue(v)),['{ a: "x", b: [1, null] }','undefined','a function','the error "no"','""']));
