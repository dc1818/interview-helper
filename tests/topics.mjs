// The Interview topics stop: right days, every lesson, writing about yourself, saved progress, narrow screens.
import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';import {topicLessons} from '../assets/topic-lessons-data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true});
const out=process.env.TEST_SCREENSHOTS||'test-results/topics';await mkdir(out,{recursive:true});const base=process.env.TEST_URL||'http://127.0.0.1:8000',errors=[],ready=page=>page.waitForFunction(()=>window.WebLessons&&document.querySelector('.line'));
const setDate=(page,date)=>page.addInitScript(t=>{const Real=window.RealDate||=Date;window.Date=class extends Real{constructor(...a){a.length?super(...a):super(t)}static now(){return t}}},Date.parse(date));
const sizes=async(page,name)=>{for(const width of [1920,1120,768,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows at '+width);if(width===1120||width===390)await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true})}await page.setViewportSize({width:1120,height:900})};
async function lesson(page,l,shots){
  assert.equal(await page.locator('#lessonRoot h1').innerText(),l.title);assert.equal(await page.locator('.lesson-words dt').count(),l.words.length);
  for(const [i,s] of l.steps.entries()){await page.click(`[data-answer="${s.answer}"]`);assert.match(await page.locator('#lessonRoot .desk-because b').innerText(),/Yes/);if(shots&&!i)await sizes(page,shots+'-learn');await page.click('#lessonNext')}
  const check=async()=>{await page.click('#lessonRun');await page.waitForFunction(()=>!document.querySelector('#lessonRun').disabled&&document.querySelector('.test-result'))};
  await check();assert.equal(await page.locator('#lessonNext').isVisible(),false);assert.equal(await page.locator('.test-result[open]').count(),1);if(shots)await sizes(page,shots+'-fail');
  if(l.task.story)for(const [k] of l.task.story)await page.fill('#story-'+k,l.task.solution[k]);else await page.fill('#lessonCode',l.task.solution);
  await check();assert.equal(await page.locator('.test-result.passed').count(),l.task.checks.length,l.title+await page.locator('#lessonResults').innerText());if(shots)await sizes(page,shots+'-write');
  await page.click('#lessonNext');await page.click('#lessonShow');if(shots)await sizes(page,shots+'-say');await page.click('#lessonShow');
}
try{
  const page=await (await browser.newContext({viewport:{width:1120,height:900}})).newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
  const day=async date=>{await setDate(page,date);await page.goto(base);await ready(page)},stops=()=>page.locator('[data-stop]').evaluateAll(x=>x.map(b=>b.dataset.stop));
  await day('2026-10-23T15:00:00Z');assert.equal((await stops()).includes('topic'),false,'not on Friday');
  await day('2026-10-27T15:00:00Z');assert.deepEqual((await stops()).filter(x=>['code','topic','odin'].includes(x)),['code','topic','odin']);assert.match(await page.locator('[data-stop=odin]').innerText(),/30 min/);
  await page.click('[data-stop=topic]');assert.equal(await page.locator('.work h2').innerText(),'Opening A Web Page.');assert.match(await page.locator('.work').innerText(),/30 min/);await sizes(page,'stop');
  await page.click('#homeStart');await lesson(page,topicLessons[0],'code');assert.match(await page.locator('[data-stop=topic]').innerText(),/Done/);assert.equal(await page.evaluate(()=>custom.at(-1).category),'System');
  await day('2026-10-24T15:00:00Z');assert.match(await page.locator('[data-stop=odin]').innerText(),/45 min/);await page.click('[data-stop=topic]');assert.equal(await page.locator('.work h2').innerText(),'DNS, TCP And UDP.');
  await page.click('#homeLink');await sizes(page,'list');
  // TEST_PART=2/4 opens only every fourth lesson, starting at the second, so that parts can run side by side.
  const [part,parts]=(process.env.TEST_PART||'1/1').split('/').map(Number),mine=topicLessons.filter((l,i)=>i&&i%parts===part-1);
  for(const l of mine){await page.click(`[data-topic="${l.title}"]`);await lesson(page,l,{'Your First STAR Story':'story','Explaining Your Project':'project','Conflict, Failure And Your Own Questions':'hard','Joins And Grouping In Practice':'sql','Normalization':'tables','Race Conditions And Locks':'locks','Designing A Parking Lot':'parking','Testing Your Code':'testing','Code Review':'review'}[l.title]||'')}
  assert.equal(await page.evaluate(()=>custom.at(-1).question||custom.at(-1).q),mine.at(-1).question);assert.match(await page.locator('#lessonRoot').innerText(),new RegExp(`${mine.length+1} of ${topicLessons.length} done`));
  if(parts>1)await page.evaluate(()=>{for(const t of topicTitles)topicState.done[t]||=true;localStorage.setItem(topicKey,JSON.stringify(topicState))}); // the other parts open these
  await page.reload();await ready(page);assert.match(await page.locator('[data-stop=topic]').innerText(),/Done/);await page.evaluate(()=>go('schedule'));await sizes(page,'schedule');
  assert.deepEqual(errors,[]);console.log(`PASS (part ${part} of ${parts}, ${mine.length+1} lessons): interview topics on the right days, every lesson, real SQL and Python, your own stories, cards, saved progress and narrow screens.`);
}catch(e){await browser.contexts()[0]?.pages()[0]?.screenshot({path:out+'/failure.png',fullPage:true});console.error(errors);throw e}finally{await browser.close()}
