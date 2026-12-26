// Home page, WaniKani and Japanese screens. WaniKani is always a made-up account here; no real request is sent.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {sampleRequest} from '../assets/wanikani-sample.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true});
const out=process.env.TEST_SCREENSHOTS||'test-results/station';await mkdir(out,{recursive:true});
const page=await browser.newPage({viewport:{width:1120,height:900}});page.setDefaultTimeout(20000);
const errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
const token='00000000-0000-4000-8000-000000000000';let mode='ok';
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type,wanikani-revision','access-control-allow-methods':'GET, POST, PUT'};
await page.route('https://api.wanikani.com/**',async route=>{
  const q=route.request(),method=q.method();if(method==='OPTIONS')return route.fulfill({status:200,headers:cors});
  if(q.headers().authorization!=='Bearer '+token)return route.fulfill({status:401,headers:cors,json:{error:'Unauthorized'}});
  if(method!=='GET')writes.push([method,new URL(q.url()).pathname,q.postDataJSON()]);
  if(mode==='offline'&&method!=='GET')return route.abort();
  const json=sampleRequest(method,q.url(),q.postDataJSON()||undefined);
  if(mode==='lost'&&method==='POST'){mode='down';return route.abort()} // WaniKani got it, but the reply never arrives
  if(mode==='down')return route.abort();
  return route.fulfill({status:200,headers:cors,json});
});
await page.route('https://feeds.redcircle.com/**',r=>r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'text/xml',body:'<rss><channel><item><title>&lt;b&gt;第1話</title><enclosure url="https://example.com/a.mp3"/></item></channel></rss>'}));
const base=process.env.TEST_URL||'http://127.0.0.1:8000',ready=()=>page.waitForFunction(()=>window.Home&&document.querySelector('.line'));
const sizes=async name=>{for(const width of [1920,1120,768,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows at '+width);if(width===1120||width===390)await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true})}await page.setViewportSize({width:1120,height:900})};
const subjectOf=async()=>{const text=await page.locator('.hero .ch').innerText();const kind=await page.locator('.hero').getAttribute('class');return sampleRequest('GET','subjects?ids=1,2,3,11,12,13,14,15,16,21,22,23,24,31').data.find(s=>s.data.characters===text&&kind.includes('k-'+s.object))};
const answer=async wrong=>{const s=await subjectOf(),reading=await page.locator('.ask.reading').count();await page.fill('#wkAnswer',wrong?(reading?'ぬぬぬ':'zzzzzz'):reading?s.data.readings.find(r=>r.accepted_answer).reading:s.data.meanings[0].meaning);await page.press('#wkAnswer','Enter')};
try{
  await page.clock.setFixedTime(new Date('2026-10-23T15:00:00Z'));await page.goto(base);await ready();
  // Home: real stops, no invented ones, before anything is connected.
  assert.equal(await page.locator('.sign h1').innerText(),'WaniKani');assert.equal(await page.locator('#homeStart').innerText(),'Connect');
  const ids=()=>page.locator('[data-stop]').evaluateAll(x=>x.map(b=>b.dataset.stop));assert.deepEqual(await ids(),['wanikani','code','math','python','jsden','rust','cards','japanese']);
  await sizes('home');
  await page.click('#homeSkip');assert.equal(await page.locator('.sign h1').innerText(),'Algorithms');await page.reload();await ready();assert.equal(await page.locator('.sign h1').innerText(),'Algorithms','skipped stops stay skipped today');
  assert.equal(await page.getByText('Everything else').count(),0);await page.click('[data-stop=math]');await page.click('#homeStart');await page.locator('#mathPDF').waitFor({state:'attached'});await page.click('#backDashboard');
  // Connect: a refused token is not kept; a good one never appears in the page address or home markup.
  await page.click('[data-stop=wanikani]');await page.click('#homeStart');await sizes('connect');
  await page.fill('#wkToken','11111111-1111-4111-8111-111111111111');await page.click('#wkConnect');await page.waitForFunction(()=>document.querySelector('#wkMessage').textContent.includes('did not accept'));assert.equal(await page.evaluate(()=>localStorage.getItem('interview-helper-wanikani-token-v1')),null);
  // Sample account sends nothing and leaves nothing behind.
  await page.click('#wkSample');await page.click('#wkReviews');await page.locator('#wkAnswer').waitFor();await answer(false);await page.click('#backDashboard');assert.equal(writes.length,0);assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>/wanikani-(state|outbox|token)/.test(k))),false);
  await page.click('[data-stop=wanikani]');await page.click('#homeStart');await page.fill('#wkToken',token);await page.click('#wkConnect');await page.locator('#wkReviews').waitFor();await sizes('wanikani');
  await page.click('#backDashboard');assert.match(await page.locator('.work h2').innerText(),/^Eight reviews, then up to six lessons\.$/);
  // The daily amount caps what the home page asks for, and the backlog stays out of sight.
  await page.click('#homeLink');await page.click('#wkSettings');await page.fill('#wkDailyReviews','3');await page.press('#wkDailyReviews','Tab');await sizes('settings');await page.click('#backDashboard');assert.match(await page.locator('.work h2').innerText(),/^Three reviews, then/);
  await page.click('#homeLink');await page.click('#wkSettings');await page.fill('#wkDailyReviews','8');await page.press('#wkDailyReviews','Tab');await page.click('#backDashboard');
  // Reviews: wrong kind of answer only warns, undo removes a mistake, one miss is reported exactly once.
  await page.click('#homeStart');await page.locator('#wkAnswer').waitFor();await sizes('review');
  while(!await page.locator('.ask.reading').count()){await answer(false);await page.press('#wkAnswer','Enter')}
  await page.fill('#wkAnswer','');await page.locator('#wkAnswer').pressSequentially('kitte');assert.equal(await page.inputValue('#wkAnswer'),'きって');
  await page.fill('#wkAnswer',(await subjectOf()).data.meanings[0].meaning);await page.press('#wkAnswer','Enter');assert.match(await page.locator('#wkSay').innerText(),/does not count against you/);
  await answer(true);assert.match(await page.locator('#wkSay').innerText(),/Not quite/);await sizes('review-answer');await page.click('#wkUndo');
  await answer(true);const missed=(await subjectOf()).id;await page.press('#wkAnswer','Enter');
  // The network drops the reply to a review WaniKani already recorded: it must not be sent twice.
  mode='lost';for(let i=0;i<60&&await page.locator('#wkAnswer').count();i++){await answer(false);await page.press('#wkAnswer','Enter')}
  await page.locator('#wkRoot .list').waitFor();await page.waitForFunction(()=>document.querySelector('#wkSync').textContent.includes('not sent yet'));assert.equal(writes.filter(w=>w[0]==='POST').length>=1,true);
  mode='ok';await page.reload();await ready();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('interview-helper-wanikani-outbox-v1')||'[]').length===0);
  const posts=writes.filter(w=>w[1]==='/v2/reviews').map(w=>w[2].review),accepted=new Set(posts.map(p=>p.assignment_id));assert.equal(accepted.size,8);assert.equal(posts.length,8,'nothing sent twice');
  const p=posts.find(x=>x.assignment_id===missed+100);assert.equal(p.incorrect_reading_answers,1);assert.equal(p.incorrect_meaning_answers,0);assert.ok(posts.filter(x=>x!==p).every(x=>x.incorrect_reading_answers+x.incorrect_meaning_answers===0));
  // Lessons: every tab, a quiz, then started on the account and never sent as reviews.
  await page.click('[data-stop=wanikani]');await page.click('#homeStart');await page.locator('.hero').waitFor();await sizes('lesson');
  for(let i=0;i<20&&!await page.locator('#wkAnswer').count();i++){assert.ok((await page.locator('.details').innerText()).trim().length>3);await page.click('#wkNext')}
  await answer(true);await page.press('#wkAnswer','Enter');for(let i=0;i<20&&await page.locator('#wkAnswer').count();i++){await answer(false);await page.press('#wkAnswer','Enter')}
  await page.waitForFunction(()=>document.querySelector('#wkSync')?.textContent.includes('Everything is saved'));await sizes('lesson-done');assert.equal(writes.filter(w=>/start$/.test(w[1])).length,3);assert.equal(writes.filter(w=>w[1]==='/v2/reviews').length,8);
  // A synonym is saved to the account.
  await page.click('#wkLearn');await page.locator('.hero').waitFor();await page.click('[data-tab=Meaning]');await page.click('[data-edit=synonym]');await page.fill('#wkEdit','my own word');await page.locator('form button').first().click();await page.locator('text=Your synonyms: my own word').waitFor();
  // Remove the token.
  await page.evaluate(()=>WaniKani.settings());await page.click('#wkRemove');await page.locator('#wkSample').waitFor();assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>/wanikani-(state|outbox|token)/.test(k))),false);
  // Japanese: starting point, guide, log, library, podcast titles as text.
  await page.click('#backDashboard');await page.click('[data-stop=japanese]');await page.click('#homeStart');await page.click('[data-place="1"]');await sizes('japanese-start');assert.match(await page.locator('#jpResult').innerText(),/45 min a day: 10 on word cards, 20 pausing and looking things up, 15 just watching/);
  await page.click('#jpSave');await sizes('japanese-guide');await page.click('#jpOther');await sizes('library');await page.getByRole('button',{name:'Listen while busy'}).click();await page.locator('[data-item="0"]').click();await page.locator('audio').waitFor();assert.match(await page.locator('#jpEpisodes b').innerText(),/<b>第1話/);
  await page.getByRole('button',{name:'Shows for Migaku'}).click();await page.locator('[data-item="2"]').click();assert.match(await page.locator('#jpRoot h1').innerText(),/Komi/);await page.click('[data-mins="35"]');await page.click('[data-how="1"]');await page.click('#jpDone');assert.match(await page.locator('[data-stop=japanese]').innerText(),/Done/);
  // Old cards screen and everything else.
  await page.click('[data-stop=cards]');await page.click('#homeStart');await page.click('#reveal');await sizes('cards');await page.click('[data-rate=good]');
  for(const view of ['schedule','bank','resources','progress']){await page.evaluate(v=>go(v),view);await sizes(view)}
  // Sunday is still a rest day, with nothing selected.
  await page.clock.setFixedTime(new Date('2026-10-25T15:00:00Z'));await page.evaluate(()=>go('today'));assert.equal(await page.locator('.sign h1').innerText(),'Rest day');assert.deepEqual(await ids(),['wanikani','cards','japanese']);assert.equal(await page.locator('#homeStart').count(),0);await sizes('rest');
  assert.deepEqual(errors,[]);console.log('PASS: home stops, skipping, rest day, WaniKani connect/reviews/lessons/notes/removal without double sending, Japanese plan, guide, library and log, narrow screens.');
}catch(e){await page.screenshot({path:out+'/failure.png',fullPage:true});console.error(errors);throw e}finally{await browser.close()}
