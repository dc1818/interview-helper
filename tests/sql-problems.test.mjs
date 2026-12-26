// Every SQL problem: the answer is right, the usual wrong ways are caught, and the order and reviews work over a long time.
import test from 'node:test';import assert from 'node:assert/strict';
import {sqlProblems as all,sqlSkills} from '../assets/sql-problems.js';import {sqlJob} from '../assets/sql-tasks.js';import {step,minutes,dailyMinutes,sessionMinutes} from '../assets/sql-path.js';import {open} from '../assets/practice-path.js';import * as R from '../assets/problem-reviews.js';import {run,skip} from './sql-runner.mjs';
const at=t=>all.find(p=>p.title===t);
test('there are enough problems, and they get harder',()=>{
  assert.equal(all.length,60);assert.equal(new Set(all.map(p=>p.title)).size,60);const n=k=>all.filter(p=>p.stage===k).length;assert.deepEqual([1,2,3,4].map(n),[21,21,10,8]);assert.deepEqual(new Set(all.map(p=>p.group)),new Set(Object.keys(sqlSkills)));
  for(const g of Object.keys(sqlSkills))for(const k of [1,2])assert.equal(all.filter(p=>p.group===g&&p.stage===k).length,3,g);
  for(const p of all){assert.ok(p.checks.length>=2&&p.rules.length&&p.hint&&p.idea&&p.goal.length<90,p.title);assert.ok(p.stage!==4||p.level==='Hard');assert.ok(!p.checks.some(c=>c.want==='?'))}
  assert.deepEqual(new Set(all.filter(p=>open(all,p,()=>false,{})).map(p=>p.stage)),new Set([1]));
});
test('every answer passes, and the starting text does not',{skip},()=>{
  for(const [i,r] of run(all.map(p=>sqlJob(p,p.answer))).entries())assert.deepEqual(r.tests.filter(x=>!x.passed),[],all[i].title);
  for(const [i,r] of run(all.map(p=>sqlJob(p,p.starter))).entries())assert.ok(r.tests.some(x=>!x.passed),all[i].title);
  const skills=Object.values(sqlSkills);for(const [i,r] of run(skills.map(s=>sqlJob({tables:s.tables,checks:[{name:'x',want:s.gives}]},s.code))).entries())assert.equal(r.tests[0].text,skills[i].gives);
});
// [problem, what a learner might write instead in the answer]
const wrong=[
 ['Large countries','>= 25','> 25'],['Not invited by Mia',' OR invited_by IS NULL',''],['The newest articles','day DESC, id','day DESC'],['Names and cities','LEFT JOIN','JOIN'],['Paid more than the manager','>','>='],['Popular classes','DISTINCT ',''],
 ['Warmer than yesterday',"w.day = date(y.day, '+1 day')",'w.id = y.id + 1'],['Cheap, normal or expensive','<= 50','< 50'],['Rank the scores','DENSE_RANK','RANK'],['Rank the scores','DENSE_RANK','ROW_NUMBER'],['Page two of the shop','price, id','price, name DESC'],['Small, medium, large',"CASE size WHEN 'S' THEN 1 WHEN 'M' THEN 2 WHEN 'L' THEN 3 WHEN 'XL' THEN 4 ELSE 5 END",'size'],
 ['Bookings in the way',"< '2026-03-15'","<= '2026-03-15'"],['Bookings in the way',"first_day < '2026-03-15' AND last_day > '2026-03-10'","first_day BETWEEN '2026-03-10' AND '2026-03-14'"],['Managers of three or more','m.id, m.name','m.name'],['Every student, every subject','COUNT(e.student)','COUNT(*)'],['Bought together','a.product < b.product','a.product <> b.product'],
 ['Confirmed or not',"AVG(CASE WHEN m.status = 'confirmed' THEN 1.0 ELSE 0 END)","SUM(CASE WHEN m.status = 'confirmed' THEN 1 ELSE 0 END) / COUNT(*)"],['Confirmed or not','LEFT JOIN','JOIN'],['Bought every product','DISTINCT ',''],['Average price sold','1.0 * SUM(p.price * s.pieces) / SUM(s.pieces)','AVG(p.price)'],['Month by month','THEN amount ELSE 0 END','THEN amount END'],['Month by month','substr(day, 1, 7)','substr(day, 6, 2)'],
 ['Back the next day','l.day = date(f.first_day','l.day >= date(f.first_day'],['Best paid in each team',' WHERE team = s.team)',' WHERE team = team)'],['The price on a day',"c.day <= ","c.day < "],['The latest order of each customer','day DESC, id DESC','day DESC, id'],['The latest order of each customer','day DESC, id DESC','id DESC'],['Three-day average','WHERE n >= 3',''],
 ['New and returning customers','SELECT DISTINCT','SELECT'],['From visit to purchase',' AND e.minute > v.minute',''],['From visit to purchase',' AND e.minute > c.minute',''],['Swap the seats','WHEN seat = (SELECT MAX(seat) FROM seats) THEN seat',"WHEN 1 = 0 THEN seat"],['Two winners','UNION ALL','UNION'],['Two winners','AVG(stars)','SUM(stars)'],['Shared value, own place','o.x = p.x AND o.y = p.y','o.x = p.x'],
 ['The last one on the bus','<= 1000','< 1000'],['First orders on time','WHERE ordered = (SELECT MIN(ordered) FROM orders WHERE customer = o.customer)',''],['Salary groups','LEFT JOIN','JOIN'],['Free rooms','LEFT JOIN','JOIN'],['Top three salaries in each team','DENSE_RANK','ROW_NUMBER'],['Top three salaries in each team','DENSE_RANK','RANK'],['The longest streak','SELECT DISTINCT','SELECT'],['The longest streak','julianday(day)','substr(day, 9, 2)'],
 ['The salary in the middle','(n + 1) / 2, (n + 2) / 2','(n + 1) / 2'],['Cancelled rides'," AND d.banned = 'no'",''],['Who came back','substr(day, 1, 4) * 12 + ',''],['Visits to a website','> 30','>= 30'],['Visits to a website','gap IS NULL OR ',''],['How many rooms','o.ends > m.starts','o.ends >= m.starts']];
