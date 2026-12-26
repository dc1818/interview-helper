// The web development lessons beyond the course, in a real browser: pages, React, TypeScript, Python, saved progress, narrow screens.
import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';import {gapLessons} from '../assets/web-gaps-data.js';import {solutionFiles} from '../assets/web-lessons-data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true});
const out=process.env.TEST_SCREENSHOTS||'test-results/web-gaps';await mkdir(out,{recursive:true});const base=process.env.TEST_URL||'http://127.0.0.1:8000',errors=[],ready=page=>page.waitForFunction(()=>window.WebLessons&&document.querySelector('.line'));
const setDate=(page,date)=>page.addInitScript(t=>{const Real=window.RealDate||=Date;window.Date=class extends Real{constructor(...a){a.length?super(...a):super(t)}static now(){return t}}},Date.parse(date));
const sizes=async(page,name)=>{for(const width of [1920,1120,768,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows at '+width);if(width===1120||width===390)await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true})}await page.setViewportSize({width:1120,height:900})};
const first=53,[part,parts]=(process.env.TEST_PART||'1/1').split('/').map(Number);
// The error boundary exercise throws errors called “test” on purpose.
// What happens when you try the React examples: what to click, and what the page then shows.
const tries={'How React Updates The Page':[['Aki: 0','Aki: 1','Aki: 2','Switch to Mia'],'Mia: 3Switch to Mia'],'Sharing Data With Context':[[],'Hello こんにちは'],'Refs And The Real Page':[['Click','Click','Click'],'0 ClickShow'],'Writing Your Own Hooks':[[],'1',1000]};
async function lesson(page,l){
  const name=l.title.replace(/\W+/g,'-').toLowerCase(),t=l.task;assert.equal(await page.locator('#lessonRoot h1').innerText(),l.title);
  for(const s of l.steps){await page.click(`[data-answer="${s.answer}"]`);
    if(s.react){const [clicks,text,ms=0]=tries[l.title],frame=page.frameLocator('#lessonPage iframe');await frame.locator('#root *').first().waitFor();for(const c of clicks)await frame.getByRole('button',{name:c,exact:true}).click();await page.waitForTimeout(ms+50);assert.equal((await frame.locator('#root').innerText()).replace(/\s+/g,' ').trim(),text)}
    await page.click('#lessonNext')}
  const check=async()=>{await page.click('#lessonRun');await page.waitForFunction(()=>!document.querySelector('#lessonRun').disabled&&document.querySelector('.test-result,.problem'),null,{timeout:40000})},names=Object.keys(t.files);
  await check();assert.equal(await page.locator('.test-result').count(),t.checks.length,l.title+await page.locator('#lessonResults').innerText());assert.equal(await page.locator('#lessonNext').isVisible(),false,l.title+' passes before anything is written');await sizes(page,name+'-fail');
  for(const [file,text] of Object.entries(t.python?{'solution.py':t.solution}:solutionFiles(l))){if(names.length>1)await page.click(`[data-file="${file}"]`);await page.fill('#lessonCode',text)}
  await check();assert.equal(await page.locator('.test-result.passed').count(),t.checks.length,l.title+': '+(await page.locator('.test-result.failed').allTextContents()).join());assert.equal(await page.locator('#lessonResults .problem').count(),0,await page.locator('#lessonResults').innerText());
  // A page has to pass at every width, and must not be bright.
  if(t.page){for(const width of [390,1700]){await page.setViewportSize({width,height:900});await check();assert.equal(await page.locator('.test-result.passed').count(),t.checks.length,l.title+' at '+width+': '+(await page.locator('.test-result.failed').allTextContents()).join())}await page.setViewportSize({width:1120,height:900})}
  if(t.page){const frame=page.locator('#lessonPage iframe');await frame.scrollIntoViewIfNeeded();await page.frameLocator('#lessonPage iframe').locator('body').getByText(/\S/).first().waitFor();const box=await frame.boundingBox();assert.ok(box.height>100);await page.waitForTimeout(100);await frame.screenshot({path:`${out}/${name}-preview.png`})}
  await sizes(page,name+'-write');await page.click('#lessonNext');await page.click('#lessonShow');await page.click('#lessonShow');
}
try{
  const page=await (await browser.newContext({viewport:{width:1120,height:900}})).newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>e.message==='test'||errors.push(e.message));
  await setDate(page,'2026-10-24T15:00:00Z');await page.goto(base);await ready(page);
  const next=(...stages)=>page.evaluate(stages=>{odinState.done={};odinLessons.forEach((l,i)=>{if(i<53&&stages.includes(l.stage))odinState.done[i]=true});persistOdin();return[0,1].map(d=>odinLessons[webLesson(d)].title)},stages);
  assert.deepEqual(await next(),['Passing Data Between Components','Factory Functions and the Module Pattern']);assert.deepEqual(await next(0,1),['How React Updates The Page','Scope And Hoisting']);
  await page.evaluate(()=>{odinState.done={};persistOdin();WebLessons.openList()});if(part===1)await sizes(page,'list');
  const mine=gapLessons.map((l,i)=>[l,i]).filter(([,i])=>i%parts===part-1);
  for(const [l,i] of mine){await page.locator(`[data-open="${first+i}"]`).click();await lesson(page,l)}
  await page.reload();await ready(page);assert.equal(await page.evaluate(()=>Object.values(odinState.done).filter(Boolean).length),mine.length);
  assert.deepEqual(errors,[]);console.log(`PASS (part ${part} of ${parts}, ${mine.length} lessons): web development beyond the course, with real pages, React, TypeScript and Python, right order, saved progress and narrow screens.`);
}catch(e){await browser.contexts()[0]?.pages()[0]?.screenshot({path:out+'/failure.png',fullPage:true});console.error(errors);throw e}finally{await browser.close()}
