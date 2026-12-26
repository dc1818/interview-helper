import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {webLessons,solutionFiles} from '../assets/web-lessons-data.js';import {program,readResults} from '../assets/lesson-runner.js';
const Async=Object.getPrototypeOf(async function(){}).constructor;
async function run(code){let output='';const say=(...a)=>{output+=a.map(x=>typeof x==='string'?x:x instanceof Error?String(x):JSON.stringify(x)??String(x)).join(' ')+'\n'};await new Async('console',code)({log:say,error:say,warn:say});await new Promise(r=>setTimeout(r,5));return output}
test('lessons match the first section of the course, in order',()=>{const line=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').split(/\r?\n/).find(l=>l.startsWith('const odinLessons='));const course=Function(line+';return odinLessons')();assert.deepEqual(webLessons.map(l=>l.title),course.filter(l=>l.stage===0).map(l=>l.title))});
for(const l of webLessons){
  test(l.title+': every printed answer is what the code prints',async()=>{for(const s of l.steps){assert.equal(new Set(s.options).size,3);assert.ok(s.options[s.answer]);if(!s.ask)assert.equal((await run(s.code)).trim(),s.options[s.answer],s.code)}});
  if(!l.task.page)test(l.title+': the answer passes and the starter does not',async()=>{
    const good=readResults(await run(program(l.task,solutionFiles(l)))).results;assert.deepEqual(good.filter(r=>r[1]),[]);assert.equal(good.length,l.task.checks.length);
    const start=readResults(await run(program(l.task,l.task.files))).results;assert.ok(start.some(r=>r[1]));
  });
}
test('answers are not always in the same place',()=>{const n=[0,0,0];webLessons.flatMap(l=>l.steps).forEach(s=>n[s.answer]++);assert.ok(Math.min(...n)>=8,n.join())});
