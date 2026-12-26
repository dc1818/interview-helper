// Every web development lesson in a real browser: starters fail, answers pass, and progress survives.
import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';import {webLessons,solutionFiles} from '../assets/web-lessons-data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true});
const out=process.env.TEST_SCREENSHOTS||'test-results/web';await mkdir(out,{recursive:true});const page=await browser.newPage({viewport:{width:1120,height:900}});page.setDefaultTimeout(20000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());const ready=()=>page.waitForFunction(()=>window.WebLessons&&document.querySelector('.line'));
const sizes=async name=>{for(const width of [1920,1120,768,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows at '+width);if(width===1120||width===390)await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true})}await page.setViewportSize({width:1120,height:900})};
const check=async()=>{await page.click('#lessonRun');await page.waitForFunction(()=>!document.querySelector('#lessonRun').disabled)};
const type=async files=>{for(const [name,text] of Object.entries(files)){if(Object.keys(files).length>1)await page.click(`[data-file="${name}"]`);await page.fill('#lessonCode',text)}};
try{
  await page.clock.setFixedTime(new Date('2026-10-24T15:00:00Z'));await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000');await ready();
  await page.click('[data-stop=odin]');await page.click('#homeStart');
  for(const [i,l] of webLessons.entries()){
    if(i){await page.locator(`[data-open="${i}"]`).click()}assert.equal(await page.locator('#lessonRoot h1').innerText(),l.title);
    for(const [j,s] of l.steps.entries()){if(i<1&&j<1)await sizes('learn');await page.click(`[data-answer="${j%2?s.answer:(s.answer+1)%3}"]`);assert.match(await page.locator('#lessonRoot .soft b').innerText(),j%2?/Yes/:/Not quite/);if(i<1&&j<1)await sizes('learn-answer');await page.click('#lessonNext')}
    await check();assert.ok(await page.locator('.test-result.failed').count(),l.title+' starter should fail');if(l.task.page)assert.match(await page.locator('#lessonResults .problem').innerText(),/preventDefault/);assert.equal(await page.locator('#lessonNext').isVisible(),false);
    await type(solutionFiles(l));await check();assert.equal(await page.locator('.test-result.passed').count(),l.task.checks.length,l.title+': '+await page.locator('#lessonResults').innerText());assert.equal(await page.locator('#lessonResults .problem').count(),0);
    if(i===1||l.task.page||l.task.modules)await sizes('write-'+i);
    if(i===1){await page.fill('#lessonCode','while(true){}');await page.click('#lessonRun');await page.waitForFunction(()=>document.querySelector('#lessonResults').textContent.includes('Stopped after 8'));await type(solutionFiles(l));await check()}
    if(l.task.page){const f=page.frameLocator('#lessonPage iframe');await f.locator('#search').fill('Oslo');await f.locator('form button').click();await f.locator('text=Oslo, Norway').waitFor()}
    await page.click('#lessonNext');await page.fill('#lessonReason','my notes');await page.click('#lessonShow');if(!i)await sizes('say');await page.click('#lessonShow');
    if(!i){await page.locator('[data-stop=odin]').waitFor();assert.match(await page.locator('[data-stop=odin]').innerText(),/Done/);await page.reload();await ready();assert.deepEqual(await page.evaluate(()=>[odinState.done[0],custom.length]),[true,1]);await page.click('[data-stop=odin]');await page.evaluate(()=>WebLessons.openList());await sizes('list')}
  }
  // Knowing lessons moves the day on, and lessons not written yet say so.
  await page.locator('[data-open="0"]').waitFor();await page.evaluate(()=>go('today'));await page.clock.setFixedTime(new Date('2026-10-27T15:00:00Z'));await page.reload();await ready();await page.click('[data-stop=odin]');assert.match(await page.locator('.work h2').innerText(),/Passing Data Between Components/);await page.click('#homeStart');await page.locator('text=isn’t on the site yet').waitFor();await sizes('not-written');
  assert.deepEqual(errors,[]);console.log('PASS: all 11 web development lessons, wrong answers, endless loop, page preview, cards, saved progress and narrow screens.');
}catch(e){await page.screenshot({path:out+'/failure.png',fullPage:true});console.error(errors);throw e}finally{await browser.close()}
