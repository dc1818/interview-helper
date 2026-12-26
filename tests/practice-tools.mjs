// Help links, returning lesson exercises, backup and restore, and the Saturday mock interview, in a real browser.
import assert from 'node:assert/strict';import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {problems} from '../assets/algorithm-problems.js';import {sqlProblems} from '../assets/sql-problems.js';import {webLessons,solutionFiles} from '../assets/web-lessons-data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true}),out=process.env.TEST_SCREENSHOTS||'test-results/practice-tools';await mkdir(out,{recursive:true});
const base=process.env.TEST_URL||'http://127.0.0.1:8000',errors=[],context=await browser.newContext({viewport:{width:1120,height:900},acceptDownloads:true});
const page=await context.newPage();page.setDefaultTimeout(40000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
// The three parts don't depend on each other. TEST_PART=1/3 runs only the first.
const [only]=(process.env.TEST_PART||'').split('/').map(Number),part=n=>!only||only===n;
const ready=()=>page.waitForFunction(()=>window.Home&&document.querySelector('.line')),get=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),k),put=o=>page.evaluate(o=>{for(const [k,v] of Object.entries(o))localStorage.setItem(k,JSON.stringify(v))},o);
const at=async day=>{await page.clock.setFixedTime(new Date(day+'T15:00:00Z'));await page.reload();await ready()},stop=async id=>{await page.click(`[data-stop=${id}]`)},ids=()=>page.locator('[data-stop]').evaluateAll(x=>x.map(b=>b.dataset.stop));
const sizes=async name=>{for(const width of [1920,1120,768,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows at '+width);if(width===1120||width===390)await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true})}await page.setViewportSize({width:1120,height:900})};
const balanced=async name=>{for(const [width,height] of [[1920,1080],[1366,768],[1120,900]]){await page.setViewportSize({width,height});const [ask,code,result,room]=await page.evaluate(()=>[...['.desk-ask','.desk-code','.desk-result'].map(q=>{const r=[...document.querySelectorAll(q)].find(x=>x.offsetParent).getBoundingClientRect();return{w:r.width,h:r.height,y:r.y,end:r.bottom}}),Math.max(innerHeight,810)]);
  assert.ok(Math.abs(code.w-result.w)<2&&Math.abs(code.h-result.h)<2&&Math.abs(code.y-result.y)<2,name+' halves');assert.ok(code.h>=ask.h*.95&&code.h>280,name+' room for code at '+width+': '+code.h);assert.ok(code.end<=room,name+' fits the window at '+width)}await page.setViewportSize({width:1120,height:900})};
const links=async()=>{await page.click('.view.active [data-desk=help]');const list=page.locator('.view.active .help-links a');assert.ok(await list.count()>=2);assert.equal(await list.first().getAttribute('target'),'_blank');return list.allInnerTexts()};
try{
  await page.clock.setFixedTime(new Date('2026-10-23T15:00:00Z'));await page.goto(base);await ready();
  if(part(1)){
  // Help links in each kind of exercise.
  await page.evaluate(()=>Study.algorithms('sql'));await page.locator('[data-problem]').first().click();assert.match((await links()).join(),/WHERE \(SQLBolt\)/);await sizes('help-sql');await balanced('SQL');
  await page.evaluate(()=>Study.algorithms());await page.locator('[data-problem]').first().click();assert.match((await links()).join(),/Python tutorial/);await balanced('LeetCode');
  await page.evaluate(()=>go('today'));for(const id of ['python','rust']){await stop(id);await page.click('#homeStart');await links();await balanced(id);await page.evaluate(()=>go('today'))}
  const js=webLessons.find(l=>l.title==='Async and Await');
  await page.evaluate(t=>WebLessons.openLesson(t,()=>go('today')),js.title);await page.locator('[data-part]').nth(1).click();assert.match((await links()).join(),/The Odin Project lesson/);await balanced('lesson');
  // Finish it, and it comes back with an empty editor. The first solution stays.
  const solve=async()=>{for(const [name,code] of Object.entries(solutionFiles(js))){if(code===js.task.files[name])continue;const tab=page.locator(`[data-file="${name}"]`);if(await tab.count())await tab.click();await page.fill('#lessonCode',code)}await page.click('#lessonRun');await page.locator('#lessonNext').waitFor();await page.click('#lessonNext');await page.click('#lessonShow');await page.click('#lessonShow')};
  await solve();await page.locator('.line').waitFor();assert.equal((await get('interview-helper-lesson-reviews-v1'))[js.title].due,'2026-12-07','no mistakes: after 45 days');
  const first=(await get('interview-helper-web-lessons-v1'))[js.title].files;await at('2026-12-07');await stop('cards');assert.match(await page.locator('.work h2').innerText(),/^Write Async and Await again/);
  await page.click('#homeStart');assert.match(await page.locator('#lessonRoot').innerText(),/You wrote this before/);const box=await page.inputValue('#lessonCode');assert.ok(!Object.values(first).includes(box));await sizes('returning');
  await page.fill('#lessonCode',box+'\n// draft');await page.reload();await ready();await stop('cards');await page.click('#homeStart');assert.match(await page.inputValue('#lessonCode'),/draft/,'a half-finished repetition is kept');await solve();
  let r=await get('interview-helper-lesson-reviews-v1');assert.equal(r[js.title].known,true);const kept=await get('interview-helper-web-lessons-v1');assert.deepEqual(kept[js.title].files,first);assert.equal(Object.keys(kept).some(k=>k.startsWith('again')),false);
  // Looking at the explanation counts as help. A second one the same day never appears.
  const old={step:1,due:'2026-12-01',clean:true};await put({'interview-helper-lesson-reviews-v1':{[js.title]:old},'interview-helper-problem-reviews-v1-day':'2026-12-06'});await page.reload();await ready();await stop('cards');await page.click('#homeStart');await page.locator('[data-part]').nth(0).click();await page.locator('[data-part]').nth(1).click();await solve();
  r=await get('interview-helper-lesson-reviews-v1');assert.equal(r[js.title].due,'2026-12-21');assert.equal(await page.evaluate(()=>Study.dueLesson()),null);
  }if(part(2)){
  // The mock interview: not in the first two weeks, then every Saturday in place of the web lesson.
  await at('2026-10-24');assert.ok((await ids()).includes('odin')&&!(await ids()).includes('mock'));
  const four=problems.filter(p=>p.stage===1).slice(0,4);await put({'interview-helper-odin-blocks-v1':{'2026-10-05-code':true},'interview-helper-code-done-v1':four.map(p=>p.title)});await at('2026-10-24');assert.ok((await ids()).includes('mock')&&!(await ids()).includes('odin'));
  await stop('mock');await sizes('mock-home');await page.click('#homeStart');await sizes('mock-start');await page.click('#mockStart');assert.equal(await page.locator('#mockClock').innerText(),'2:00');await page.click('#mockNext');
  const title=(await get('interview-helper-mock-v1')).now.title,p=problems.find(x=>x.title===title);assert.ok(!four.includes(p));assert.equal(await page.locator('#mockRoot .help-links').count(),0);assert.ok(!(await page.locator('#mockRoot').innerText()).includes(p.hint));
  await page.fill('#mockCode',p.answer);await page.fill('#mockNotes','two loops first');await page.clock.setFixedTime(new Date('2026-10-24T15:21:00Z'));await page.waitForFunction(()=>/Five minutes left/.test(document.querySelector('#mockTime').textContent));assert.equal(await page.locator('#mockClock').innerText(),'4:00');
  await balanced('mock interview');
  await page.reload();await ready();await stop('mock');await page.click('#homeStart');assert.equal(await page.inputValue('#mockCode'),p.answer);assert.equal(await page.inputValue('#mockNotes'),'two loops first');
  await page.click('#mockRun');await page.locator('#mockResult .test-result.passed').waitFor();await sizes('mock-code');
  await page.clock.setFixedTime(new Date('2026-10-24T15:26:00Z'));await page.waitForFunction(()=>/Time is up/.test(document.querySelector('#mockTime').textContent));await page.click('#mockNext');
  for(let i=0;i<5;i++){await page.locator('#mockShow').click();if(i===2)await sizes('mock-question');await page.locator('[data-said]').nth(i%3).click()}
  await page.locator('[data-check=asked]').check();assert.match(await page.locator('#mockRoot').innerText(),/all \d+ checks passed[\s\S]*26 minutes for the code[\s\S]*2 of 5 questions/);await sizes('mock-end');await page.click('#mockEnd');
  const past=(await get('interview-helper-mock-v1')).past;assert.equal(past.length,1);assert.deepEqual(past[0].checks,{asked:true});await page.reload();await ready();assert.match(await page.locator('[data-stop=mock]').innerText(),/Done/);
  assert.ok((await get('interview-helper-problem-reviews-v1'))[title].due,'the solved problem comes back');
  // A week later: another problem, one thing to try, and code that fails is kept without counting as solved.
  await at('2026-10-31');await stop('mock');await page.click('#homeStart');assert.match(await page.locator('#mockRoot').innerText(),/Try this today: Name the simplest/);await page.click('#mockStart');await page.click('#mockNext');const second=(await get('interview-helper-mock-v1')).now.title;assert.notEqual(second,title);
  await page.click('#mockNext');for(let i=0;i<5;i++){await page.locator('#mockShow').click();await page.locator('[data-said]').first().click()}await page.click('#mockEnd');assert.equal((await get('interview-helper-workspaces-v1'))['algorithm-'+second].solved,false);assert.equal((await get('interview-helper-problem-reviews-v1'))[second],undefined);
  // Stopping saves nothing.
  await at('2026-11-07');await stop('mock');await page.click('#homeStart');await page.click('#mockStart');await page.click('#mockStop');assert.equal((await get('interview-helper-mock-v1')).past.length,2);
  }if(part(3)){
  await at('2026-11-07');await put({'interview-helper-srs-v1':{a:{due:1}},'interview-helper-code-done-v1':['Two Sum']});await page.reload();await ready();
  // Backup: no token in the file. Restore on an empty browser brings everything back, and leaves WaniKani alone.
  await put({'interview-helper-wanikani-token-v1':'made-up-token'});await page.click('#openBackup');await sizes('backup');const [file]=await Promise.all([page.waitForEvent('download'),page.click('#backupSave')]),path=out+'/backup.json';await file.saveAs(path);
  const text=await readFile(path,'utf8'),data=JSON.parse(text).data;assert.ok(!/made-up-token|wanikani-/.test(text));assert.match(file.suggestedFilename(),/^interview-helper-2026-11-07\.json$/);await page.click('#backDashboard');assert.match(await page.locator('.site-footer').innerText(),/Last backup today/);
  await page.evaluate(()=>{localStorage.clear();localStorage.setItem('interview-helper-wanikani-token-v1','"other"');localStorage.setItem('interview-helper-topics-v1','{"done":{"X":true}}')});await page.reload();await ready();assert.match(await page.locator('.site-footer').innerText(),/no backup yet/);await page.click('#openBackup');
  await writeFile(out+'/wrong.json','{"app":"other"}');await page.setInputFiles('#backupFile',out+'/wrong.json');await page.getByText('isn’t a backup').waitFor();
  await page.setInputFiles('#backupFile',path);await page.locator('#backupRestore').waitFor();await sizes('restore');await Promise.all([page.waitForEvent('load'),page.click('#backupRestore')]);await ready();
  const now=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));assert.equal(now['interview-helper-wanikani-token-v1'],'"other"');for(const k of Object.keys(data).filter(k=>!/home|new-cards/.test(k)))assert.equal(now[k],data[k],k);
  }
  assert.deepEqual(errors,[]);console.log('PASS'+(only?' part '+only:'')+': help links, returning exercises, the Saturday mock interview, backup and restore, saved drafts and all screen sizes.');
}catch(e){await page.screenshot({path:out+'/failure-'+(only||0)+'.png',fullPage:true});throw e}finally{await browser.close()}