test('usual mistakes fail at least one check',{skip},()=>{
  const jobs=wrong.map(([t,a,b])=>{const p=at(t);assert.ok(p.answer.includes(a),t+': '+a);return sqlJob(p,p.answer.replace(a,b))});
  assert.deepEqual(run(jobs).map((r,i)=>r.tests.every(x=>x.passed)&&wrong[i].join(' | ')).filter(Boolean),[]);
  const more=[['Courses nobody took','SELECT title FROM courses WHERE id NOT IN (SELECT course_id FROM signups) ORDER BY title;'],['The largest number that appears once','SELECT n FROM numbers GROUP BY n HAVING COUNT(*) = 1 ORDER BY n DESC LIMIT 1;'],['The second highest salary','SELECT salary FROM staff ORDER BY salary DESC LIMIT 1 OFFSET 1;'],['The second highest salary','SELECT DISTINCT salary FROM staff ORDER BY salary DESC LIMIT 1 OFFSET 1;'],['Better than the average customer','SELECT customer, SUM(amount) FROM orders GROUP BY customer HAVING SUM(amount) > (SELECT AVG(amount) FROM orders) ORDER BY customer;'],['Three in a row','SELECT n FROM log GROUP BY n HAVING COUNT(*) >= 3;'],['Most friends','SELECT asked, COUNT(*) AS n FROM friends GROUP BY asked ORDER BY n DESC, asked LIMIT 1;'],['Keep one of each','DELETE FROM users WHERE id NOT IN (SELECT MAX(id) FROM users GROUP BY email);']];
  for(const [i,r] of run(more.map(([t,q])=>sqlJob(at(t),q))).entries())assert.ok(r.tests.some(x=>!x.passed),more[i][0]);
});
test('other correct ways pass, too',{skip},()=>{const ways=[['Courses nobody took','SELECT title FROM courses c LEFT JOIN signups s ON s.course_id = c.id WHERE s.student IS NULL ORDER BY title'],['Three-day average','SELECT day, ROUND(a, 2) FROM (SELECT day, SUM(SUM(amount)) OVER (ORDER BY day ROWS 2 PRECEDING) / 3.0 AS a, ROW_NUMBER() OVER (ORDER BY day) n FROM sales GROUP BY day) WHERE n > 2 ORDER BY day'],['Keep one of each','DELETE FROM users WHERE EXISTS (SELECT 1 FROM users o WHERE o.email = users.email AND o.id < users.id)'],['The salary in the middle','SELECT team, SUM(salary) * 1.0 / COUNT(*) FROM (SELECT team, salary, ROW_NUMBER() OVER (PARTITION BY team ORDER BY salary) a, COUNT(*) OVER (PARTITION BY team) n FROM staff) WHERE a * 2 BETWEEN n AND n + 2 GROUP BY team ORDER BY team']];for(const [i,r] of run(ways.map(([t,q])=>sqlJob(at(t),q))).entries())assert.deepEqual(r.tests.filter(x=>!x.passed),[],ways[i][0])});
test('a session starts with old problems, but leaves time for new ones',()=>{
  const none=()=>false,day='2027-01-09',first=step(all,none,{},day);assert.deepEqual([first.p.title,first.again,first.minutes],['Large countries',false,10]);assert.equal(step(all,none,{},day,{used:40}),null);
  const done=all.slice(0,9),solved=p=>done.includes(p),saved=n=>Object.fromEntries(done.slice(0,n).map(p=>[p.title,{step:0,due:'2027-01-05'}]));
  assert.equal(step(all,solved,saved(3),day).again,true);assert.equal(step(all,solved,saved(3),day,{used:20,again:20}).again,false);assert.equal(step(all,solved,saved(8),day,{used:20,again:20}).again,true);
  assert.equal(step(all,()=>true,{},day),null);assert.ok(all.every(p=>minutes(p)<=sessionMinutes&&minutes(p,true)<=dailyMinutes));
});
for(const [name,miss,clean] of [['remembers well',.2,.3],['often needs the answer',.4,.05]])test(`one Saturday a week, for a learner who ${name}`,t=>{
  let saved={},seed=11,most=0,at20=0;const solved=new Set(),stages=[],random=()=>(seed=seed*16807%2147483647)/2147483647,easier=p=>all.filter(q=>q.group===p.group&&(q.stage<p.stage||q.stage===p.stage&&q.level==='Easy'&&p.level!=='Easy')).map(q=>q.title);
  const again=(p,day)=>{const alone=random()>miss;saved=R.reviewed(saved,p.title,day,alone);if(alone)saved=R.covered(saved,easier(p),day)};
  for(let i=0;i<7*70;i++){const day=R.addDays('2027-01-04',i),w=(i+1)%7;if(!w)continue;most=Math.max(most,R.due(saved,day).length);
    if(w===6){const time={used:0,again:0};for(let s;s=step(all,p=>solved.has(p.title),saved,day,time);){time.used+=s.minutes;if(s.again){time.again+=s.minutes;again(s.p,day);continue}const good=random()<clean;solved.add(s.p.title);stages.push(s.p.stage);saved=R.firstSolved(saved,s.p.title,day,good);if(good)saved=R.covered(saved,easier(s.p),day)}assert.ok(time.used<=sessionMinutes)}
    else if(i%2)R.due(saved,day).slice(0,2).forEach(x=>again(at(x),day));
    if(!at20&&solved.size>=20)at20=Math.ceil((i+1)/7)}
  t.diagnostic(JSON.stringify({twentyAfterWeeks:at20,solved:solved.size,known:Object.values(saved).filter(r=>r.known).length,most}));
  assert.ok(at20<=12,'20 after '+at20);assert.ok(solved.size>=45,solved.size+' solved');assert.ok(most<=16,most+' waiting');const half=stages.length/2,mean=x=>x.reduce((a,b)=>a+b,0)/x.length;assert.ok(mean(stages.slice(half))>mean(stages.slice(0,half))+.5);
});
