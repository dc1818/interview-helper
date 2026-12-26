// Runs every SQL example and exercise in SQLite, with the site's own checking code. Needs Python on this computer.
import test from 'node:test';import assert from 'node:assert/strict';
import {databaseLessons} from '../assets/database-lessons-data.js';import {sqlJob,sqlTip,tablesHtml} from '../assets/sql-tasks.js';
import {run,skip} from './sql-runner.mjs';
const one=(t,sql)=>run([sqlJob(t,sql)])[0].tests,lesson=t=>databaseLessons.find(l=>l.title.startsWith(t)).task;
for(const l of databaseLessons)test(l.title+': queries, checks and the answer are right',{skip},()=>{
  for(const s of l.steps.filter(s=>s.sql))assert.equal(one({tables:s.tables,checks:[{name:'x',want:s.options[s.answer]}]},s.code)[0].text,s.options[s.answer]);
  const t=l.task,good=one(t,t.solution);assert.deepEqual(good.filter(x=>!x.passed),[]);assert.equal(good.length,t.checks.length);assert.ok(one(t,Object.values(t.files)[0]).some(x=>!x.passed));assert.ok(t.checks.every(c=>c.did));
});
test('the usual mistakes are caught',{skip},()=>{
  const failed=(t,sql)=>one(t,sql).map((x,i)=>x.passed?'':t.checks[i].name).filter(Boolean),j=lesson('Joins'),a=j.solution;
  assert.deepEqual(failed(j,a.replace('LEFT JOIN','JOIN')),['The rows you see','Nobody has paid']);assert.deepEqual(failed(j,a.replace('m.id, m.name','m.name')),['Two members with the same name']);assert.ok(failed(j,a.replace('AND p.year = 2026','WHERE p.year = 2026')).includes('Nobody has paid'));
  const i=lesson('Indexes');assert.deepEqual(failed(i,'CREATE INDEX a ON orders (customer_id); CREATE INDEX b ON orders (email);'),['The customer’s orders']);assert.deepEqual(failed(i,'CREATE INDEX a ON orders (created, customer_id); CREATE INDEX b ON orders (email);'),['The customer’s orders']);
  const x=lesson('Transactions'),b=x.solution;assert.deepEqual(failed(x,b.replace(/BEGIN;|COMMIT;/g,'')),['It stops halfway']);assert.deepEqual(failed(x,b.replace('COMMIT;','')),[]);
});
test('errors get plain advice, and tables are never read as HTML',{skip},()=>{const t=lesson('Joins');for(const [sql,tip] of [['SELEC name FROM members',/lost at “SELEC”/],['SELECT nam FROM members',/no column nam/],['SELECT * FROM people',/no table called people/],['SELECT id FROM members JOIN payments',/members\.id/],['SELECT name FROM members WHERE SUM(id) > 1',/HAVING/]])assert.match(sqlTip(one(t,sql)[0].error),tip,sql);assert.match(tablesHtml({t:{cols:'a TEXT, b INTEGER CHECK (b IN (1, 2))',rows:[['<img>',null]]}}),/&lt;img&gt;<\/td><td>NULL/)});
