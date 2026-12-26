// Runs every answer with the site's own Python checking code. Needs Python on this computer.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {spawnSync} from 'node:child_process';
import {problems,python,pythonTip} from '../assets/algorithm-problems.js';import {techniqueLessons} from '../assets/technique-lessons-data.js';
const frame=fs.readFileSync(new URL('../assets/runner-frame.html',import.meta.url),'utf8'),checker=frame.match(/runPythonAsync\(`([\s\S]*?)`\)/)[1].trimEnd();
const exe=['python','python3'].find(p=>spawnSync(p,['--version']).status===0);
function run(jobs){const body=checker.split('\n');body[body.length-1]='print(json.dumps(_result))';
  const code='import json,sys\nsource='+JSON.stringify(body.join('\n'))+'\nfor job in json.load(sys.stdin):\n    exec(source,{"_payload":json.dumps(job)})\n';
  const r=spawnSync(exe,['-X','utf8','-c',code],{input:JSON.stringify(jobs),encoding:'utf8'});assert.equal(r.status,0,r.stderr);return r.stdout.trim().split('\n').map(x=>JSON.parse(x))}
test('100 problems, each fully described and linked',()=>{assert.equal(problems.length,100);assert.equal(new Set(problems.map(p=>p.url)).size,100);assert.equal(problems.find(p=>p.title==='Pow(x, n)').url,'https://leetcode.com/problems/powx-n/');
  const index=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').replace(/\r/g,''),sets=Function(index.slice(index.indexOf('const codingSets=['),index.indexOf('];',index.indexOf('const codingSets=['))+2)+'return codingSets')();assert.deepEqual(sets.flat(),problems.filter(p=>p.stage===1).map(p=>p.title));
  for(const p of problems){assert.ok(p.goal&&p.returns&&p.rules.length&&p.why&&p.hint&&p.idea&&p.cost,p.title);assert.ok(p.tests.length>=3,p.title);assert.match(p.url,/problems\/[a-z0-9-]+\/$/);for(const t of p.tests)assert.equal(t.args.length,p.gives.length,p.title)}});
test('every answer passes, every starter fails',{skip:!exe&&'Python is not installed'},()=>{
  run(problems.map(p=>({title:p.title,tests:p.tests,code:p.answer}))).forEach((r,i)=>{assert.equal(r.error,undefined,r.error);assert.deepEqual(r.tests.filter(t=>!t.passed),[],problems[i].title);assert.equal(r.tests.length,problems[i].tests.length)});
  run(problems.map(p=>({title:p.title,tests:p.tests,code:p.starter}))).forEach((r,i)=>assert.ok(r.tests.some(t=>!t.passed),problems[i].title));
});
test('mistakes get a line number and plain advice',{skip:!exe&&'Python is not installed'},()=>{const p=problems[0],one=code=>run([{title:p.title,tests:p.tests,code}])[0];
  const bad=one('def solve(values, target):\n    return valeus[0]').tests[0];assert.equal(bad.line,2);assert.match(pythonTip(bad),/nothing called valeus/);
  assert.match(pythonTip(one('x = 1').tests[0]),/no function called solve/);assert.match(pythonTip(one(p.starter).tests[0]),/return missing/);
  const syntax=one('def solve(values, target)\n    pass');assert.match(syntax.error,/line 1/);assert.doesNotMatch(syntax.error,/_payload/);
  const clone=problems.find(p=>p.title==='Clone Graph');assert.equal(run([{title:clone.title,tests:clone.tests,code:'def solve(graph):\n    return graph.copy()'}])[0].tests[0].passed,false)});
test('the daily order can change without losing anyone’s place',()=>{
  const index=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').replace(/\r/g,''),code=index.slice(index.indexOf('const codingSets=['),index.indexOf('\nfunction assignment'));
  const site=saved=>{const m=new Map(Object.entries(saved));return{m,...Function('localStorage','window',code+';return{nextCode,finishCode,codeDone,first:firstCodeOrder}')({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},{})}},count='interview-helper-code-next-v1';
  assert.equal(site({}).nextCode(),'Two Sum');const old=site({[count]:'5'});assert.deepEqual(old.codeDone(),old.first.slice(0,5));assert.equal(old.nextCode(),'Best Time to Buy and Sell Stock');
  old.finishCode('Best Time to Buy and Sell Stock');assert.equal(old.m.get(count),'6');assert.equal(old.nextCode(),'Maximum Subarray');assert.equal(old.codeDone().includes('Move Zeroes'),false);
  const all=site({});for(let i=0;i<54;i++)all.finishCode(all.nextCode());assert.equal(new Set(all.codeDone()).size,54);assert.ok(all.nextCode());assert.equal(site({[count]:'30'}).codeDone().length,27);
});
test('values are written the Python way',()=>assert.equal(python([null,true,'a',{b:[1]}]),"[None, True, 'a', {'b': [1]}]"));
test('one lesson for each technique: examples, exercises and answers are right',{skip:!exe&&'Python is not installed'},()=>{
  assert.deepEqual(techniqueLessons.map(l=>l.title),[...new Set(problems.map(p=>p.group))]);
  const steps=techniqueLessons.flatMap(l=>l.steps),shown=steps.filter(x=>!x.ask);for(const x of steps){assert.equal(new Set(x.options).size,3);assert.ok(x.ask||x.code)}
  const n=[0,0,0];steps.forEach(x=>n[x.answer]++);assert.ok(Math.min(...n)>=14,n.join());
  const print='import json,sys,io,contextlib\nfor code in json.load(sys.stdin):\n    out=io.StringIO()\n    with contextlib.redirect_stdout(out):\n        exec(code,{})\n    print(json.dumps(out.getvalue().strip()))\n';
  const r=spawnSync(exe,['-X','utf8','-c',print],{input:JSON.stringify(shown.map(x=>x.code)),encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.deepEqual(r.stdout.trim().split('\n').map(x=>JSON.parse(x)),shown.map(x=>x.options[x.answer]));
  const name=t=>t.starter.match(/def (\w+)/)[1],job=(t,code)=>({code,tests:t.checks,function:name(t)}),tasks=techniqueLessons.map(l=>l.task);
  run(tasks.map(t=>job(t,t.solution))).forEach((x,i)=>{assert.deepEqual(x.tests?.filter(y=>!y.passed),[],techniqueLessons[i].title+(x.error||''));assert.equal(x.tests.length,tasks[i].checks.length)});
  run(tasks.map(t=>job(t,t.starter))).forEach((x,i)=>assert.ok(x.tests.some(y=>!y.passed),techniqueLessons[i].title));
  // The Big O exercise refuses a slow answer that gives the right result.
  const big=techniqueLessons.find(l=>l.title==='Big O').task;for(const code of [big.starter,'def shared(first, second):\n    return sum(a in second for a in first)']){const slow=run([job(big,code)])[0].tests;assert.deepEqual(slow.map(x=>x.passed),[true,true,true,true,false]);assert.match(slow[4].error,/Too slow/);assert.match(pythonTip(slow[4]),/collection/)}
  // The examples in the instructions are real too.
  for(const t of tasks){const lines=t.example.split('\n').map(x=>x.match(/^(.*?)  # (.+)$/));assert.ok(lines.every(Boolean));const y=run([{code:t.solution+'\ndef solve():\n    return ['+lines.map(m=>m[1]).join(',')+']',tests:[{name:'x',args:[],expected:null}]}])[0];assert.equal(y.tests[0].actual,'['+lines.map(m=>m[2]).join(', ')+']')}
});
