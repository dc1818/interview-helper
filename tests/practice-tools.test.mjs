import test from 'node:test';import assert from 'node:assert/strict';
globalThis.document??={getElementById(){return null}};
const {problemHelp,lessonHelp,sqlHelp,allHelp}=await import('../assets/help-links.js');
const returning=await import('../assets/lesson-reviews.js'),{collect,parse,restore,summary,included,lastKey}=await import('../assets/backup-data.js'),mock=await import('../assets/mock-plan.js');
const {problems}=await import('../assets/algorithm-problems.js'),{sqlProblems}=await import('../assets/sql-problems.js');
const lessons=[...(await import('../assets/web-lessons-data.js')).webLessons,...(await import('../assets/web-gaps-data.js')).gapLessons,...(await import('../assets/server-lessons-data.js')).serverLessons,...(await import('../assets/technique-lessons-data.js')).techniqueLessons,...(await import('../assets/topic-lessons-data.js')).topicLessons];
class Store{constructor(o={},room=Infinity){this.m=new Map(Object.entries(o));this.room=room}get length(){return this.m.size}key(i){return[...this.m.keys()][i]}getItem(k){return this.m.get(k)??null}setItem(k,v){if(this.m.size>=this.room)throw Error('full');this.m.set(k,v)}removeItem(k){this.m.delete(k)}}
test('every exercise has a lesson to read, each page once',()=>{
  for(const list of [...lessons.map(lessonHelp),...problems.map(p=>problemHelp(p)),...sqlProblems.map(p=>problemHelp(p))]){assert.ok(list?.length>=1);for(const [name,url] of list){assert.ok(name);assert.match(url,/^https:\/\//)}assert.equal(new Set(list.map(x=>x[1])).size,list.length)}
  for(const l of lessons.filter(l=>!l.task.story))assert.ok(lessonHelp(l).length>=2,l.title);
  assert.deepEqual(Object.keys(sqlHelp).sort(),[...new Set(sqlProblems.map(p=>p.group))].sort());for(const [,url] of allHelp)assert.match(url,/^https:/);
});
test('links in mixed practice don’t give the technique away',()=>{
  for(const p of [...problems,...sqlProblems].filter(p=>p.stage===3))for(const [name] of problemHelp(p,true))assert.ok(!name.includes(p.group),p.title);
});
test('important lessons exist, come back and then step aside',()=>{
  for(const t of returning.important)assert.ok(lessons.some(l=>l.title===t),t);assert.equal(new Set(returning.important).size,returning.important.length);
  const t='Async and Await';let s=returning.finished({},t,'2026-10-01',false);assert.equal(s[t].due,'2026-10-15');assert.equal(returning.finished(s,t,'2026-10-09',true),s);
  s=returning.again(s,t,'2026-10-15',true);assert.equal(s[t].due,'2026-11-29');assert.equal(returning.again(s,t,'2026-11-29',false)[t].due,'2026-12-13');s=returning.again(s,t,'2026-11-29',true);assert.equal(s[t].known,true);assert.equal(s[t].due,null);
  s=returning.finished({},t,'2026-10-01',true);assert.equal(s[t].due,'2026-11-15');assert.equal(returning.again(s,t,'2026-11-15',true)[t].known,true);
  assert.deepEqual(returning.finished({},'Hash maps','2026-10-01',true),{});assert.equal(returning.pressing({due:'2026-10-15'},'2026-10-21'),false);assert.equal(returning.pressing({due:'2026-10-15'},'2026-10-22'),true);
});
const mine={'interview-helper-srs-v1':'{"a":{"due":1}}','interview-helper-code-next-v1':'4','interview-helper-web-lessons-v1':'{"JSON":{"finished":true}}','interview-helper-workspaces-v1':'{"algorithm-Two Sum":{"solved":true},"sql-X":{"passed":true}}'};
test('a backup holds all progress, but never WaniKani or its token',()=>{
  const store=new Store({...mine,'interview-helper-wanikani-token-v1':'"secret-token"','interview-helper-wanikani-outbox-v1':'[]',other:'x',[lastKey]:'{}'}),text=JSON.stringify(collect(store));
  assert.ok(!/secret-token|wanikani/.test(text));assert.deepEqual(parse(text).data,mine);assert.equal(included('interview-helper-wanikani-token-v1'),false);
  assert.deepEqual(summary(mine).map(x=>x.join(' ')),['1 lesson','1 LeetCode problem','1 SQL problem','1 card','0 study days']);
});
test('restoring replaces progress, keeps WaniKani, and undoes itself when the browser is full',()=>{
  const old={'interview-helper-topics-v1':'{}','interview-helper-wanikani-token-v1':'"t"',other:'x'},s=new Store(old);restore(s,mine);assert.deepEqual(Object.fromEntries(s.m),{'interview-helper-wanikani-token-v1':'"t"',other:'x',...mine});
  const full=new Store(old,4);assert.throws(()=>restore(full,mine),/Nothing was changed/);assert.deepEqual(Object.fromEntries(full.m),old);
});
test('files that are not a good backup are refused',()=>{
  for(const [text,say] of [['{',/can’t be read/],['{"app":"x"}',/isn’t a backup/],['null',/isn’t a backup/],['{"app":"interview-helper","version":2,"data":{}}',/newer/],['{"app":"interview-helper","version":1,"data":{"interview-helper-wanikani-token-v1":"\\"x\\""}}',/empty/],['{"app":"interview-helper","version":1,"data":{"interview-helper-srs-v1":"{broken"}}',/damaged/]])assert.throws(()=>parse(text),say);
});
test('the mock interview starts in the third week and takes 45 minutes',()=>{
  assert.equal(mock.parts.reduce((n,p)=>n+p[2],0),45);assert.equal(mock.ready(['2026-10-01'],4,'2026-10-14'),false);assert.equal(mock.ready(['2026-10-09','2026-10-01'],4,'2026-10-15'),true);assert.equal(mock.ready(['2026-10-01'],3,'2026-10-30'),false);assert.equal(mock.ready([],9,'2026-10-30'),false);
});
test('its problem is unseen, fair and from changing techniques',()=>{
  const met=g=>['Hash maps','Two pointers','Sliding window'].includes(g),solved=new Set(problems.filter(p=>met(p.group)).slice(0,3).map(p=>p.title)),facts={seen:p=>solved.has(p.title),met,open:p=>p.stage<3},past=[];
  for(let i=0;i<4;i++){const p=mock.pick(problems,{...facts,past});assert.ok(!solved.has(p.title)&&met(p.group)&&p.level==='Medium',p.title);assert.ok(!past.some(m=>m.title===p.title));past.push(p)}
  assert.equal(new Set(past.slice(0,3).map(p=>p.group)).size,3);assert.ok(mock.pick(problems,{...facts,seen:()=>true,past:[]}));assert.ok(mock.pick(problems,{...facts,past:problems}));
});
test('its questions change, and an unticked point becomes the advice',()=>{
  const p=problems[0],done=[{question:'A?',answer:'a',story:false},{question:'B?',answer:'b',story:false},{question:'C?',answer:'c',story:false},{question:'Me?',answer:'m',story:true}],one=mock.questions(p,done,[]),two=mock.questions(p,done,[{asked:one.map(q=>q[0])}]);
  assert.equal(one.length,5);assert.equal(mock.questions(p,[],[]).length,5);assert.ok(one.every(q=>q[0]&&q[1]));assert.ok(two.some(q=>!one.some(x=>x[0]===q[0])));assert.equal(one[4][0],'Me?');
  assert.equal(mock.advice({checks:{asked:true}}),mock.checklist[1][2]);assert.equal(mock.advice({checks:Object.fromEntries(mock.checklist.map(c=>[c[0],true]))}),'');
});
